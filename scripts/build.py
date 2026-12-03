#!/usr/bin/env python3
"""Netlify build step: writes the shared menu and site header into every page.

Runs on Netlify before publishing (see netlify.toml). It edits the copy of the
repo that Netlify builds from, never the files in git, so pages in the repo
keep their empty placeholders and still work locally (nav.js downloads the
partials when it finds an empty placeholder).

  <nav class="ds-sidebar" id="sidebar"></nav>   -> filled with partials/nav.html,
                                                   current page marked active
  <div id="site-header"></div>                  -> replaced by partials/site-header.html

It then copies only the website into dist/, which is what Netlify publishes.
Internal files - Word documents, the audit, CLAUDE.md, the rules docs, the
skills and this script - are never published.

Finally it fingerprints every local stylesheet and script link in dist/
(href="../css/tokens.css" -> href="../css/tokens.css?v=3f9a1c2e"), using a hash
of that file's contents. Browsers fetch a file again only when it has changed,
so nobody bumps ?v= numbers by hand. Locally, scripts/serve.py serves the site
with caching switched off instead.

Run locally to test:  python3 scripts/build.py --dry-run
"""
import hashlib
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
# What gets published: the home page plus these folders. Anything else in the
# repo (docs, Word files, skills, scripts) stays private.
PUBLISH_FILES = ['index.html']
PUBLISH_DIRS = ['design-system', 'pages', 'brand', 'css', 'js', 'assets', 'partials', 'future-concepts', 'theme-builder']
NEVER_PUBLISH = ('.md', '.docx', '.doc', '.py', '.txt', '.zip', '.toml')
SKIP_DIRS = {'.git', 'brand', 'skills', 'node_modules', 'partials'}
SIDEBAR = '<nav class="ds-sidebar" id="sidebar"></nav>'
HEADER = '<div id="site-header"></div>'
LINK = re.compile(r'<a href="([^"]+)" class="(ds-nav-link|ds-nav-subitem)"')
# A local stylesheet or script link, with or without an old ?v= query
ASSET = re.compile(r'(href|src)="(?![a-z]+:|//)([^"?#]+\.(?:css|js))(?:\?v=[^"]*)?"')


def nav_hash(text):
    """Same as hashText() in js/nav.js, so a saved sidebar position still matches."""
    h = 0
    for unit in text.encode('utf-16-le').decode('utf-16-le'):
        h = (h * 31 + ord(unit)) & 0xFFFFFFFF
    return str(h - 0x100000000 if h >= 0x80000000 else h)


def mark_active(nav, page_file):
    def repl(m):
        href, cls = m.group(1), m.group(2)
        if href.split('/')[-1] == page_file:
            return '<a href="%s" class="%s %s--active"' % (href, cls, cls)
        return m.group(0)
    return LINK.sub(repl, nav)


def main():
    dry = '--dry-run' in sys.argv
    nav = open(os.path.join(ROOT, 'partials/nav.html'), encoding='utf-8').read()
    header = open(os.path.join(ROOT, 'partials/site-header.html'), encoding='utf-8').read()
    digest = nav_hash(nav)
    built = 0
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if not name.endswith('.html'):
                continue
            path = os.path.join(dirpath, name)
            html = open(path, encoding='utf-8').read()
            out = html
            if SIDEBAR in out:
                filled = ('<nav class="ds-sidebar" id="sidebar" data-prebuilt data-nav-hash="%s">'
                          % digest) + mark_active(nav, name) + '</nav>'
                out = out.replace(SIDEBAR, filled, 1)
            if HEADER in out:
                out = out.replace(HEADER, header, 1)
            if out != html:
                built += 1
                if not dry:
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(out)
    print('Menu and header written into %d pages%s' % (built, ' (dry run, nothing saved)' if dry else ''))
    if not dry:
        publish()
        fingerprint()


def publish():
    """Copy only the website into dist/ for Netlify to publish."""
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    ignore = lambda d, names: [n for n in names if n.lower().endswith(NEVER_PUBLISH) or n.startswith('.')]
    for name in PUBLISH_FILES:
        shutil.copy2(os.path.join(ROOT, name), os.path.join(DIST, name))
    for folder in PUBLISH_DIRS:
        src = os.path.join(ROOT, folder)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(DIST, folder), ignore=ignore)
    count = sum(len(files) for _, _, files in os.walk(DIST))
    print('Published %d files to dist/' % count)


def fingerprint():
    """Stamp each local .css/.js link in dist/ with a hash of that file's contents."""
    hashes = {}

    def file_hash(path):
        if path not in hashes:
            with open(path, 'rb') as f:
                hashes[path] = hashlib.md5(f.read()).hexdigest()[:8]
        return hashes[path]

    stamped = 0
    for dirpath, _, filenames in os.walk(DIST):
        for name in filenames:
            if not name.endswith('.html'):
                continue
            page = os.path.join(dirpath, name)
            html = open(page, encoding='utf-8').read()

            def repl(m):
                attr, url = m.group(1), m.group(2)
                target = os.path.join(DIST, url.lstrip('/')) if url.startswith('/') else os.path.join(dirpath, url)
                target = os.path.normpath(target)
                if not os.path.isfile(target):
                    return m.group(0)
                return '%s="%s?v=%s"' % (attr, url, file_hash(target))

            out = ASSET.sub(repl, html)
            if out != html:
                stamped += 1
                with open(page, 'w', encoding='utf-8') as f:
                    f.write(out)
    print('Cache fingerprints stamped into %d pages' % stamped)


if __name__ == '__main__':
    main()
