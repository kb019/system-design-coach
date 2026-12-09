"""Shared helpers for the system-design-coach scripts (stdlib only)."""
import json
import os
from pathlib import Path

NODE_TYPES = {
    "client": "Client", "mobile": "Mobile app", "dns": "DNS", "cdn": "CDN",
    "lb": "Load balancer", "gateway": "API gateway", "service": "Service",
    "worker": "Worker", "cache": "Cache", "sql": "SQL database",
    "nosql": "NoSQL database", "blob": "Object storage", "search": "Search index",
    "queue": "Message queue", "stream": "Event stream", "cron": "Scheduler",
    "external": "External service", "custom": "Custom component", "note": "Note",
}
DATA_DIR_NAME = ".system-design-coach"  # one folder per session, each with its progress.md, in ~/<this>
STORAGE = {"sql", "nosql", "cache", "blob", "search"}
ENTRY = {"client", "mobile", "external", "cron"}
NOTE_TITLES = {
    "requirements": "Requirements & assumptions",
    "estimates": "Capacity estimates",
    "api": "API design",
    "datamodel": "Data model",
}


def read_json(path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def write_json(path, data):
    path = Path(path)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, path)


CONVERSATION = "conversation.jsonl"  # one JSON object per line: your submissions and Claude's reviews


def append_conversation(state_dir, entry):
    """Add one entry to the session's conversation. Append-only, so writers never clash."""
    with open(Path(state_dir) / CONVERSATION, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def read_conversation(state_dir, limit=60):
    """The conversation in order. When a review was rewritten for the same version, only the
    latest copy is kept."""
    try:
        lines = (Path(state_dir) / CONVERSATION).read_text(encoding="utf-8").splitlines()
    except OSError:
        return []
    entries = []
    for line in lines:
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if isinstance(e, dict):
            entries.append(e)
    last = {e.get("for_version"): i for i, e in enumerate(entries) if e.get("role") == "coach"}
    entries = [e for i, e in enumerate(entries) if e.get("role") != "coach" or last.get(e.get("for_version")) == i]
    return entries[-limit:]


def _one_line(s, limit=160):
    s = " ".join(str(s or "").split())
    return s if len(s) <= limit else s[: limit - 1] + "…"


def heuristics(nodes, edges):
    """Cheap structural checks. Leads for the reviewer, not verdicts."""
    out = []
    by_id = {n["id"]: n for n in nodes}
    real = [n for n in nodes if n.get("type") != "note"]
    for e in edges:
        if e.get("from") not in by_id or e.get("to") not in by_id:
            out.append(f"edge {e.get('id')} points at a missing component")
    linked = {e.get("from") for e in edges} | {e.get("to") for e in edges}
    iso = [n for n in real if n["id"] not in linked]
    if iso:
        out.append("not connected to anything: " + ", ".join(f"{n['id']} ({n.get('label')})" for n in iso))
    unl = [e["id"] for e in edges if not str(e.get("label") or "").strip()]
    if unl:
        out.append("connections without a label (protocol/what flows): " + ", ".join(unl))
    for e in edges:
        a, b = by_id.get(e.get("from")), by_id.get(e.get("to"))
        if a and b and a.get("type") in {"client", "mobile"} and b.get("type") in {"sql", "nosql", "cache", "search"}:
            out.append(f"client talks straight to a datastore: {e['id']} ({a.get('label')} → {b.get('label')})")
    # reachability from entry points
    adj = {}
    for e in edges:
        adj.setdefault(e.get("from"), set()).add(e.get("to"))
        if e.get("bidir"):
            adj.setdefault(e.get("to"), set()).add(e.get("from"))
    starts = [n["id"] for n in real if n.get("type") in ENTRY]
    if not starts and real:
        out.append("no client / entry point drawn: who calls this system?")
    else:
        seen, stack = set(starts), list(starts)
        while stack:
            for nxt in adj.get(stack.pop(), ()):
                if nxt not in seen:
                    seen.add(nxt)
                    stack.append(nxt)
        unreach = [n for n in real if n["id"] not in seen and n["id"] in linked]
        if unreach:
            out.append("not reachable from any client/entry following arrow direction: "
                       + ", ".join(f"{n['id']} ({n.get('label')})" for n in unreach))
    for n in real:
        if n.get("type") in {"sql", "nosql"}:
            txt = (str(n.get("label")) + " " + str(n.get("detail") or "")).lower()
            if not any(k in txt for k in ("replica", "shard", "partition", "cluster", "leader", "follower", "multi")):
                out.append(f"{n['id']} ({n.get('label')}): no replication or partitioning mentioned")
    labels = {}
    for n in real:
        labels.setdefault(str(n.get("label", "")).strip().lower(), []).append(n["id"])
    for lab, ids in labels.items():
        if lab and len(ids) > 1:
            out.append(f"same label on several components ({', '.join(ids)}): '{lab}'; fine if they're replicas, say so")
    return out


def format_diagram(diagram, notes=None, header=None, message=None):
    nodes = (diagram or {}).get("nodes", []) or []
    edges = (diagram or {}).get("edges", []) or []
    by_id = {n.get("id"): n for n in nodes}
    lines = []
    if header:
        lines.append(header)
    if message:
        lines.append(f'Message from user: "{message}"')
    lines.append("")
    notes = notes or {}
    if any(str(v or "").strip() for v in notes.values()):
        lines.append("Notes:")
        for key, title in NOTE_TITLES.items():
            v = str(notes.get(key) or "").strip()
            if v:
                lines.append(f"  [{title}]")
                lines.extend("    " + l for l in v.splitlines())
    else:
        lines.append("Notes: (empty: no requirements, estimates, API or data model written)")
    lines.append("")
    real = [n for n in nodes if n.get("type") != "note"]
    sticky = [n for n in nodes if n.get("type") == "note"]
    lines.append(f"Components ({len(real)}):")
    w = max([len(str(n.get("id"))) for n in nodes] + [2])
    for n in real:
        det = f"  | {_one_line(n.get('detail'))}" if str(n.get("detail") or "").strip() else ""
        kind = f"custom: {_one_line(n.get('kind'), 40) or 'no kind given'}" if n.get("type") == "custom" else n.get("type")
        lines.append(f"  {str(n.get('id')).ljust(w)}  [{kind}]  {_one_line(n.get('label'), 80)}{det}")
    if sticky:
        lines.append(f"Sticky notes on canvas ({len(sticky)}):")
        for n in sticky:
            lines.append(f"  {str(n.get('id')).ljust(w)}  {_one_line(n.get('label'), 300)}")
    lines.append("")
    lines.append(f"Connections ({len(edges)}):")
    for e in edges:
        a = by_id.get(e.get("from"), {}).get("label", "?")
        b = by_id.get(e.get("to"), {}).get("label", "?")
        arrow = "<->" if e.get("bidir") else "->"
        kind = "async" if e.get("async") else "sync"
        lab = f'  "{_one_line(e.get("label"), 80)}"' if str(e.get("label") or "").strip() else ""
        lines.append(f"  {e.get('id')}  {e.get('from')} {a} {arrow} {e.get('to')} {b}{lab}  ({kind})")
    h = heuristics(nodes, edges)
    lines.append("")
    lines.append("Automatic checks (heuristics; verify before mentioning):")
    lines.extend(f"  - {x}" for x in h) if h else lines.append("  - none")
    return "\n".join(lines)
