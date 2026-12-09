#!/usr/bin/env python3
"""Stop every running board in ~/.system-design-coach/, and any wait_for_submission.py.

Runs from the SessionEnd hook in SKILL.md when Claude Code exits. Quiet and quick:
SessionEnd hooks get little time.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import DATA_DIR_NAME  # noqa: E402
from server import stop_board  # noqa: E402

if __name__ == "__main__":
    for session in (Path.home() / DATA_DIR_NAME).iterdir() if (Path.home() / DATA_DIR_NAME).is_dir() else []:
        if (session / "server.json").is_file() or (session / "wait.pid").is_file():
            stop_board(session, timeout=0.5)
