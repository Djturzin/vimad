/* VIMAD: cache para uso offline. Troque VERSAO a cada atualizacao do index.html. */
var VERSAO = "vimad-v16";
var BASE = ["./", "./index.html", "./avisos-modulo.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./catalogo.json", "./eans-web.json", "./guia.js", "./numerar.js", "./mapa3d.js", "./novo.js", "./estoque.js", "./precos.json"];
/* Dados vivos do notebook: nunca cachear (senao o painel mostra pedido velho). */
/* Leitor de texto das fotos (tesseract): cache proprio, sobrevive as atualizacoes do app. */
var OCR = /jsdelivr\.net\/npm\/(tesseract|@tesseract|@zxing)/;
var API = /\/(pendencias|pedidos|resumo|historico|eventos|notificacao)(\/|$|\?)/;

/* leitor de codigo para aparelho sem leitor proprio (iPhone): ja fica guardado. Sem rede, nao trava a instalacao. */
var ZX = "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js";
function leitor() { return caches.open("vimad-ocr").then(function (c) { return c.match(ZX).then(function (h) { return h || fetch(ZX).then(function (r) { if (r.ok) return c.put(ZX, r); }); }); }).catch(function () {}); }

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(BASE.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(leitor).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO && k !== "vimad-ocr"; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Rede primeiro para a pagina (pega atualizacoes), cache se estiver sem sinal.
   Outros arquivos (inclui o three.js do CDN): cache primeiro, guarda na primeira vez. */
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  if (API.test(new URL(r.url).pathname)) return;   // rede direta, sem cache
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) {
      if (res.ok) { var cp = res.clone(); caches.open(VERSAO).then(function (c) { c.put("./index.html", cp); }); }
      return res;
    }).catch(function () { return caches.match("./index.html"); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) {
    return hit || fetch(r).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) { var cp = res.clone(); caches.open(OCR.test(r.url) ? "vimad-ocr" : VERSAO).then(function (c) { c.put(r, cp); }); }
      return res;
    });
  }));
});
