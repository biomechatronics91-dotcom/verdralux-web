// VERDRALUX · asesor de ventas con IA.
// La clave del modelo vive solo aquí, en la variable de entorno ANTHROPIC_API_KEY de Netlify;
// el navegador nunca la ve. El navegador envía la conversación (solo texto) y recibe la
// respuesta en streaming (NDJSON: {"t":texto} · {"a":acción} · {"fin":true} · {"error":código}).
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import { INSTRUCCIONES, CONOCIMIENTO } from "./conocimiento.mjs";

const env = (k, d) => (globalThis.Netlify?.env.get(k) ?? process.env[k] ?? d);
// Por defecto usa Netlify AI Gateway: Netlify inyecta ANTHROPIC_API_KEY y ANTHROPIC_BASE_URL y cobra
// en créditos de Netlify (el plan gratis trae 300 al mes; 1 US$ de IA = 180 créditos). Si alguien pone
// su propia ANTHROPIC_API_KEY en Netlify, se usa esa y se paga a Anthropic.
const MODELO = () => env("VLX_MODELO", "claude-haiku-5-5");
const TOPE_DIA = () => Number(env("VLX_TOPE_DIA", "40")); // mensajes con IA al día en todo el sitio
const TOPE_MES = () => Number(env("VLX_TOPE_MES", "400")); // mensajes con IA al mes (≈ 55 créditos con Haiku 5.5)
const POR_IP_10MIN = 12; // mensajes por visitante cada 10 minutos
const POR_IP_DIA = 60; // mensajes por visitante al día
const MAX_TURNOS = 24; // mensajes de historial que se envían al modelo
const MAX_CHARS = 800; // por mensaje del visitante
const MIN_PUBLICO = 10; // el contador público solo se muestra desde 10 reservas (igual que contador.js)

const store = () => getStore({ name: "vlx", consistency: "strong" });
const day = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); // hora de México
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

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
const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
// misma forma inicial que en api.mjs, para que ambos puedan sumar sobre el mismo día
const emptyDay = () => ({ vistas: 0, visitantes: 0, paginas: {}, origen: {}, utm: {}, lista: 0, reservas: 0, cancelaciones: 0, idioma: {} });
const sumaDia = (campos) => bump(store(), "dia/" + day(), (d) => { for (const [k, n] of Object.entries(campos)) if (n) inc(d, k, n); return d; }, emptyDay());

// ---------- límites de uso ----------
async function permitir(ip) {
  const st = store();
  const hoy = day();
  const dia = (await st.get("dia/" + hoy, { type: "json" })) || {};
  if ((dia.ia_mensajes || 0) >= TOPE_DIA()) return "tope";
  const mes = (await st.get("ia-mes/" + hoy.slice(0, 7), { type: "json" })) || { n: 0 };
  if (mes.n >= TOPE_MES()) return "tope";
  const h = createHash("sha256").update(ip + "|" + hoy + "|" + env("STATS_KEY", "vlx")).digest("hex").slice(0, 24);
  let motivo = null;
  const ahora = Date.now();
  await bump(st, `ia-ip/${hoy}/${h}`, (r) => {
    r.t = (r.t || []).filter((x) => ahora - x < 10 * 60e3);
    if (r.n >= POR_IP_DIA || r.t.length >= POR_IP_10MIN) { motivo = "rate"; return r; }
    r.n++; r.t.push(ahora); return r;
  }, { n: 0, t: [] });
  if (!motivo) await bump(st, "ia-mes/" + hoy.slice(0, 7), (m) => { m.n++; return m; }, { n: 0 });
  return motivo;
}

