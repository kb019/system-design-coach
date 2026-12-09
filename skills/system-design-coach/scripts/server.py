#!/usr/bin/env python3
"""Local whiteboard server for the system-design-coach skill.

Serves the board (assets/board/) and a tiny JSON API backed by files in --dir:
  problem.json     written by Claude, shown in the canvas
  draft.json       autosaved by the canvas while the user draws
  submission.json  latest submission (Review / Hint / Finish), versioned
  review.json      written by Claude, shown in the canvas
  cloud.json       optional, written by Claude: the design mapped to cloud services
  conversation.jsonl  every submission (added here) and every valid review (added by validate_review.py)

Binds to 127.0.0.1 only. Stdlib only.
"""
import argparse
import json
import os
import signal
import sys
import threading
import time
import urllib.request
import webbrowser
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sdlib import append_conversation, read_conversation, read_json, write_json  # noqa: E402

SKILL_DIR = Path(__file__).resolve().parent.parent
BOARD = SKILL_DIR / "assets" / "board"
STATIC_TYPES = {".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml"}
MAX_BODY = 5 * 1024 * 1024
LOCK = threading.Lock()


def make_handler(state_dir: Path, port_ref):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def _host_ok(self):
            host = (self.headers.get("Host") or "").split(":")[0]
            return host in ("127.0.0.1", "localhost", "[::1]")

        def _send(self, code, body=b"", ctype="application/json"):
            if isinstance(body, (dict, list)) or body is None:
                body = json.dumps(body).encode()
            elif isinstance(body, str):
                body = body.encode()
            self.send_response(code)
            self.send_header("Content-Type", ctype + ("; charset=utf-8" if "text" in ctype or "json" in ctype else ""))
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _body(self):
            n = int(self.headers.get("Content-Length") or 0)
            if n > MAX_BODY:
                raise ValueError("body too large")
            data = json.loads(self.rfile.read(n) or b"{}")
            if not isinstance(data, dict):
                raise ValueError("expected a JSON object")
            return data

        def do_GET(self):
            if not self._host_ok():
                return self._send(403, {"error": "bad host"})
            path = self.path.split("?")[0]
            if path in ("/", "/index.html"):
                return self._send(200, (BOARD / "index.html").read_bytes(), "text/html")
            if path == "/api/health":
                return self._send(200, {"ok": True, "dir": str(state_dir), "pid": os.getpid()})
            if path == "/api/state":
                sub = read_json(state_dir / "submission.json")
                return self._send(200, {
                    "problem": read_json(state_dir / "problem.json"),
                    "draft": read_json(state_dir / "draft.json"),
                    "review": read_json(state_dir / "review.json"),
                    "cloud": read_json(state_dir / "cloud.json"),
                    "conversation": read_conversation(state_dir),
                    "submission": None if not sub else {
                        "version": sub.get("version"), "mode": sub.get("mode"),
                        "submitted_at": sub.get("submitted_at")},
                })
            if path == "/favicon.ico":
                return self._send(204, b"", "image/x-icon")
            static = static_file(path)
            if static:
                return self._send(200, static.read_bytes(), STATIC_TYPES[static.suffix])
            return self._send(404, {"error": "not found"})

        def do_PUT(self):
            if not self._host_ok():
                return self._send(403, {"error": "bad host"})
            if self.path.split("?")[0] != "/api/draft":
                return self._send(404, {"error": "not found"})
            try:
                data = self._body()
            except ValueError as e:
                return self._send(400, {"error": str(e)})
            with LOCK:
                write_json(state_dir / "draft.json", data)
            return self._send(200, {"ok": True})

        def do_POST(self):
            if not self._host_ok():
                return self._send(403, {"error": "bad host"})
            if self.path.split("?")[0] != "/api/submit":
                return self._send(404, {"error": "not found"})
            try:
                data = self._body()
            except ValueError as e:
                return self._send(400, {"error": str(e)})
            mode = data.get("mode") if data.get("mode") in ("review", "hint", "final") else "review"
            with LOCK:
                prev = read_json(state_dir / "submission.json") or {}
                version = int(prev.get("version") or 0) + 1
                rec = {
                    "version": version,
                    "mode": mode,
                    "message": str(data.get("message") or "")[:4000],
                    "submitted_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    "diagram": data.get("diagram") or {"nodes": [], "edges": []},
                    "notes": data.get("notes") or {},
                }
                write_json(state_dir / "submission.json", rec)
                write_json(state_dir / "draft.json", {"diagram": rec["diagram"], "notes": rec["notes"]})
                append_conversation(state_dir, {"role": "you", "version": version, "mode": mode,
                                                "message": rec["message"], "at": rec["submitted_at"]})
            return self._send(200, {"ok": True, "version": version})

    return Handler


