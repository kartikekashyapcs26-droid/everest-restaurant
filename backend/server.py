from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
import sqlite3
from contextlib import contextmanager
import json
from datetime import date

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "database" / "everest.db"

@contextmanager
def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    try:
        with db:
            yield db
    finally:
        db.close()

def initialize():
    with connect() as db:
        db.executescript((ROOT / "database" / "schema.sql").read_text(encoding="utf-8-sig"))

class Handler(SimpleHTTPRequestHandler):
    def respond(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if urlparse(self.path).path == "/api/menu":
            with connect() as db:
                rows = db.execute("SELECT * FROM menu ORDER BY id").fetchall()
            self.respond(200, [dict(row) for row in rows])
        else:
            super().do_GET()

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 16384:
                raise ValueError("Invalid request size.")
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError("Invalid request.")
            name = str(data.get("name", "")).strip()
            if not name or len(name) > 100:
                raise ValueError("Please enter your name.")
            path = urlparse(self.path).path
            if path == "/api/reservations":
                contact = str(data.get("contact", "")).strip()
                day = str(data.get("date", ""))
                hour = str(data.get("time", ""))
                guests = int(data.get("guests", 0))
                if not contact or len(contact) > 150 or date.fromisoformat(day) < date.today() or not 1 <= guests <= 20:
                    raise ValueError("Please check your reservation details.")
                from datetime import time
                time.fromisoformat(hour)
                with connect() as db:
                    cur = db.execute("INSERT INTO reservations (name, contact, date, time, guests) VALUES (?,?,?,?,?)",
                                     (name, contact, day, hour, guests))
                    ref = cur.lastrowid
                self.respond(201, {"id": ref})
            elif path == "/api/orders":
                items = data.get("items")
                if not isinstance(items, list) or not items or len(items) > 100:
                    raise ValueError("Your basket is empty or invalid.")
                with connect() as db:
                    lines, total = [], 0
                    for item in items:
                        mid, qty = int(item["id"]), int(item["quantity"])
                        row = db.execute("SELECT price FROM menu WHERE id = ?", (mid,)).fetchone()
                        if not row or not 1 <= qty <= 20:
                            raise ValueError("Invalid menu item or quantity.")
                        lines.append((mid, qty, row["price"]))
                        total += qty * row["price"]
                    cur = db.execute("INSERT INTO orders (name, total) VALUES (?,?)", (name, total))
                    ref = cur.lastrowid
                    db.executemany("INSERT INTO order_items (order_id, menu_id, quantity, unit_price) VALUES (?,?,?,?)",
                                   [(ref, *line) for line in lines])
                self.respond(201, {"id": ref, "total": total})
            else:
                self.respond(404, {"error": "Unknown endpoint."})
        except (ValueError, TypeError, KeyError, OverflowError) as exc:
            self.respond(400, {"error": str(exc) or "Invalid request."})

if __name__ == "__main__":
    initialize()
    server = ThreadingHTTPServer(("127.0.0.1", 8000), partial(Handler, directory=str(ROOT / "frontend")))
    print("Everest Restaurant is running at http://127.0.0.1:8000", flush=True)
    server.serve_forever()
