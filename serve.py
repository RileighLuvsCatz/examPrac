#!/usr/bin/env python3
"""Serve the practice site locally and save every finished quiz to results/.

Usage:  python3 serve.py            (then the browser opens http://localhost:8431)
        python3 serve.py --no-open  (don't open a browser)

Each finished quiz is written under its question set's folder:
  results/<set>/<timestamp>.json   full detail (every question, your answer, time)
  results/<set>/quiz-log.md        human-readable log, newest quiz appended at the end
Only listens on 127.0.0.1, so nothing is reachable from other machines.
"""
import json
import re
import sys
import webbrowser
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
RESULTS = HERE / "results"
PORT = 8431
MAX_BODY = 2_000_000


def fmt_ms(ms):
    if ms is None:
        return "—"
    s = int(ms // 1000)
    return f"{s // 60}:{s % 60:02d}"


def md_cell(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def markdown_entry(r):
    when = datetime.fromisoformat(r["finishedAt"].replace("Z", "+00:00")).astimezone()
    mode = f"timed {r['minutesLimit']} min" if r.get("timed") else "untimed"
    lines = [
        f"## {when:%Y-%m-%d %H:%M} — {r['score']}/{r['total']} ({mode}, total {fmt_ms(r['totalMs'])})",
        "",
    ]
    if r.get("timedOut"):
        lines += ["**Time ran out.**", ""]
    lines += ["| # | Topic | Result | Time | Question id |", "|---|---|---|---|---|"]
    mark = {"correct": "✓", "incorrect": "✗", "unanswered": "–"}
    for i, q in enumerate(r["questions"], 1):
        lines.append(f"| {i} | {md_cell(q['topic'])} | {mark.get(q['result'], '?')} | {fmt_ms(q.get('timeMs'))} | `{md_cell(q['id'])}` |")
    missed = [q for q in r["questions"] if q["result"] != "correct"]
    if missed:
        lines += ["", "**Missed:**", ""]
        for q in missed:
            chosen = q.get("chosen") or "(no answer)"
            lines.append(f"- `{q['id']}`: {md_cell(q['prompt'])}  ")
            lines.append(f"  chose: {md_cell(chosen)} · correct: {md_cell(q['correctAnswer'])}")
    return "\n".join(lines) + "\n\n"


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/api/results":
            return self.send_error(404)
        length = int(self.headers.get("Content-Length") or 0)
        if not 0 < length <= MAX_BODY:
            return self.send_error(413)
        try:
            record = json.loads(self.rfile.read(length))
            for key in ("finishedAt", "score", "total", "questions"):
                if key not in record:
                    raise ValueError(f"missing {key}")
        except (ValueError, json.JSONDecodeError) as e:
            return self.send_error(400, str(e))

        set_id = str(record.get("set") or "unsorted")
        if not re.fullmatch(r"[A-Za-z0-9-]{1,64}", set_id):
            return self.send_error(400, "bad set id")
        folder = RESULTS / set_id
        folder.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
        path = folder / f"{stamp}.json"
        n = 1
        while path.exists():
            path = folder / f"{stamp}-{n}.json"
            n += 1
        path.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")

        log = folder / "quiz-log.md"
        if not log.exists():
            title = record.get("setName") or set_id
            log.write_text(f"# Quiz log: {title}\n\nOne entry per finished quiz (oldest first).\n\n", encoding="utf-8")
        with log.open("a", encoding="utf-8") as f:
            f.write(markdown_entry(record))

        body = json.dumps({"saved": f"results/{set_id}/{path.name}", "log": f"results/{set_id}/quiz-log.md"}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always load the latest question files
        super().end_headers()

    def log_message(self, fmt, *args):
        if self.command == "POST":
            sys.stderr.write("saved quiz result\n")


def main():
    server = ThreadingHTTPServer(("127.0.0.1", PORT), partial(Handler, directory=str(HERE)))
    url = f"http://localhost:{PORT}/"
    print(f"Practice site: {url}\nResults are saved to {RESULTS}\nPress Ctrl+C to stop.")
    if "--no-open" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
