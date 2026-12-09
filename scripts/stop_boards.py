#!/usr/bin/env python3
"""Stop every running board in ~/.system-design-coach/.

Runs from the SessionEnd hook in SKILL.md when Claude Code exits. A wait_for_submission.py
that is still running notices its board is gone and exits by itself. Quiet and quick:
SessionEnd hooks get little time.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import DATA_DIR_NAME  # noqa: E402
from server import stop_board  # noqa: E402

if __name__ == "__main__":
    for info in (Path.home() / DATA_DIR_NAME).glob("*/server.json"):
        stop_board(info.parent, timeout=0.5)
