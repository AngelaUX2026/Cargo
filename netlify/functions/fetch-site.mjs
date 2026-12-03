// Website fetcher for the Theme Builder's Fill From Website (served at /api/fetch?url=...).
// Browsers can't read another company's website directly, so this reads the page, a
// stylesheet or a logo for the builder and returns it as JSON. Locally, scripts/serve.py
// answers the same address; keep the two in step.
//
// Safety: http(s) only, public internet only (every redirect hop is checked), 3 MB and
// 10 second limits, text and SVG only. The site's Netlify team login also covers it.
import { lookup } from 'node:dns/promises';
import net from 'node:net';

const MAX_BYTES = 3 * 1024 * 1024;
const TIMEOUT_MS = 10000;
const MAX_REDIRECTS = 5;
const TYPES = ['text/html', 'text/css', 'image/svg+xml', 'application/xhtml+xml', 'text/plain', 'text/xml', 'application/xml'];
const AGENT = 'Mozilla/5.0 (compatible; CargoThemeBuilder/1.0)';

class FetchError extends Error {}

function privateAddress(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19));
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith('::ffff:')) return privateAddress(v6.slice(7));
  return v6 === '::' || v6 === '::1' || v6.startsWith('fc') || v6.startsWith('fd') || v6.startsWith('fe8') || v6.startsWith('fe9') || v6.startsWith('fea') || v6.startsWith('feb') || v6.startsWith('ff');
}

async function publicUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new FetchError('Enter a full website address, e.g. https://www.example.com'); }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new FetchError('Only http and https website addresses can be read.');
  let addresses;
  try { addresses = await lookup(url.hostname, { all: true }); } catch { throw new FetchError("That website address couldn't be found."); }
  if (!addresses.length || addresses.some((a) => privateAddress(a.address))) throw new FetchError("That address is on a private network, so it can't be read.");
  return url;
}

async function fetchSite(raw) {
  let url = await publicUrl(raw);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'User-Agent': AGENT, Accept: 'text/html,text/css,image/svg+xml,*/*;q=0.5' }
    }).catch(() => { throw new FetchError("The website couldn't be reached."); });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = await publicUrl(new URL(res.headers.get('location'), url).href); // every hop is checked
      continue;
    }
    if (!res.ok) throw new FetchError('The website answered with error ' + res.status + '. It may block automated visits.');
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (type && !TYPES.some((t) => type.startsWith(t))) throw new FetchError('That file type (' + type + ") isn't read.");
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) { reader.cancel(); throw new FetchError('That page is too large to read.'); }
      chunks.push(value);
    }
    const body = new TextDecoder('utf-8').decode(Buffer.concat(chunks));
    return { ok: true, url: url.href, contentType: type, body };
  }
  throw new FetchError('The website redirected too many times.');
}

export default async (req) => {
  const target = new URL(req.url).searchParams.get('url') || '';
  let result;
  try {
    result = await fetchSite(target);
  } catch (e) {
    result = { ok: false, error: e instanceof FetchError ? e.message : "The website couldn't be read." };
  }
  return new Response(JSON.stringify(result), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
};

export const config = { path: '/api/fetch' };
