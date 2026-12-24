export async function onRequestGet(context) {
  const target = context.request.url ? new URL(context.request.url).searchParams.get("url") : null;
  if (!target) {
    return new Response("Paramètre url manquant", { status: 400 });
  }

  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return new Response("URL invalide", { status: 400 });
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return new Response("Protocole interdit", { status: 403 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const upstream = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "TiviPlay-Proxy/1.0",
        "Accept": "*/*"
      }
    });
    const headers = new Headers();
    headers.set("Content-Type", upstream.headers.get("content-type") || "text/plain; charset=utf-8");
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "no-store");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (err) {
    return new Response(`Erreur proxy: ${err.message}`, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
