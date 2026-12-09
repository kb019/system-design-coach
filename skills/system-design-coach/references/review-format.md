# review.json format

Write `review.json` in the session folder. The canvas re-reads it every 2 s, and any
change to it shows up as new feedback. Then run `scripts/validate_review.py --dir <session>`.
Once the review is valid, the validator also adds it to `conversation.jsonl`, which the Coach
tab shows as a thread: the user's messages, earlier reviews (collapsed, read-only) and this
review as the live one. An unvalidated review still shows, but is missing from the thread.

```json
{
  "for_version": 3,
  "mode": "review",
  "reply": "Markdown-lite text: paragraphs, `- ` lists, **bold**, `code`. Do the math here.",
  "next_step": "One concrete thing to do next on the canvas.",
  "scores": [
    {"dimension": "Requirements & scope", "score": 3, "note": "Clear read/write split; no latency target."}
  ],
  "annotations": [
    {"target": "n4", "severity": "issue", "text": "Single Postgres primary takes all 40k redirect QPS."},
    {"target": "e2", "severity": "question", "text": "Is this call sync? What if the email provider is down?"},
    {"target": "n2", "severity": "good", "text": "Putting the LB in front of stateless app servers is right."},
    {"target": null, "severity": "suggestion", "text": "General point not tied to one component."}
  ],
  "suggestions": [
    {
      "id": "s1",
      "title": "Add a read-through cache for redirects",
      "why": "100:1 read ratio, hot keys follow a power law, so a cache absorbs ~90% of reads.",
      "auto_apply": false,
      "ops": [
        {"op": "add_node", "node": {"id": "s1_cache", "type": "cache", "label": "Redis", "detail": "code -> url, TTL 24h, LRU"}},
        {"op": "add_edge", "edge": {"id": "s1_e1", "from": "n3", "to": "s1_cache", "label": "GET code"}},
        {"op": "update_edge", "id": "e3", "label": "on cache miss"}
      ]
    }
  ],
  "reference_diagram": null
}
```

## Fields
| field | required | notes |
|---|---|---|
| `for_version` | yes | The submission version you're answering (printed by `wait_for_submission.py`). |
| `mode` | yes | `review`, `hint` or `final`, mirroring the submission. |
| `reply` | yes | The main message. Short paragraphs. Lead with the most important point. |
| `next_step` | no | One actionable instruction, shown highlighted. |
| `scores` | no | 1–4 per rubric dimension. Normally only for `final`, or on request in `review`. |
| `annotations` | no | Badges on components/connections plus a clickable list. `target` = node or edge id, or `null`. Severities: `issue`, `question`, `suggestion`, `good`. |
| `suggestions` | no | Change sets the user can **Preview** (ghosted green/red on the canvas), **Apply** or **Dismiss**. |
| `reference_diagram` | no | `{nodes, edges}` of a strong solution (usually only in `final`). Shown read-only via "Compare with a reference solution". Coordinates are optional: it's auto-laid out left to right. |
| `reference_title` | no | What to call the reference, e.g. `Map from the code` when it's built from the user's repo. Default: `Reference solution`. |

## Change operations (`suggestions[].ops`)
Applied in order. Ids must match the submitted diagram exactly.

| op | shape |
|---|---|
| `add_node` | `{"op":"add_node","node":{"id":"s1_x","type":"cache","label":"Redis","detail":"…","x":600,"y":200}}` |
| `add_edge` | `{"op":"add_edge","edge":{"id":"s1_e1","from":"n3","to":"s1_x","label":"…","async":false,"bidir":false}}` |
| `update_node` | `{"op":"update_node","id":"n4","label":"…","type":"nosql","kind":"…","detail":"…"}` (only the fields you change) |
| `update_edge` | `{"op":"update_edge","id":"e3","label":"…","async":true}` (also `from`, `to`, `bidir`) |
| `remove_node` | `{"op":"remove_node","id":"n7"}`: also removes its connections |
| `remove_edge` | `{"op":"remove_edge","id":"e5"}` |

- New ids: prefix them with the suggestion id (`s1_cache`, `s1_e1`) so they never clash.
- `add_edge` may reference nodes added earlier in the same suggestion.
- `x`/`y` are optional. Omitted nodes are placed next to the node they connect to.
  Existing node positions are visible in `draft.json` if you want to place things precisely.
- To *insert* something on an existing path (A → B becomes A → Q → B): add Q, add A→Q and
  Q→B, remove the old A→B edge.
- `auto_apply: true` applies the suggestion as soon as the canvas loads the review. Use it
  only when the user asked you to make the change. It stays undoable with Ctrl/Cmd+Z.

## Node types
`client, mobile, dns, cdn, lb, gateway, service, worker, cron, cache, sql, nosql, blob,
search, queue, stream, external, custom, note`

Use `custom` for a component that fits none of the others, and say what it is in `kind`,
which the board shows under its name:
`{"op":"add_node","node":{"id":"s2_vec","type":"custom","kind":"Vector database","label":"pgvector"}}`.
The submitted diagram shows a user's custom component as `[custom: <kind>]`.

Dashed (`async: true`) connections mean fire-and-forget/queued, solid means request/response.