// ---------- herramientas ----------
const FIN = ["grafito", "blanco", "titanio"];
const TIPOS = ["consumidor", "distribuidor", "espacios", "marca", "a_medida", "prensa", "inversion", "consulta", "otro"];
const TOOLS = [
  {
    name: "contar_reservas",
    description: "Devuelve cuántas reservas sin pago hay en la preventa. Úsala solo si el visitante pregunta por el número de reservas.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "mostrar_reserva",
    description: "Muestra al visitante un botón que lo lleva al formulario de reserva sin pago de la preventa. Úsala cuando un consumidor quiera apartar su VERDRALUX Four o acepte reservar.",
    input_schema: {
      type: "object",
      properties: { acabado: { type: "string", enum: FIN, description: "Acabado si el visitante ya lo eligió." } },
      additionalProperties: false,
    },
    eager_input_streaming: true,
  },
  {
    name: "mostrar_contacto",
    description: "Muestra al visitante un formulario de contacto para el equipo comercial, ya rellenado con lo que sabes; la persona revisa, completa su correo y lo envía. Úsala para empresas, pedidos a la medida, colaboraciones, prensa, inversión o preguntas que la base no responde.",
    input_schema: {
      type: "object",
      properties: {
        tipo: { type: "string", enum: TIPOS, description: "Tipo de oportunidad." },
        resumen: { type: "string", description: "Resumen para el equipo comercial, en el idioma del visitante: qué necesita, cantidad, lugar, plazos y cualquier dato útil que haya dicho. Máximo 600 caracteres." },
        nombre: { type: "string", description: "Nombre, solo si el visitante lo dijo." },
        empresa: { type: "string", description: "Empresa, solo si el visitante la dijo." },
        pais: { type: "string", description: "País, solo si el visitante lo dijo." },
      },
      required: ["tipo", "resumen"],
      additionalProperties: false,
    },
    eager_input_streaming: true,
  },
];

const corta = (s, n) => (typeof s === "string" ? s.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n) : "");

async function ejecutar(bloque, acciones, uso) {
  const inp = bloque.input && typeof bloque.input === "object" ? bloque.input : null;
  if (!inp) return { content: "Entrada no válida. Vuelve a intentarlo con los campos del esquema.", is_error: true };
  if (bloque.name === "contar_reservas") {
    const c = (await store().get("conteo", { type: "json" })) || {};
    const total = FIN.reduce((a, f) => a + (c[f] || 0), 0);
    if (total < MIN_PUBLICO) return { content: JSON.stringify({ publico: false, nota: "La cifra todavía no se publica; se mostrará cuando haya más reservas. No des ningún número." }) };
    return { content: JSON.stringify({ publico: true, total, grafito: c.grafito || 0, blanco: c.blanco || 0, titanio: c.titanio || 0 }) };
  }
  if (bloque.name === "mostrar_reserva") {
    const a = { tipo: "reserva" };
    if (inp.acabado !== undefined) { if (!FIN.includes(inp.acabado)) return { content: "acabado no válido", is_error: true }; a.acabado = inp.acabado; }
    acciones.push(a); uso.ia_reserva_mostrada = 1;
    return { content: "Se mostró el botón al formulario de reserva. Dile al visitante que ahí deja su nombre, correo y acabado, sin pagar nada." };
  }
  if (bloque.name === "mostrar_contacto") {
    if (!TIPOS.includes(inp.tipo) || typeof inp.resumen !== "string" || !inp.resumen.trim()) return { content: "Faltan tipo o resumen válidos.", is_error: true };
    acciones.push({ tipo: "contacto", datos: { tipo: inp.tipo, resumen: corta(inp.resumen, 600), nombre: corta(inp.nombre, 80), empresa: corta(inp.empresa, 100), pais: corta(inp.pais, 60) } });
    uso.ia_contacto_mostrado = 1;
    return { content: "Se mostró el formulario de contacto rellenado. El visitante debe revisar, escribir su correo y pulsar enviar; el equipo responde por correo. No digas que ya quedó registrado hasta que lo envíe." };
  }
  return { content: "Herramienta desconocida.", is_error: true };
}

