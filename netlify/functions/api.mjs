// VERDRALUX · API mínima: medición de visitas sin cookies, conteo público de reservas y panel privado.
import { getStore } from "@netlify/blobs";

const FIN = ["grafito", "blanco", "titanio"];
const json = (o, s = 200, h = {}) =>
  new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...h } });
const store = () => getStore({ name: "vlx", consistency: "strong" });
const day = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); // día en hora de México (UTC-6)
const clip = (s, n = 80) => String(s || "").replace(/[^\w.\-\/:áéíóúñ]/gi, "").slice(0, n);

// lectura-modificación-escritura con reintento por ETag
async function bump(st, key, fn, init) {
  for (let i = 0; i < 6; i++) {
    const cur = await st.getWithMetadata(key, { type: "json" });
    const val = fn(cur ? cur.data : structuredClone(init));
    const opt = cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true };
    const r = await st.setJSON(key, val, opt);
    if (r && r.modified !== false) return val;
  }
  return null;
}
const inc = (o, k, n = 1) => { if (k) o[k] = (o[k] || 0) + n; };
const emptyDay = () => ({ vistas: 0, visitantes: 0, paginas: {}, origen: {}, utm: {}, lista: 0, reservas: 0, cancelaciones: 0, idioma: {} });

async function hit(req) {
  let b = {};
  try { b = JSON.parse(await req.text()); } catch {}
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(ua)) return json({ ok: true, bot: true });
  const st = store();
  await bump(st, "dia/" + day(), (d) => {
    if (b.e === "lista") inc(d, "lista");
    else if (b.e === "lead-asesor") inc(d, "ia_leads");
    else {
      d.vistas++; if (b.n) d.visitantes++;
      inc(d.paginas, clip(b.p, 60) || "/");
      if (b.r) inc(d.origen, clip(b.r, 60));
      if (b.s) inc(d.utm, clip(b.s, 40));
      if (b.n) inc(d.idioma, b.l === "en" ? "en" : "es");
    }
    return d;
  }, emptyDay());
  return json({ ok: true });
}

async function counts() {
  const c = (await store().get("conteo", { type: "json" })) || { grafito: 0, blanco: 0, titanio: 0 };
  return { available: true, total: FIN.reduce((a, f) => a + (c[f] || 0), 0), grafito: c.grafito || 0, blanco: c.blanco || 0, titanio: c.titanio || 0 };
}

async function reserva(req) {
  let b = {};
  try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const id = clip(b.id, 64);
  if (id.length < 8) return json({ error: "id" }, 400);
  const st = store();
  const prev = await st.get("res/" + id, { type: "json" });
  if (b.cancel) {
    if (prev) {
      await st.delete("res/" + id);
      await bump(st, "conteo", (c) => { c[prev.finish] = Math.max(0, (c[prev.finish] || 0) - 1); return c; }, { grafito: 0, blanco: 0, titanio: 0 });
      await bump(st, "dia/" + day(), (d) => { d.cancelaciones++; return d; }, emptyDay());
    }
    return json(await counts());
  }
  const f = String(b.finish || "");
  if (!FIN.includes(f)) return json({ error: "finish" }, 400);
  await st.setJSON("res/" + id, { finish: f, ts: new Date().toISOString(), lang: b.lang === "en" ? "en" : "es" });
  if (!prev || prev.finish !== f) {
    await bump(st, "conteo", (c) => { if (prev) c[prev.finish] = Math.max(0, (c[prev.finish] || 0) - 1); inc(c, f); return c; }, { grafito: 0, blanco: 0, titanio: 0 });
  }
  if (!prev) await bump(st, "dia/" + day(), (d) => { d.reservas++; return d; }, emptyDay());
  return json(await counts());
}

async function stats(req, url) {
  const key = Netlify.env.get("STATS_KEY");
  if (!key || url.searchParams.get("k") !== key) return json({ error: "no autorizado" }, 401);
  const st = store();
  const { blobs } = await st.list({ prefix: "dia/" });
  const dias = [];
  for (const b of blobs) { const d = await st.get(b.key, { type: "json" }); if (d) dias.push({ dia: b.key.slice(4), ...d }); }
  dias.sort((a, b) => (a.dia < b.dia ? 1 : -1));
  return json({ dias, conteo: await counts() });
}

export default async (req) => {
  const url = new URL(req.url);
  const r = url.pathname.replace(/^\/api\//, "");
  try {
    if (r === "hit" && req.method === "POST") return await hit(req);
    if (r === "count") return json(await counts(), 200, { "Cache-Control": "public, max-age=30" });
    if (r === "reserva" && req.method === "POST") return await reserva(req);
    if (r === "stats") return await stats(req, url);
    return json({ error: "no encontrado" }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: "fallo" }, 500);
  }
};

export const config = { path: ["/api/hit", "/api/count", "/api/reserva", "/api/stats"] };