def static_file(url_path):
    """A file inside assets/board/ for this URL path, or None. Nothing outside it is served."""
    try:
        f = (BOARD / url_path.lstrip("/")).resolve()
        f.relative_to(BOARD.resolve())
    except (ValueError, OSError):
        return None
    return f if f.suffix in STATIC_TYPES and f.is_file() else None


def health(url, timeout=1.5):
    try:
        with urllib.request.urlopen(url + "/api/health", timeout=timeout) as r:
            return json.loads(r.read())
    except Exception:
        return None


def board_alive(state_dir, timeout=1.5):
    """The health answer of this session's board, or None if it isn't running.
    Checks the folder too: after a restart another session's board may hold the same port."""
    info = read_json(Path(state_dir) / "server.json") or {}
    h = info.get("url") and health(info["url"], timeout)
    return h if h and h.get("dir") == str(Path(state_dir).resolve()) else None


def stop_wait(state_dir):
    """End a running wait_for_submission.py for this session, using the wait.pid it writes."""
    pid_file = Path(state_dir) / "wait.pid"
    info = read_json(pid_file) or {}
    # A wait killed without cleaning up leaves wait.pid behind; once it is past its end time,
    # the pid may belong to another program by now, so only trust a fresh one.
    if info.get("pid") and time.time() < float(info.get("until") or 0):
        try:
            os.kill(int(info["pid"]), signal.SIGTERM)
        except (OSError, ValueError):
            pass
    try:
        pid_file.unlink()
    except OSError:
        pass


def stop_board(state_dir, timeout=1.5):
    """Stop this session's board and its wait, and remove server.json. True if a board was stopped."""
    stop_wait(state_dir)
    h = board_alive(state_dir, timeout)
    if h:
        try:
            os.kill(int(h["pid"]), signal.SIGTERM)
        except (OSError, ValueError):
            return False
    try:
        (Path(state_dir) / "server.json").unlink()
    except OSError:
        pass
    return bool(h)


def main():
    ap = argparse.ArgumentParser(description="System design whiteboard server")
    ap.add_argument("--dir", required=True, help="session folder")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--open", action="store_true", help="open the browser")
    ap.add_argument("--stop", action="store_true", help="stop the server for this folder")
    args = ap.parse_args()

    state_dir = Path(os.path.expanduser(args.dir)).resolve()
    state_dir.mkdir(parents=True, exist_ok=True)
    info_path = state_dir / "server.json"
    info = read_json(info_path)

    if args.stop:
        print(("stopped " + info["url"]) if info and stop_board(state_dir) else f"no server running for {state_dir}")
        return

    if info and board_alive(state_dir):
        print(f"Canvas already running: {info['url']}", flush=True)
        if args.open:
            webbrowser.open(info["url"])
        return

    server = None
    for port in [args.port] + list(range(args.port + 1, args.port + 20)) + [0]:
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), make_handler(state_dir, None))
            break
        except OSError:
            continue
    if server is None:
        sys.exit("could not bind a local port")
    url = f"http://127.0.0.1:{server.server_address[1]}"
    write_json(info_path, {"url": url, "pid": os.getpid(), "dir": str(state_dir),
                           "started_at": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    print(f"Canvas running: {url}  (session folder: {state_dir})", flush=True)
    if args.open:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    signal.signal(signal.SIGTERM, lambda *_: os._exit(0))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