// ---------- conversación ----------
function limpiar(m) {
  if (!Array.isArray(m)) return null;
  const out = [];
  for (const x of m.slice(-MAX_TURNOS)) {
    const role = x && x.r === "a" ? "assistant" : "user";
    const t = corta(x && x.t, role === "user" ? MAX_CHARS : 2000);
    if (!t) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += "\n" + t;
    else out.push({ role, content: t });
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

async function conversar(messages, lang, pagina, enviar) {
  const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), maxRetries: 1, timeout: 45e3 });
  const modelo = MODELO();
  const conFallback = /opus|sonnet|fable/.test(modelo) && !env("ANTHROPIC_BASE_URL"); // con clave propia de Anthropic
  const system = [
    { type: "text", text: INSTRUCCIONES + "\n\n" + CONOCIMIENTO, cache_control: { type: "ephemeral" } },
    { type: "text", text: `Contexto de la visita: idioma de la página ${lang === "en" ? "inglés" : "español"}; página ${pagina}.` },
  ];
  const acciones = [];
  const uso = { ia_mensajes: 1, ia_entrada: 0, ia_salida: 0, ia_cache: 0 };
  let huboTexto = false;
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const params = { model: modelo, max_tokens: 2000, system, tools: TOOLS, messages, output_config: { effort: "low" } };
    // fallbacks solo existe en Opus/Sonnet/Fable y necesita una cabecera beta (AI Gateway no reenvía cabeceras)
    const stream = conFallback
      ? client.beta.messages.stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : client.messages.stream(params);
    stream.on("text", (d) => { if (d) { huboTexto = true; enviar({ t: d }); } });
    const msg = await stream.finalMessage();
    uso.ia_entrada += (msg.usage?.input_tokens || 0) + (msg.usage?.cache_creation_input_tokens || 0);
    uso.ia_cache += msg.usage?.cache_read_input_tokens || 0;
    uso.ia_salida += msg.usage?.output_tokens || 0;
    if (msg.stop_reason === "refusal") {
      enviar({ t: (huboTexto ? "\n\n" : "") + (lang === "en" ? "I can't help with that here. Can I tell you about the VERDRALUX Four or its pre-order?" : "En eso no puedo ayudarte aquí. ¿Te cuento sobre el VERDRALUX Four o su preventa?") });
      break;
    }
    const llamadas = msg.content.filter((b) => b.type === "tool_use");
    if (msg.stop_reason !== "tool_use" || !llamadas.length) break;
    messages.push({ role: "assistant", content: msg.content });
    const resultados = [];
    for (const b of llamadas) {
      const r = await ejecutar(b, acciones, uso);
      resultados.push({ type: "tool_result", tool_use_id: b.id, content: r.content, ...(r.is_error ? { is_error: true } : {}) });
    }
    // si ya respondió y solo mostró un botón o formulario, otra vuelta repetiría el mensaje
    if (huboTexto && llamadas.every((b, i) => b.name !== "contar_reservas" && !resultados[i].is_error)) break;
    messages.push({ role: "user", content: resultados });
    if (huboTexto) enviar({ t: "\n\n" });
    huboTexto = false;
  }
  for (const a of acciones) enviar({ a });
  return uso;
}

export default async (req, context) => {
  if (req.method === "GET") return json({ ia: !!env("ANTHROPIC_API_KEY") });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  if (!env("ANTHROPIC_API_KEY")) return json({ error: "inactivo" }, 503);
  const origen = req.headers.get("origin");
  if (origen && (!URL.canParse(origen) || new URL(origen).host !== new URL(req.url).host)) return json({ error: "origen" }, 403);
  let b;
  try { b = await req.json(); } catch { return json({ error: "bad" }, 400); }
  const messages = limpiar(b && b.m);
  if (!messages) return json({ error: "bad" }, 400);
  const lang = b.lang === "en" ? "en" : "es";
  const pagina = corta(b.p, 60).replace(/[^\w.\-\/]/g, "") || "/";

  const motivo = await permitir(context?.ip || req.headers.get("x-nf-client-connection-ip") || "0");
  if (motivo) { await sumaDia({ ia_bloqueados: 1 }); return json({ error: motivo }, 429); }

  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(ctrl) {
      const enviar = (o) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        const uso = await conversar(messages, lang, pagina, enviar);
        enviar({ fin: true });
        await sumaDia(uso).catch(() => {});
      } catch (e) {
        console.error("asesor", e?.status, e?.message);
        enviar({ error: e?.status === 429 || e?.status === 529 ? "ocupado" : "fallo" });
        await sumaDia({ ia_errores: 1 }).catch(() => {});
      }
      ctrl.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
};

export const config = { path: "/api/asesor" };
