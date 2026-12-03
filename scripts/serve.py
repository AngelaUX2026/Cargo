#!/usr/bin/env python3
"""Local preview server for the site, with browser caching switched off.

Pages in the repo link stylesheets and scripts without ?v= numbers (Netlify's
build adds content fingerprints), so this server tells the browser never to
keep a copy: every reload shows your latest edits.

  python3 scripts/serve.py          -> http://localhost:8765
  python3 scripts/serve.py 9000     -> a different port
"""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('', port), handler) as httpd:
        print('Serving %s at http://localhost:%d (no caching)' % (ROOT, port))
        httpd.serve_forever()
