#!/usr/bin/env python3
"""Local preview server for the site, with browser caching switched off.

Pages in the repo link stylesheets and scripts without ?v= numbers (Netlify's
build adds content fingerprints), so this server tells the browser never to
keep a copy: every reload shows your latest edits.

It also answers /api/fetch?url=..., the website fetcher the Theme Builder uses
for Fill From Website. On Netlify the same address is served by
netlify/functions/fetch-site.mjs; keep the two in step.

  python3 scripts/serve.py          -> http://localhost:8765
  python3 scripts/serve.py 9000     -> a different port
"""
import functools
import http.server
import ipaddress
import json
import os
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Website fetcher limits (same as the Netlify function)
FETCH_MAX_BYTES = 3 * 1024 * 1024
FETCH_TIMEOUT = 10
FETCH_TYPES = ('text/html', 'text/css', 'image/svg+xml', 'application/xhtml+xml', 'text/plain', 'text/xml', 'application/xml')
FETCH_AGENT = 'Mozilla/5.0 (compatible; CargoThemeBuilder/1.0)'


def public_url(url):
    """Only http(s) addresses on the public internet: never this computer or a private network."""
    parts = urllib.parse.urlsplit(url)
    if parts.scheme not in ('http', 'https') or not parts.hostname:
        raise ValueError('Only http and https website addresses can be read.')
    try:
        infos = socket.getaddrinfo(parts.hostname, None)
    except socket.gaierror:
        raise ValueError("That website address couldn't be found.")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0].split('%')[0])
        if not ip.is_global:
            raise ValueError("That address is on a private network, so it can't be read.")
    return url


class SafeRedirects(urllib.request.HTTPRedirectHandler):
    max_redirections = 5

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        public_url(newurl)  # every hop is checked, not just the first address
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_site(url):
    public_url(url)
    opener = urllib.request.build_opener(SafeRedirects)
    req = urllib.request.Request(url, headers={'User-Agent': FETCH_AGENT, 'Accept': 'text/html,text/css,image/svg+xml,*/*;q=0.5'})
    try:
        with opener.open(req, timeout=FETCH_TIMEOUT) as res:
            ctype = (res.headers.get('Content-Type') or '').split(';')[0].strip().lower()
            if ctype and not ctype.startswith(FETCH_TYPES):
                raise ValueError('That file type (' + ctype + ") isn't read.")
            body = res.read(FETCH_MAX_BYTES + 1)
            if len(body) > FETCH_MAX_BYTES:
                raise ValueError('That page is too large to read.')
            charset = res.headers.get_content_charset() or 'utf-8'
            return {'ok': True, 'url': res.geturl(), 'contentType': ctype, 'body': body.decode(charset, 'replace')}
    except urllib.error.HTTPError as e:
        raise ValueError('The website answered with error ' + str(e.code) + '. It may block automated visits.')
    except (urllib.error.URLError, socket.timeout) as e:
        raise ValueError("The website couldn't be reached (" + str(getattr(e, 'reason', e)) + ').')


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        parts = urllib.parse.urlsplit(self.path)
        if parts.path != '/api/fetch':
            return super().do_GET()
        url = urllib.parse.parse_qs(parts.query).get('url', [''])[0]
        try:
            result, status = fetch_site(url), 200
        except ValueError as e:
            result, status = {'ok': False, 'error': str(e)}, 200
        except Exception:
            result, status = {'ok': False, 'error': "The website couldn't be read."}, 200
        data = json.dumps(result).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('', port), handler) as httpd:
        print('Serving %s at http://localhost:%d (no caching)' % (ROOT, port))
        httpd.serve_forever()
