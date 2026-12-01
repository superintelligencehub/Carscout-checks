/* CarScout backup (carscoutlv.pages.dev): the page's server address.
   The page here talks to https://carscoutlv.pages.dev/w/... (the same address as the page), and this function passes
   every request on to the CarScout worker unchanged. So the backup works even though the worker lets browsers read its
   answers only from digitalcreatorhub.github.io: here the browser never talks to the worker itself.
   Example: /w/api/listing?url=... -> https://carscout.pmax70095.workers.dev/api/listing?url=... */
const WORKER = 'https://carscout.pmax70095.workers.dev';

function target(reqUrl) {
  const u = new URL(reqUrl);
  return WORKER + (u.pathname.replace(/^\/w(?=\/|$)/, '') || '/') + u.search;
}

export async function onRequest(ctx) {
  const req = ctx.request;
  let r;
  try {
    r = await fetch(new Request(target(req.url), req));
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'worker_unreachable', message: String(e && e.message || e) }),
      { status: 502, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  }
  const out = new Response(r.body, r);
  out.headers.delete('access-control-allow-origin');   // same address as the page: not needed, and it names the other site
  return out;
}
