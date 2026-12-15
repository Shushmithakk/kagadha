"""Demo bank server (stdlib only). Serves the web app and stores each form exactly once.
Demo only: no login, no TLS, data stored in plain text. Use made-up data."""
import json
import sqlite3
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).parent


def store(db_path, key, body):
    """Return True if newly stored, False if this key was already seen."""
    con = sqlite3.connect(db_path)
    try:
        with con:
            con.execute("CREATE TABLE IF NOT EXISTS applications (key TEXT PRIMARY KEY, body TEXT NOT NULL)")
            cur = con.execute("INSERT OR IGNORE INTO applications VALUES (?, ?)", (key, body))
            return cur.rowcount == 1
    finally:
        con.close()


class Handler(SimpleHTTPRequestHandler):
    db_path = ROOT / "applications.db"

    def do_POST(self):
        if self.path != "/api/applications":
            return self.send_error(404)
        key = self.headers.get("Idempotency-Key", "")
        try:
            # Requiring JSON stops other websites from posting here without a CORS preflight.
            if self.headers.get("Content-Type") != "application/json":
                raise ValueError
            length = int(self.headers.get("Content-Length", 0))
            if not key or not 0 < length <= 10_000:
                raise ValueError
            body = self.rfile.read(length).decode()
            if not isinstance(json.loads(body), dict):
                raise ValueError
        except ValueError:
            return self.send_error(400)
        created = store(self.db_path, key, body)
        self.send_response(201 if created else 200)
        self.send_header("Content-Length", "0")
        self.end_headers()


if __name__ == "__main__":
    print("Open http://localhost:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), partial(Handler, directory=str(ROOT / "web"))).serve_forever()
