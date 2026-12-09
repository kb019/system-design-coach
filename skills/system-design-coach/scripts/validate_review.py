#!/usr/bin/env python3
"""Check review.json against the latest submission before the canvas shows it."""
import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import NODE_TYPES, append_conversation, read_conversation, read_json  # noqa: E402

SEVERITIES = {"issue", "suggestion", "good", "question"}
MODES = {"review", "hint", "final"}
NODE_FIELDS = {"label", "type", "kind", "detail", "x", "y"}
EDGE_FIELDS = {"label", "async", "bidir", "from", "to"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    args = ap.parse_args()
    d = Path(os.path.expanduser(args.dir)).resolve()
    errors, warns = [], []

    raw = (d / "review.json").read_text(encoding="utf-8") if (d / "review.json").exists() else None
    if raw is None:
        print("ERROR: review.json not found in", d)
        return 1
    review = read_json(d / "review.json")
    if not isinstance(review, dict):
        print("ERROR: review.json is not valid JSON object")
        return 1
    sub = read_json(d / "submission.json") or {}
    diagram = sub.get("diagram") or {}
    node_ids = {n.get("id") for n in diagram.get("nodes", [])}
    edge_ids = {e.get("id") for e in diagram.get("edges", [])}

    fv = review.get("for_version")
    if not isinstance(fv, int):
        errors.append("for_version must be an integer")
    elif sub and fv != sub.get("version"):
        warns.append(f"for_version={fv} but latest submission is v{sub.get('version')}")
    if review.get("mode") not in MODES:
        errors.append(f"mode must be one of {sorted(MODES)}")
    if not str(review.get("reply") or "").strip():
        errors.append("reply is empty")

    for i, s in enumerate(review.get("scores") or []):
        if not isinstance(s, dict) or not s.get("dimension"):
            errors.append(f"scores[{i}] needs a dimension")
        elif not isinstance(s.get("score"), (int, float)) or not 1 <= s["score"] <= 4:
            errors.append(f"scores[{i}].score must be 1-4")

    anns = review.get("annotations") or []
    for i, a in enumerate(anns):
        if a.get("severity") not in SEVERITIES:
            errors.append(f"annotations[{i}].severity must be one of {sorted(SEVERITIES)}")
        t = a.get("target")
        if t is not None and t not in node_ids and t not in edge_ids:
            errors.append(f"annotations[{i}].target '{t}' is not a node or edge id in v{sub.get('version')}")
        if not str(a.get("text") or "").strip():
            errors.append(f"annotations[{i}].text is empty")
    if len(anns) > 8:
        warns.append(f"{len(anns)} annotations: consider trimming to the ~5 that matter most")

    sug_ids = set()
    for i, s in enumerate(review.get("suggestions") or []):
        where = f"suggestions[{i}]"
        if not s.get("id") or s["id"] in sug_ids:
            errors.append(f"{where}.id missing or duplicated")
        sug_ids.add(s.get("id"))
        if not s.get("title"):
            errors.append(f"{where}.title missing")
        nodes, edges = set(node_ids), set(edge_ids)
        for j, op in enumerate(s.get("ops") or []):
            w = f"{where}.ops[{j}]"
            kind = op.get("op")
            if kind == "add_node":
                n = op.get("node") or {}
                if not n.get("id"):
                    errors.append(f"{w}: node.id required")
                elif n["id"] in nodes:
                    errors.append(f"{w}: node id '{n['id']}' already exists; use a new id like s1_cache")
                if n.get("type") not in NODE_TYPES:
                    errors.append(f"{w}: node.type '{n.get('type')}' not in {sorted(NODE_TYPES)}")
                elif n.get("type") == "custom" and not str(n.get("kind") or "").strip():
                    warns.append(f"{w}: custom node without a kind; say what it is, e.g. \"kind\": \"Vector database\"")
                nodes.add(n.get("id"))
            elif kind == "add_edge":
                e = op.get("edge") or {}
                if not e.get("id") or e["id"] in edges:
                    errors.append(f"{w}: edge.id missing or already used")
                for end in ("from", "to"):
                    if e.get(end) not in nodes:
                        errors.append(f"{w}: edge.{end} '{e.get(end)}' is not a known node")
                edges.add(e.get("id"))
            elif kind in ("remove_node", "update_node"):
                if op.get("id") not in nodes:
                    errors.append(f"{w}: node '{op.get('id')}' not found")
                if kind == "update_node":
                    bad = set(op) - {"op", "id"} - NODE_FIELDS
                    if bad:
                        errors.append(f"{w}: unknown fields {sorted(bad)}")
                    if "type" in op and op["type"] not in NODE_TYPES:
                        errors.append(f"{w}: type '{op['type']}' unknown")
                else:
                    nodes.discard(op.get("id"))
            elif kind in ("remove_edge", "update_edge"):
                if op.get("id") not in edges:
                    errors.append(f"{w}: edge '{op.get('id')}' not found")
                if kind == "update_edge":
                    bad = set(op) - {"op", "id"} - EDGE_FIELDS
                    if bad:
                        errors.append(f"{w}: unknown fields {sorted(bad)}")
                else:
                    edges.discard(op.get("id"))
            else:
                errors.append(f"{w}: unknown op '{kind}'")

    ref = review.get("reference_diagram")
    if ref is not None:
        rn = {n.get("id") for n in ref.get("nodes", [])}
        for n in ref.get("nodes", []):
            if n.get("type") not in NODE_TYPES:
                errors.append(f"reference_diagram node {n.get('id')}: bad type {n.get('type')}")
        for e in ref.get("edges", []):
            if e.get("from") not in rn or e.get("to") not in rn:
                errors.append(f"reference_diagram edge {e.get('id')} has an unknown endpoint")

    for w in warns:
        print("WARN:", w)
    for e in errors:
        print("ERROR:", e)
    if errors:
        return 1
    # Keep the valid review in the conversation the board shows (once, even if validated again).
    same = [e for e in read_conversation(d) if e.get("role") == "coach" and e.get("for_version") == fv]
    if not same or json.dumps(same[-1].get("review"), sort_keys=True) != json.dumps(review, sort_keys=True):
        append_conversation(d, {"role": "coach", "for_version": fv, "mode": review.get("mode"),
                                "at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "review": review})
    print("OK: review.json is valid; the canvas will show it within 2 s.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
