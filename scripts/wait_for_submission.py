#!/usr/bin/env python3
"""Block until the user presses Review / Hint / Finish on the canvas, then print the
submission as text for Claude to review.

Exit codes: 0 = new submission printed, 3 = timed out (just run again),
4 = the board was closed (don't run again until the board is started).
"""
import argparse
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import format_diagram, read_json  # noqa: E402
from server import board_alive  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True, help="session folder")
    ap.add_argument("--since", type=int, default=None,
                    help="return for a submission newer than this version "
                         "(default: the version the last review answered)")
    ap.add_argument("--timeout", type=int, default=540, help="seconds to wait (default 540)")
    ap.add_argument("--current", action="store_true",
                    help="print the work-in-progress draft right now and exit")
    args = ap.parse_args()
    d = Path(os.path.expanduser(args.dir)).resolve()

    if args.current:
        draft = read_json(d / "draft.json") or {}
        print(format_diagram(draft.get("diagram"), draft.get("notes"),
                             header="CURRENT DRAFT (not submitted)"))
        return 0

    since = args.since
    if since is None:
        since = int((read_json(d / "review.json") or {}).get("for_version") or 0)

    deadline = time.time() + args.timeout
    seen_board, misses, tick = False, 0, 0
    while time.time() < deadline:
        sub = read_json(d / "submission.json")
        if sub and int(sub.get("version") or 0) > since:
            problem = read_json(d / "problem.json") or {}
            head = (f"SUBMISSION v{sub['version']}  mode={sub.get('mode')}  "
                    f"at={sub.get('submitted_at')}  problem={problem.get('title', '?')}")
            print(format_diagram(sub.get("diagram"), sub.get("notes"), header=head,
                                 message=sub.get("message")))
            print(f"\n-> Write review.json with \"for_version\": {sub['version']}, "
                  f"then run validate_review.py.")
            return 0
        # End the wait when the board goes away (stopped, or Claude Code exited), so nothing is left behind.
        tick += 1
        if tick % 3 == 0:
            if board_alive(d, timeout=1):
                seen_board, misses = True, 0
            elif seen_board:
                misses += 1
                if misses >= 2:
                    print("BOARD CLOSED: the board for this session is no longer running. "
                          "Start it again with server.py before waiting.")
                    return 4
        time.sleep(1)
    print(f"TIMEOUT: no new submission after v{since}. Run this again to keep waiting.")
    return 3


if __name__ == "__main__":
    sys.exit(main())
