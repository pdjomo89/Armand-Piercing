"""Preview server for the landing page.

Run:  python3 serve.py        (then open port 8000)

Same as `python3 -m http.server 8000`, but tells the browser never to keep
an old copy, so every refresh shows the latest edits.
"""
import http.server
import os

PORT = int(os.environ.get("PORT", 8000))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print(f"Serving Armand Piercing on port {PORT} (Ctrl+C to stop)")
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), NoCacheHandler).serve_forever()
