"""Static dev server that disables caching, so edited ES modules (and the
worker's imports) are always reloaded.

    python3 tools/serve.py 8080                   serve the app
    python3 tools/serve.py 8080 --save            also let demo/ save recordings to demo/out/
    python3 tools/serve.py 8080 --llm URL         the coach's model server (default Ollama,
                                                  http://127.0.0.1:11434; LM Studio: http://127.0.0.1:1234)

Saving is off by default. When on, it only accepts requests from this
server's own pages, only .mp4/.webm/.png files with plain names, and only
into demo/out/.

The coach talks to a model on this computer through /llm/: only two
OpenAI-compatible paths are passed on (listing the models, and a chat
answer, streamed), POSTs are only accepted from this server's own pages,
and nothing else of the model server can be reached.
"""
import http.server
import json
import os
import re
import sys
import urllib.error
import urllib.request
from urllib.parse import parse_qs, urlparse

MAX_UPLOAD = 300 * 1024 * 1024
MAX_PROMPT = 512 * 1024
LLM_PATHS = {("GET", "/llm/v1/models"), ("POST", "/llm/v1/chat/completions")}
NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}\.(mp4|webm|png)")


class NoCache(http.server.SimpleHTTPRequestHandler):
    save_enabled = False
    llm_url = "http://127.0.0.1:11434"

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def from_here(self):
        # refuse requests made by any other website open in the browser
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin", "")
        port = self.server.server_port
        return origin in (f"http://{host}", f"http://localhost:{port}", f"http://127.0.0.1:{port}")

    def do_GET(self):
        if urlparse(self.path).path.startswith("/llm/"):
            self.proxy("GET")
            return
        super().do_GET()

    def json_error(self, code, msg):
        body = json.dumps({"error": msg}).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def proxy(self, method):
        path = urlparse(self.path).path
        if (method, path) not in LLM_PATHS:
            self.json_error(404, "only the model list and chat answers go through here")
            return
        if method == "POST" and not self.from_here():
            self.json_error(403, "only this server's pages can talk to the model")
            return
        body = None
        if method == "POST":
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0 or length > MAX_PROMPT:
                self.json_error(413, "empty or too large")
                return
            body = self.rfile.read(length)
        req = urllib.request.Request(self.llm_url.rstrip("/") + path[len("/llm"):], data=body, method=method,
                                     headers={"Content-Type": "application/json", "Accept": "application/json, text/event-stream"})
        try:
            upstream = urllib.request.urlopen(req, timeout=600)
        except urllib.error.HTTPError as e:
            self.json_error(e.code, f"the model server answered {e.code}: {e.read(300).decode(errors='replace')}")
            return
        except (urllib.error.URLError, OSError):
            self.json_error(502, f"No model server at {self.llm_url}. Start one (for example: ollama serve), or pass --llm URL.")
            return
        with upstream:
            self.send_response(upstream.status)
            self.send_header("Content-Type", upstream.headers.get("Content-Type", "application/json"))
            self.end_headers()
            # pass the answer on as it arrives, so the reply appears word by word
            while True:
                chunk = upstream.read1(4096)
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                    self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError):
                    return  # the page stopped the answer

    def do_POST(self):
        url = urlparse(self.path)
        if url.path.startswith("/llm/"):
            self.proxy("POST")
            return
        if not self.save_enabled or url.path != "/__save":
            self.send_error(404)
            return
        if not self.from_here():
            self.send_error(403, "uploads are only accepted from this server's pages")
            return
        name = parse_qs(url.query).get("name", [""])[0]
        if not NAME.fullmatch(name):
            self.send_error(400, "bad file name")
            return
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > MAX_UPLOAD:
            self.send_error(413, "empty or too large")
            return
        os.makedirs(os.path.join("demo", "out"), exist_ok=True)
        with open(os.path.join("demo", "out", name), "wb") as f:
            remaining = length
            while remaining:
                chunk = self.rfile.read(min(remaining, 1 << 20))
                if not chunk:
                    break
                f.write(chunk)
                remaining -= len(chunk)
        self.send_response(200)
        self.end_headers()


if __name__ == "__main__":
    argv = sys.argv[1:]
    port = 8080
    k = 0
    while k < len(argv):
        a = argv[k]
        if a == "--save":
            NoCache.save_enabled = True
        elif a == "--llm" and k + 1 < len(argv):
            k += 1
            if not re.fullmatch(r"https?://[^\s/]+(/[^\s]*)?", argv[k]):
                sys.exit("--llm needs a URL such as http://127.0.0.1:11434")
            NoCache.llm_url = argv[k]
        elif a.isdigit():
            port = int(a)
        k += 1
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    http.server.ThreadingHTTPServer(("127.0.0.1", port), NoCache).serve_forever()
