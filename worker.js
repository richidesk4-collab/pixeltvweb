// Proxy para Cloudflare Workers (gratis). Permite que la web (https) lea servidores http y evita CORS.
// Reescribe las listas .m3u8 para que los segmentos de video también pasen por acá.
const ALLOWED = [                      // <- tus dominios (sin barra al final). Agregá acá el dominio donde publiques la página.
  "https://pixeltvv.netlify.app",
  "https://pixel-tv-9ee76.web.app",
  "https://pixel-tv-9ee76.firebaseapp.com",
  "https://pixeltvweb.vercel.app",
];
const ALLOW_LOCAL = true;              // permite probar desde http://localhost (poné false cuando termines de probar)

// Identificaciones que se prueban en orden si el servidor rechaza (401/403) o no responde.
const UAS = [
  "IPTVSmartersPro/3.1.5 (Linux; Android 14; Mobile)",   // la misma que usa tu app
  "VLC/3.0.18 LibVLC/3.0.18",
  "ExoPlayerLib/2.18.7",
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
];

// Solo se prueba OTRA identificación si el servidor RECHAZA (401/403/406/458). Si tarda o no responde NO se reintenta:
// cada reintento abre otra conexión en la cuenta IPTV (casi todas permiten 1 o 2) y eso dejaba "ocupada" la cuenta
// para el intento siguiente, que fallaba aunque el canal anduviera bien.
const REJECT = new Set([401, 403, 406, 458]);
const WAIT_MS = 25000;                 // un canal / película puede tardar en empezar; la app espera lo mismo

async function pedir(target, range, method, refUrl) {
  let ultimo = null;
  for (const ua of UAS) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), WAIT_MS);
    try {
      const r = await fetch(target, {
        method: method || "GET",
        headers: { "User-Agent": ua, "Accept": "*/*", ...(range ? { Range: range } : {}), ...(refUrl ? { Referer: refUrl, Origin: new URL(refUrl).origin } : {}) },
        redirect: "follow", signal: ac.signal,
      });
      clearTimeout(t);
      if (!REJECT.has(r.status)) return { r, ua };
      ultimo = { status: r.status, ua };
      r.body && r.body.cancel();
    } catch (e) {
      clearTimeout(t);
      return { fail: { status: 504, ua, err: "El servidor no respondió en " + WAIT_MS / 1000 + " s" } };
    }
  }
  return { fail: ultimo };
}

// Diagnóstico (?diag=1): consulta la cuenta del servidor IPTV (estado, conexiones en uso) y prueba el video, para saber POR QUÉ da 403.
async function diagnose(target) {
  const out = { ip: null, api: null, tests: [] };
  const get = async (url, headers, ms) => {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms || 9000);
    try { return await fetch(url, { headers, redirect: "follow", signal: ac.signal }); } finally { clearTimeout(t); }
  };
  try { out.ip = (await (await get("https://api.ipify.org?format=json", {}, 4000)).json()).ip; } catch (e) {}
  const m = target.match(/^(https?:\/\/[^/]+)\/(?:live|movie|series)\/([^/]+)\/([^/]+)\//i);
  if (m) {
    try {
      const r = await get(m[1] + "/player_api.php?username=" + m[2] + "&password=" + m[3], { "User-Agent": UAS[0], "Accept": "*/*" });
      const j = await r.json(), u = j.user_info || {};
      out.api = { status: r.status, auth: u.auth, state: u.status, exp: u.exp_date, active: u.active_cons, max: u.max_connections };
    } catch (e) { out.api = { error: String((e && e.message) || e) }; }
  }
  for (const ua of UAS.slice(0, 2)) {
    try {
      const r = await get(target, { "User-Agent": ua, "Accept": "*/*", "Range": "bytes=0-0" }, 8000);
      const t = { ua: ua.split("/")[0], status: r.status, server: r.headers.get("server"), type: r.headers.get("content-type") };
      if (r.status >= 400) t.body = (await r.text()).slice(0, 160); else r.body && r.body.cancel();
      out.tests.push(t);
    } catch (e) { out.tests.push({ ua: ua.split("/")[0], error: String((e && e.message) || e) }); }
  }
  return out;
}

export default {
  async fetch(req) {
    const origin = req.headers.get("Origin") || "";
    const ref = req.headers.get("Referer") || "";
    const local = ALLOW_LOCAL && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const okOrigin = local ? origin : ALLOWED.find(a => origin === a || ref.startsWith(a + "/"));
    const cors = { "Access-Control-Allow-Origin": okOrigin || ALLOWED[0], "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS", "Access-Control-Allow-Headers": "*", "Access-Control-Max-Age": "86400", "Access-Control-Expose-Headers": "X-Upstream-Status, X-Proxy-UA, Content-Range, Accept-Ranges, Content-Length, Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (!okOrigin) return new Response("Forbidden: este dominio no está en ALLOWED de worker.js (" + (origin || ref || "sin origen") + ")", { status: 403, headers: cors });

    const self = new URL(req.url);
    const target = self.searchParams.get("u");
    if (!target || !/^https?:\/\//i.test(target)) return new Response("ok", { headers: cors });

    if (self.searchParams.get("diag")) {
      return new Response(JSON.stringify(await diagnose(target)), { headers: { ...cors, "Content-Type": "application/json" } });
    }
    let refUrl = self.searchParams.get("ref") || ""; if (!/^https?:\/\//i.test(refUrl)) refUrl = "";   // video sacado de una página: se pide con esa página como Referer
    const { r: up, ua, fail } = await pedir(target, req.headers.get("Range"), req.method === "HEAD" ? "HEAD" : "GET", refUrl);
    if (fail) {
      return new Response("El servidor IPTV rechazó el pedido (" + fail.status + ")" + (fail.err ? ": " + fail.err : ""), {
        status: fail.status, headers: { ...cors, "X-Upstream-Status": String(fail.status), "X-Proxy-UA": "ninguna funcionó" } });
    }
    const ct = up.headers.get("content-type") || "";
    const h = new Headers(cors);
    h.set("Content-Type", ct);
    h.set("X-Upstream-Status", String(up.status));
    h.set("X-Proxy-UA", ua);
    for (const k of ["content-range", "accept-ranges", "content-length"]) if (up.headers.get(k)) h.set(k, up.headers.get(k));

    if (req.method !== "HEAD" && (/\.m3u8/i.test(target) || /\.m3u8/i.test(up.url || "") || /mpegurl/i.test(ct))) {
      const wrap = u => self.origin + "/?u=" + encodeURIComponent(new URL(u, up.url).href) + (refUrl ? "&ref=" + encodeURIComponent(refUrl) : "");
      const txt = (await up.text()).split("\n").map(l => {
        const t = l.trim();
        if (!t) return l;
        if (t.startsWith("#")) return l.replace(/URI="([^"]+)"/g, (_, u) => `URI="${wrap(u)}"`);
        return wrap(t);
      }).join("\n");
      h.delete("content-length");
      return new Response(txt, { status: up.status, headers: h });
    }
    return new Response(up.body, { status: up.status, headers: h });
  },
};
