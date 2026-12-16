#!/usr/bin/env python3
"""Serve the practice site locally and save every finished quiz to results/.

Usage:  python3 serve.py            (then the browser opens http://localhost:8431)
        python3 serve.py --port 9000  (serve on port 9000 instead of 8431)
        python3 serve.py --no-open  (don't open a browser)
        python3 serve.py --new bio101-final [--name "BIO 101 - Final"]
                                    (create a new question set, then exit)

Each finished quiz is written under its question set's folder:
  results/<set>/<timestamp>.json   full detail (every question, your answer, time)
  results/<set>/quiz-log.md        human-readable log, newest quiz appended at the end
Only listens on 127.0.0.1, so nothing is reachable from other machines.
"""
import argparse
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
QUESTIONS = HERE / "questions"
DEFAULT_PORT = 8431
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


def new_set(set_id, name):
    """Create questions/<set_id>/ with a starter file and list it in manifest.local.js."""
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,63}", set_id):
        sys.exit(f"'{set_id}' can't be used as a set id. Use up to 64 letters, digits, and hyphens, e.g. bio101-final.")
    folder = QUESTIONS / set_id
    if folder.exists():
        sys.exit(f"questions/{set_id}/ already exists. Pick another id, or add files to that folder.")

    topic = f"questions/{set_id}/01-first-topic.js"
    entry = (
        "  {\n"
        f"    id: {json.dumps(set_id)},\n"
        f"    name: {json.dumps(name or set_id, ensure_ascii=False)},\n"
        '    blurb: "",\n'
        "    tips: [],\n"
        "    files: [\n"
        f"      {json.dumps(topic)},\n"
        "    ],\n"
        "  },\n"
    )

    # Work out the new manifest before creating anything, so a problem leaves no half-made set.
    manifest = QUESTIONS / "manifest.local.js"
    if manifest.exists():
        with manifest.open(encoding="utf-8", newline="") as f:  # newline="": keep line endings as they are
            text = f.read()
        if re.search(rf"""\bid["']?\s*:\s*["']{re.escape(set_id)}["']""", text):
            sys.exit(f"questions/manifest.local.js already has a set with the id '{set_id}'.")
        # Adding at the top of the list means existing entries never need to change.
        starts = list(re.finditer(r"^window\.QUESTION_SETS\s*=\s*\[[ \t]*(\r?\n)?", text, re.M))
        if len(starts) != 1:
            sys.exit("Couldn't find the start of the list (window.QUESTION_SETS = [) in questions/manifest.local.js.\n"
                     "Nothing was created.")
        eol = starts[0].group(1) or "\n"
        at = starts[0].end()
        gap = "" if starts[0].group(1) else eol
        text = text[:at] + gap + entry.replace("\n", eol) + text[at:]
    else:
        text = ("/* Your question sets. questions/manifest.js describes every field. */\n"
                "window.QUESTION_SETS = [\n" + entry + "];\n")

    # Start from the template, minus its instructions for copying it by hand.
    starter = (QUESTIONS / "_template.js").read_text(encoding="utf-8")
    _, marker, rest = starter.partition(" * -----")
    if marker:
        starter = ("/*\n * Replace the topic, blurb, and sample questions below with your own, then\n"
                   " * reload the page.\n *\n" + marker + rest)

    folder.mkdir()
    (HERE / topic).write_text(starter, encoding="utf-8")
    with manifest.open("w", encoding="utf-8", newline="") as f:
        f.write(text)
    print(f"Created the question set '{set_id}'.\n"
          f"  1. Write your questions in {topic}\n"
          "  2. Edit its name, description, and file list in questions/manifest.local.js\n"
          "  3. Run serve.py without --new to start the site, or reload the page if it's already open")


def main():
    parser = argparse.ArgumentParser(description="Serve the practice site locally and save finished quizzes to results/.")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT,
                        help=f"port to serve on (default: {DEFAULT_PORT}); use 0 to pick any free port")
    parser.add_argument("--no-open", action="store_true", help="don't open a browser")
    parser.add_argument("--new", metavar="ID", help="create a new question set (e.g. bio101-final), then exit")
    parser.add_argument("--name", help='display name for the new set, e.g. "BIO 101 - Final"')
    args = parser.parse_args()
    if args.name and args.new is None:
        parser.error("--name only works together with --new")
    if args.new is not None:
        return new_set(args.new, args.name)
    if not 0 <= args.port <= 65535:
        parser.error(f"--port must be between 0 and 65535, not {args.port}")

    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), partial(Handler, directory=str(HERE)))
    except OSError as e:
        sys.exit(f"Couldn't start the server on port {args.port}: {e.strerror or e}\n"
                 f"The site may already be running there (try http://localhost:{args.port}/),\n"
                 "or pick another port with --port, e.g. --port 8432.")
    port = server.server_address[1]  # the real port, also when --port 0 picked one
    url = f"http://localhost:{port}/"
    print(f"Practice site running on port {port}, listening on 127.0.0.1 only\n"
          f"  Open: {url}\n"
          f"Results are saved to {RESULTS}\n"
          "Press Ctrl+C to stop.")
    if not args.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
