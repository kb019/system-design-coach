#!/usr/bin/env python3
"""Uninstall the system-design-coach skill.

Stops any running boards, keeps or deletes the saved sessions and progress in
~/.system-design-coach/, then removes the skill itself. If the skill is installed as a
link (symlink or junction), only the link is removed, never the folder it points to.
A plugin install is left to `/plugin uninstall`, and a copy that is not in a
.claude/skills/ folder (such as the repo itself) is never deleted.

Ask the user first, then pass --keep-sessions or --delete-sessions. Without either flag
it asks in the terminal when it can, and otherwise exits with code 2.
"""
import argparse
import os
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import DATA_DIR_NAME  # noqa: E402
from server import stop_board  # noqa: E402

SKILL_NAME = "system-design-coach"


def is_link(p):
    """True for a symlink, or a Windows junction (which os.path.islink misses before 3.12)."""
    if os.path.islink(p):
        return True
    isjunction = getattr(os.path, "isjunction", None)
    if isjunction:
        return isjunction(p)
    try:
        return bool(os.lstat(p).st_file_attributes & 0x400)  # FILE_ATTRIBUTE_REPARSE_POINT
    except (OSError, AttributeError):
        return False


PLUGIN_UNINSTALL = "/plugin uninstall system-design-coach@system-design-coach"


def installed_as_plugin():
    """True when this copy lives in Claude Code's plugin folder (~/.claude/plugins/...)."""
    parts = [p.lower() for p in Path(os.path.abspath(__file__)).parts]
    return any(a == ".claude" and b == "plugins" for a, b in zip(parts, parts[1:]))


def find_install():
    """The installed skill folder, as Claude Code sees it (links not followed).
    Only a folder directly in a .claude/skills/ folder counts, so the repo's own
    skills/system-design-coach/ is never mistaken for an install."""
    here = Path(os.path.abspath(__file__)).parent.parent
    for cand in (here, Path.home() / ".claude" / "skills" / SKILL_NAME):
        if (cand.parent.name == "skills" and cand.parent.parent.name == ".claude"
                and (is_link(cand) or (cand / "SKILL.md").is_file())):
            return cand
    return None


def stop_servers(data_dir):
    return sum(stop_board(p.parent) for p in data_dir.glob("*/server.json"))


def main():
    ap = argparse.ArgumentParser(description="Uninstall the system-design-coach skill")
    keep = ap.add_mutually_exclusive_group()
    keep.add_argument("--keep-sessions", action="store_true", help="keep ~/.system-design-coach/")
    keep.add_argument("--delete-sessions", action="store_true", help="delete ~/.system-design-coach/")
    ap.add_argument("--dry-run", action="store_true", help="say what would happen, change nothing")
    args = ap.parse_args()

    data_dir = Path.home() / DATA_DIR_NAME
    sessions = [p for p in data_dir.glob("*") if p.is_dir()] if data_dir.is_dir() else []
    has_progress = any(data_dir.glob("*/progress.md"))
    plugin = installed_as_plugin()
    install = None if plugin else find_install()

    delete = args.delete_sessions
    if data_dir.is_dir() and not (args.keep_sessions or args.delete_sessions) and not args.dry_run:
        ans = None
        if sys.stdin.isatty():
            try:
                ans = input(f"Delete {len(sessions)} saved session(s) and your progress in {data_dir}? [y/N] ")
            except EOFError:  # Windows reports NUL as a terminal
                print()
        if ans is None:
            print(f"{data_dir} holds {len(sessions)} session(s)"
                  f"{' and your progress notes' if has_progress else ''}.\n"
                  "Ask the user whether to keep or delete them, then run again with "
                  "--keep-sessions or --delete-sessions.")
            sys.exit(2)
        delete = ans.strip().lower() in ("y", "yes")

    plan = []
    if data_dir.is_dir():
        verb = "delete" if delete else "keep" if args.keep_sessions or not args.dry_run else "keep or delete"
        plan.append(f"{verb} {data_dir} ({len(sessions)} session(s))")
    if plugin:
        plan.append(f"leave the plugin to Claude Code: run {PLUGIN_UNINSTALL}")
    elif install is None:
        plan.append("skill folder not found in ~/.claude/skills/: remove it yourself")
    elif is_link(install):
        plan.append(f"remove the link {install} (the folder it points to is left alone)")
    else:
        plan.append(f"delete the skill folder {install}")

    if args.dry_run:
        print("Dry run. Would:\n" + "\n".join(f"  - {p}" for p in plan))
        return

    os.chdir(Path.home())  # Windows can't delete a folder that is the working directory
    if data_dir.is_dir():
        n = stop_servers(data_dir)
        if n:
            print(f"stopped {n} running board(s)")
        if delete:
            shutil.rmtree(data_dir)
            print(f"deleted {data_dir}")
        else:
            print(f"kept {data_dir}")
    if install is None:
        print(plan[-1])
    elif is_link(install):
        # rmdir removes a directory symlink or junction on Windows without touching its target
        (os.rmdir if os.name == "nt" else os.unlink)(install)
        print(f"removed the link {install}")
    else:
        shutil.rmtree(install)
        print(f"deleted {install}")
    if plugin:
        print(f"Sessions done. To remove the plugin itself, run {PLUGIN_UNINSTALL} in Claude Code.")
    else:
        print("Uninstalled. Restart Claude Code to drop the skill from this session.")


if __name__ == "__main__":
    main()
