/* Nosso Lar: guarda uma cópia do app no aparelho para abrir e consultar sem internet */
const VERSION = "nossolar-v16";
const CACHE_PG = VERSION;
const PHOTOS = "nossolar-fotos-v1"; // fotos já vistas (fica entre versões)
const PHOTOS_MAX = 1500;
const SHELL = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-rounded-192.png", "./icons/icon-rounded-512.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => fetch(u, { cache: "reload" }).then(r => { if (r && (r.ok || r.type === "opaque")) return c.put(u, r); }).catch(() => null)))).then(() => self.skipWaiting()));
});
// só apaga versões antigas do próprio Nosso Lar (FLUX e Controle usam o mesmo endereço e têm cópias próprias)
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("nossolar-") && k !== VERSION && k !== PHOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// a foto é buscada em modo cors para guardar o arquivo de verdade: a cópia "opaca" (como o navegador guarda
// uma imagem comum) ocupa muito mais espaço no aparelho e fazia parte das fotos não caber e não ficar salva
async function baixaFoto(url, key){
  const r = await fetch(url, { mode: "cors", credentials: "omit" });
  if (r && r.ok) { const c = await caches.open(PHOTOS); await c.put(key, r.clone()); await trimPhotos(); }
  return r;
}
async function foto(e, key){
  const c = await caches.open(PHOTOS), hit = await c.match(key);
  if (hit && hit.type !== "opaque") return hit;
  if (hit) { e.waitUntil(baixaFoto(e.request.url, key).catch(() => null)); return hit; } // cópia antiga: mostra na hora e troca por trás
  try { const r = await baixaFoto(e.request.url, key); if (r && r.ok) return r; } catch { }
  try { return await fetch(e.request); } catch { return Response.error(); }
}
async function trimPhotos(){
  const c = await caches.open(PHOTOS), ks = await c.keys();
  for (let i = 0; i < ks.length - PHOTOS_MAX; i++) await c.delete(ks[i]);
}

/* página guardada e a "impressão digital" dela, para o app saber se existe versão nova */
const PAGINA = "./index.html", VERSAO_KEY = "./__versao";
const SERVIDA = new Map(); // qual versão cada janela aberta recebeu
async function idDe(texto) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join("");
}
async function versaoGuardada(c) {
  const v = await c.match(VERSAO_KEY); if (v) return v.text();
  const p = await c.match(PAGINA, { ignoreSearch: true, ignoreVary: true }) || await c.match("./", { ignoreSearch: true, ignoreVary: true });
  if (!p) return null;
  const id = await idDe(await p.text()); await c.put(VERSAO_KEY, new Response(id)); return id;
}
// busca a página na internet; se mudou, guarda a nova. devolve a resposta e a versão mais nova
async function buscaPagina(req, pre) {
  let r = null;
  if (pre) { try { r = await pre; } catch { } }
  if (!r) r = await fetch(req || PAGINA, { cache: "no-cache" });
  if (!r || !r.ok) throw new Error("página indisponível");
  const texto = await r.clone().text(), id = await idDe(texto), c = await caches.open(CACHE_PG);
  if (id !== await versaoGuardada(c)) {
    await c.put(PAGINA, new Response(texto, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    await c.put(VERSAO_KEY, new Response(id));
  }
  return { r, id };
}
// abre na hora com a cópia guardada, sem esperar a internet (internet fraca, como no metrô, segurava a abertura);
// a versão nova é buscada por trás e o próprio app troca para ela quando não estiver em uso.
// sem cópia guardada (primeira vez), usa a internet
function abrePagina(e, pre) {
  const net = buscaPagina(e.request, pre);
  e.waitUntil(net.catch(() => null));
  e.respondWith((async () => {
    const c = await caches.open(CACHE_PG);
    const id = await versaoGuardada(c);
    const saved = await c.match(PAGINA, { ignoreSearch: true, ignoreVary: true }) || await c.match("./", { ignoreSearch: true, ignoreVary: true });
    if (saved) { if (e.resultingClientId) SERVIDA.set(e.resultingClientId, id); return saved; }
    const x = await net; if (e.resultingClientId) SERVIDA.set(e.resultingClientId, x.id); return x.r;
  })());
}
// o app pergunta: qual versão eu recebi e qual é a mais nova na internet
self.addEventListener("message", e => {
  const d = e.data || {}, src = e.source;
  if (d.tipo !== "versao" || !src) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE_PG);
    const minha = SERVIDA.get(src.id) || null, guardada = await versaoGuardada(c);
    let nova = null;
    try { nova = (await buscaPagina()).id; } catch { }
    src.postMessage({ tipo: "versao", minha, guardada, nova });
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // fotos do Storage (links assinados): o código do link muda a cada carregamento,
  // então a cópia é guardada pelo caminho da foto, sem o código
  if (url.pathname.includes("/storage/v1/object/sign/")) {
    e.respondWith(foto(e, url.origin + url.pathname));
    return;
  }
  if (url.hostname.endsWith("supabase.co")) return; // dados e login: sempre direto na internet

  if (req.mode === "navigate" && new URL(req.url).pathname.endsWith("/confirmado.html")) return; // página de e-mail confirmado: sempre direto da internet
  if (req.mode === "navigate") { abrePagina(e); return; }
  // demais arquivos (biblioteca, fonte, ícones): usa a cópia e atualiza por trás
  const isAsset = url.origin === location.origin || url.hostname === "cdn.jsdelivr.net" || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
  if (!isAsset) return;
  e.respondWith(caches.match(req, { ignoreVary:true }).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => null)); return hit; }
    return net;
  }));
});
