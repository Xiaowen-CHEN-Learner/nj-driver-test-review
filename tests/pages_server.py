"""Serves the project the way GitHub Pages does, for the browser checks:
under /nj-driver-test-review/, telling browsers they may keep each file for
ten minutes, and answering addresses that do not exist with 404.html.

    python3 tests/pages_server.py 8765 [folder]
    -> http://localhost:8765/nj-driver-test-review/

Without a folder it serves the project this file belongs to.
"""
import functools
import http.server
import sys
from pathlib import Path

PREFIX = "/nj-driver-test-review"
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
root = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent).resolve()


class Pages(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean == PREFIX or clean.startswith(PREFIX + "/"):
            return super().translate_path(path[len(PREFIX):] or "/")
        return str(root / "outside-the-site")

    def end_headers(self):
        self.send_header("Cache-Control", "max-age=600")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        page = root / "404.html"
        if code == 404 and page.is_file():
            body = page.read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)

    def log_message(self, *args):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Pages, directory=str(root))).serve_forever()
