/* VIMAD: interface simples. Uma tela só: busca no topo, mapa, painel.
   Os dados e as regras continuam no index.html; aqui fica só a tela (via window.VApp). */
(function () {
  "use strict";
  var A = window.VApp, VM = window.VM, G = window.VGuia;
  if (!A || !VM || !G) return;
  var h = A.h, sv = A.sv, raiz = document.documentElement;

  /* ---------- visual: mesmos tokens do catálogo Vimad ---------- */
  var fonte = document.createElement("link");
  fonte.rel = "stylesheet";
  fonte.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&family=Inter:wght@400;500;600;700&display=swap";
  document.head.appendChild(fonte);
  var css = document.createElement("style");
  css.textContent = [
    "#app{--g:#04592B;--gl:#e8f3ec;--ink:#14201a;--mut:#55635b;--bd:#e1e7e3;--bd2:#c6d3cb;--bg:#f5f7f5;--w:#fff;--red:#b3261e;--redl:#fdeceb;--pl:#F6C61B;--f:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--fh:Montserrat,Inter,system-ui,sans-serif;",
    "position:fixed;inset:0;z-index:50;display:none;background:var(--bg);color:var(--ink);font:400 16px/24px var(--f);color-scheme:light;-webkit-font-smoothing:antialiased;grid-template:auto minmax(0,1fr) auto auto/minmax(0,1fr);grid-template-areas:'hd' 'mp' 'pn' 'nv'}",
    "html.novo{--blue:#04592B;--onblue:#fff;--f-body:Inter,system-ui,sans-serif;--f-sign:Montserrat,Inter,system-ui,sans-serif}html.novo #app{display:grid}html.novo body>header.top,html.novo body>main,html.novo body>nav.nav{display:none!important}html.novo,html.novo body{overflow:hidden}",
    "html.sol #app{--ink:#000;--mut:#222;--bd:#000;--bd2:#000;--bg:#fff;--g:#00381a;font-size:18px}",
    "#app *{box-sizing:border-box}#app button,#app input,#app select,#app textarea{font:inherit;color:inherit}#app button{cursor:pointer;touch-action:manipulation}#app svg{display:block;flex:none}#app p{margin:0}",
    "#app :focus-visible{outline:3px solid #0a7a3d;outline-offset:2px}#app header :focus-visible,#app nav :focus-visible{outline-color:var(--pl)}",
    /* topo */
    "#app header{grid-area:hd;background:var(--g);color:#fff;display:flex;align-items:center;gap:16px;padding:8px 16px;padding-top:calc(8px + env(safe-area-inset-top))}",
    ".n-logo{font:800 22px/28px var(--fh);letter-spacing:.5px}",
    ".n-bus{flex:1;max-width:640px;position:relative}.n-bus>svg{position:absolute;left:14px;top:12px;color:#55635b;pointer-events:none}",
    "#app .n-bus input{width:100%;height:48px;border:0;border-radius:12px;padding:0 52px 0 46px;background:#fff;color:#14201a;font-size:16px;appearance:none;-webkit-appearance:none}.n-bus input::-webkit-search-cancel-button{display:none}",
    ".n-bus button{position:absolute;right:0;top:0;width:48px;height:48px;border:0;background:none;color:#55635b!important;display:grid;place-items:center}",
    /* navegação */
    "#app nav{grid-area:nv;display:grid;grid-template-columns:repeat(4,1fr);background:var(--w);border-top:1px solid var(--bd);padding-bottom:env(safe-area-inset-bottom)}",
    "#app nav button{height:64px;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px;line-height:16px;font-weight:600;color:var(--mut);position:relative}",
    "#app nav button[aria-current=true]{color:var(--g)}#app nav button[aria-current=true] svg{stroke-width:2.6}",
    ".n-bd{position:absolute;top:6px;left:calc(50% + 8px);min-width:20px;height:20px;border-radius:99px;background:var(--pl);color:#14201a;font:700 12px/20px var(--f);padding:0 5px;text-align:center}",
    /* mapa */
    ".n-mp{grid-area:mp;position:relative;min-height:0;overflow:hidden}.n-sc{position:absolute;inset:0;overflow:auto;display:flex;overscroll-behavior:contain;scrollbar-width:none}.n-sc::-webkit-scrollbar{display:none}.n-sc svg{margin:auto}",
    ".n-zm{position:absolute;right:12px;top:12px}.n-zm button{height:44px;padding:0 16px;border:1px solid var(--bd2);border-radius:99px;background:var(--w);font-weight:600;font-size:14px!important;box-shadow:0 4px 12px #00000012}",
    ".m-ch{fill:var(--w);stroke:#8c9a92;stroke-width:.07;stroke-linejoin:round}.m-ob{fill:#edf0ee}.m-rm{fill:#f1f4f2}.m-tx{font:600 .34px var(--f);fill:#6d7a73;text-anchor:middle}",
    ".m-es{cursor:pointer}.m-es rect{fill:#dbe9e0;stroke:#7fa68e;stroke-width:.04}.m-es.vz rect{fill:#fff;stroke:#b9c5be}.m-es text{font-family:var(--f);font-weight:700;fill:var(--g);text-anchor:middle;pointer-events:none}.m-es.vz text{fill:#6d7a73}",
    ".m-es.rt rect{fill:var(--pl);stroke:#14201a}.m-es.rt text{fill:#14201a}.m-es.on rect{fill:var(--g);stroke:var(--g)}.m-es.on text{fill:#fff}",
    ".m-pt{fill:none;stroke:#0a7a3d;stroke-width:.16;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:.02 .32}.m-me{fill:#0a7a3d;stroke:#fff;stroke-width:.09}.m-ent{fill:#14201a}.m-ent+text{fill:#fff}",
    /* painel */
    ".n-pn{grid-area:pn;background:var(--w);border-top:1px solid var(--bd);border-radius:20px 20px 0 0;margin-top:-20px;position:relative;z-index:2;display:flex;flex-direction:column;min-height:0;box-shadow:0 -8px 24px #0000000f;height:auto;max-height:54dvh}",
    "#app.p-min .n-pn{height:76px;overflow:hidden}#app.p-full .n-pn{max-height:none;height:calc(100dvh - 148px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}",
    ".n-hd{flex:none;display:flex;align-items:center;gap:8px;padding:12px 16px 8px;min-height:64px}.n-hd h2{flex:1;min-width:0;margin:0;font:700 20px/26px var(--fh)}.n-hd small{display:block;font:400 14px/20px var(--f);color:var(--mut)}",
    ".n-ib{width:48px;height:48px;flex:none;border:0;border-radius:12px;background:var(--bg);display:grid;place-items:center}",
    ".n-bd2{flex:1;min-height:0;overflow:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}",
    ".n-ft{flex:none;display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--bd);background:var(--w)}.n-ft:empty{display:none}",
    /* peças */
    ".n-b{min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0 20px;border:1px solid var(--bd2);border-radius:12px;background:var(--w);font-weight:600!important;text-align:center}.n-ft .n-b{flex:1;padding:0 8px}.n-b.pri{background:var(--g);border-color:var(--g);color:#fff!important}.n-ft .n-b.pri{flex:2}.n-b.red{color:var(--red)!important}.n-b:disabled{background:#c9d1cc;border-color:#c9d1cc;color:#fff!important;cursor:default}",
    ".n-go{display:flex;align-items:center;gap:16px;width:100%;min-height:76px;padding:12px 16px;border:1px solid var(--bd);border-radius:16px;background:var(--w);text-align:left}.n-go b{display:block;font-weight:600;font-size:17px}.n-go small{display:block;font-size:14px;line-height:20px;color:var(--mut)}.n-go>span{flex:1;min-width:0}.n-go>i{width:44px;height:44px;border-radius:12px;background:var(--gl);color:var(--g);display:grid;place-items:center;flex:none}",
    ".n-go.pri{background:var(--g);border-color:var(--g);color:#fff!important}.n-go.pri small{color:#d6eadd}.n-go.pri>i{background:#ffffff1f;color:#fff}",
    ".n-ls{display:flex;flex-direction:column}.n-it{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:8px 0;border:0;border-bottom:1px solid var(--bd);background:none;text-align:left}.n-it:last-child{border-bottom:0}.n-it>span.t{flex:1;min-width:0;font-weight:500;line-height:21px;overflow-wrap:anywhere}.n-it small{display:block;font-weight:400;font-size:14px;line-height:19px;color:var(--mut)}",
    "#app .n-pl{flex:none;min-width:72px;padding:4px 8px;border-radius:8px;background:var(--pl);color:#14201a;font:800 18px/26px var(--fh);text-align:center;font-variant-numeric:tabular-nums}#app .n-pl.no{background:var(--redl);color:var(--red);font:700 13px/18px var(--f)}#app .n-pl.xl{font-size:48px;line-height:60px;padding:8px 24px;border-radius:16px;align-self:flex-start}",
    ".n-qt{flex:none;min-width:44px;font:800 22px/28px var(--fh);text-align:right;font-variant-numeric:tabular-nums}",
    ".n-ck{flex:none;width:52px;height:52px;border:2px solid var(--bd2);border-radius:14px;background:var(--w);display:grid;place-items:center;color:transparent!important}.n-it.ok .n-ck{background:var(--g);border-color:var(--g);color:#fff!important}.n-it.ok .t,.n-it.ok .n-qt{opacity:.5;text-decoration:line-through}.n-it.ok small{text-decoration:none}",
    ".n-pr{height:8px;border-radius:99px;background:var(--bd);overflow:hidden;flex:none}.n-pr i{display:block;height:100%;background:var(--g);transition:width .2s}",
    ".n-sg{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--bg);flex:none}.n-sg button{flex:1;min-height:44px;border:0;border-radius:8px;background:none;font-weight:600;font-size:15px!important;color:var(--mut)}.n-sg button[aria-pressed=true]{background:var(--w);color:var(--g);box-shadow:0 1px 3px #00000022}",
    ".n-h{font-weight:700;font-size:15px;line-height:20px;margin:8px 0 0}.n-mt{color:var(--mut);font-size:15px;line-height:22px}.n-al{padding:12px 16px;border-radius:12px;background:var(--redl);color:var(--red);font-weight:500;font-size:15px;line-height:22px}",
    /* estante de frente */
    ".n-rk{border:2px solid var(--bd2);border-radius:12px;overflow:hidden;flex:none}.n-lv{display:flex;align-items:stretch;border-bottom:6px solid #cfdad3;min-height:64px}.n-lv:last-child{border-bottom:0}.n-lv.on{background:var(--gl)}.n-lv>b{flex:none;width:48px;display:grid;place-items:center;font:800 20px/24px var(--fh);color:var(--mut);background:var(--bg)}.n-lv.on>b{background:var(--g);color:#fff}",
    ".n-lv>div{flex:1;min-width:0;padding:4px 12px}.n-lv .n-it{min-height:52px;padding:6px 0}.n-lv .vz{display:flex;align-items:center;min-height:56px;color:var(--mut);font-size:15px}button.n-lv{width:100%;border-width:0 0 6px;border-style:solid;border-color:#cfdad3;background:none;text-align:left;padding:0}button.n-lv.on{background:var(--gl)}",
    ".n-st{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px}.n-st>span:last-child{display:flex;align-items:center;gap:4px}.n-st button{width:48px;height:48px;border:1px solid var(--bd2);border-radius:12px;background:var(--w);font-size:24px!important;line-height:1}.n-st input{width:72px;height:48px;border:1px solid var(--bd2);border-radius:12px;text-align:center;font-weight:700!important;font-size:18px!important;background:var(--w)}",
    ".n-tx{width:100%;min-height:52px;border:1px solid var(--bd2);border-radius:12px;padding:12px 16px;background:var(--w);font-size:16px!important}textarea.n-tx{min-height:120px}",
    ".n-cam .svcam{margin:0;height:34dvh;border-radius:16px}.n-foto .btns>.btn:first-child{display:none}.n-foto .btn{min-height:52px;width:100%;border:1px solid var(--bd2);border-radius:12px;background:var(--w);font-weight:600}",
    ".n-ps{margin:0;padding:0 0 0 24px;display:flex;flex-direction:column;gap:4px}",
    ".n-ts{position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9;width:min(440px,calc(100vw - 32px));background:#14201a;color:#fff;border-radius:12px;padding:4px 4px 4px 16px;min-height:56px;display:flex;align-items:center;gap:12px;font-size:15px;line-height:20px;box-shadow:0 16px 40px #00000040}.n-ts span{flex:1;padding:8px 0}.n-ts button{min-height:48px;padding:0 16px;border:0;background:none;color:#8fd6ab!important;font-weight:700}",
    "#n-volta{position:fixed;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:60;min-height:52px;padding:0 20px;border:0;border-radius:99px;background:#04592B;color:#fff;font:600 16px Inter,system-ui,sans-serif;box-shadow:0 6px 16px #04592b55}html.novo #n-volta{display:none}",
    /* tablet deitado: painel ao lado */
    "@media (min-width:900px),(min-width:640px) and (orientation:landscape){#app{grid-template:auto minmax(0,1fr)/minmax(0,1fr) minmax(360px,400px);grid-template-areas:'hd nv' 'mp pn'}#app .n-pn,#app.p-min .n-pn,#app.p-full .n-pn{height:auto;max-height:none;margin:0;border-radius:0;border-top:0;border-left:1px solid var(--bd);box-shadow:none}.n-hd .n-tg{display:none}",
    "#app nav{background:var(--g);border:0;padding:env(safe-area-inset-top) 8px 0}#app nav button{color:#d6eadd}#app nav button[aria-current=true]{color:#fff;box-shadow:inset 0 -4px 0 var(--pl)}.n-ts{left:calc((100vw - 400px)/2)}}",
    "@media print{#app{display:none!important}}@media (prefers-reduced-motion:reduce){#app *{transition:none!important}}"
  ].join("");
  document.head.appendChild(css);

  var IC = {
    busca: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4", lista: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
    bipar: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M12 8v8M16 8v8",
    mais: "M4 7h16M4 12h16M4 17h16", x: "M6 6l12 12M18 6L6 18", volta: "M15 5l-7 7 7 7", caixa: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", ok: "M5 13l4 4L19 7",
    cima: "M6 14l6-6 6 6", seta: "M9 5l7 7-7 7", entra: "M12 4v12M7 11l5 5 5-5M4 20h16", num: "M9 4L7 20M17 4l-2 16M4 9h16M3 15h16", print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z", sol: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1", sino: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", disco: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6", lapis: "M4 20l1-5L16 4l4 4L9 19z"
  };
  function ic(n, t) {
    var s = sv("svg", { width: t || 24, height: t || 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" });
    sv("path", { d: IC[n] }, s); return s;
  }
  function pl(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function m2(n) { return n == null ? "" : String(n).replace(".", ","); }

  /* ---------- dados ---------- */
  function estantes() { return A.S().objs.filter(function (o) { return o.t === "estante" && o.x > -2; }); }
  function ender(o, l) { return A.short(o) + (l ? "-" + A.nv(o, l) : ""); }
  function pend(o) { return o.itens.some(function (i) { return !i.ok; }); }
  function ddia() {
    /* hoje e atrasados; se nada tiver data, tudo o que falta */
    var t = A.orders(), hj = t.filter(function (o) { var d = A.diaOff(o); return d === 0 || d === -1; });
    return hj.length ? hj : t.filter(function (o) { return A.diaOff(o) === null; });
  }
  function damanha() { return A.orders().filter(function (o) { return A.diaOff(o) === 1; }); }
  function lista() { return S.dia === "m" ? damanha() : S.dia === "t" ? A.orders() : ddia(); }
  function grupos(l) {
    var d = A.routeData(l), g = [], sh = {};
    Object.keys(d.gr).forEach(function (k) { var x = d.gr[k]; sh[x.m.o.id] = x.m.o; g.push({ o: x.m.o, l: x.m.l, refs: x.refs }); });
    var ord = A.order(Object.keys(sh).map(function (i) { return sh[i]; })).map(function (o) { return o.id; });
    g.sort(function (a, b) { return ord.indexOf(a.o.id) - ord.indexOf(b.o.id) || b.l - a.l; });
    Object.keys(d.ms).forEach(function (k) { g.push({ o: null, refs: d.ms[k].refs }); });
    g.forEach(function (x) {
      x.nome = x.refs[0].it.nome; x.cod = x.refs[0].it.cod || x.refs[0].it.sku || "";
      x.qtd = x.refs.reduce(function (a, r) { return a + (+r.it.qtd || 0); }, 0);
      x.ok = x.refs.every(function (r) { return r.it.ok; });
    });
    return g;
  }
  function marca(g, v) { g.refs.forEach(function (r) { r.it.ok = v; r.it.falta = 0; }); A.qsave(); selo(); }
  function omie(c) { var e = c && window.VEstoque ? window.VEstoque.get(c) : null; return e ? "Omie " + m2(e.disponivel) : ""; }
  function nomeN(o, l) { return "Estante " + A.short(o) + ", nível " + A.nv(o, l) + (l === 1 ? ", o de baixo" : l === (o.lv || 1) ? ", o de cima" : ""); }
  var ALI = "vimad-eans-v1";
  function alias() { try { return JSON.parse(localStorage.getItem(ALI)) || {}; } catch (e) { return {}; } }
  function doCodigo(c) {
    var a = alias()[A.an(c)], L = A.catAll();
    if (a) { var f = L.filter(function (p) { return p.c === a || p.d === a; })[0]; if (f) return { p: f, l: [] }; }
    var r = A.scanLook(c); return { p: r.one, l: r.list };
  }
  function lugares(p) {
    var w = A.whereIs(p, p.c); if (w.length) return w;
    var m = A.matchItem({ cod: p.c, sku: "", nome: p.d }); return m ? [m] : [];
  }

  /* ---------- estrutura ---------- */
  var S = { v: "inicio", hist: [], on: null, alvo: null, pos: null, path: null, dia: "h", modo: "lugar", tudo: null, put: null };
  var cam = null, app = h("div", { id: "app" }), busca, limpa, sc = h("div", { "class": "n-sc" }), titulo = h("h2"), corpo = h("div", { "class": "n-bd2" }), pe = h("div", { "class": "n-ft" }), bVolta, bTudo, bAlt, abas = {}, sl;
  busca = h("input", { type: "search", inputmode: "search", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Nome ou código", "aria-label": "Buscar produto" });
  limpa = h("button", { type: "button", "aria-label": "Limpar busca", hidden: "", onclick: function () { busca.value = ""; limpa.hidden = true; ir("inicio"); } }, [ic("x", 20)]);
  bTudo = h("button", { type: "button", onclick: function () { S.tudo = !S.tudo; mapa(); foca(); } });
  bVolta = h("button", { "class": "n-ib", type: "button", "aria-label": "Voltar", onclick: function () { volta(); } }, [ic("volta")]);
  bAlt = h("button", { "class": "n-ib n-tg", type: "button", "aria-label": "Mostrar mais mapa ou mais painel", onclick: function () { tam(app.classList.contains("p-min") ? "half" : app.classList.contains("p-full") ? "half" : "min"); setTimeout(foca, 60); } }, [ic("cima")]);
  function aba(id, nome, icone, fn) { return (abas[id] = h("button", { type: "button", onclick: fn }, [ic(icone, 26), nome])); }
  app.appendChild(h("header", null, [h("div", { "class": "n-logo", text: "VIMAD" }), h("div", { "class": "n-bus" }, [ic("busca"), busca, limpa])]));
  app.appendChild(h("div", { "class": "n-mp" }, [sc, h("div", { "class": "n-zm" }, [bTudo])]));
  app.appendChild(h("section", { "class": "n-pn", "aria-label": "Painel" }, [h("div", { "class": "n-hd" }, [bVolta, titulo, bAlt]), corpo, pe]));
  app.appendChild(h("nav", { "aria-label": "Menu" }, [
    aba("inicio", "Mapa", "busca", function () { busca.value = ""; limpa.hidden = true; ir("inicio"); }), aba("separar", "Separar", "lista", function () { ir("separar"); }),
    aba("bipar", "Bipar", "bipar", function () { ir("bipar"); }), aba("mais", "Mais", "mais", function () { ir("mais"); })]));
  sl = h("span", { "class": "n-bd", hidden: "" }); abas.separar.appendChild(sl);
  document.body.appendChild(app);
  document.body.appendChild(h("button", { id: "n-volta", type: "button", text: "Voltar ao app", onclick: function () { raiz.classList.add("novo"); A.go("Queue"); ir("inicio"); } }));
  raiz.classList.add("novo");

  function tam(t) { app.className = "p-" + t; }
  function largo() { return window.matchMedia("(min-width:900px),(min-width:640px) and (orientation:landscape)").matches; }
  function selo() { var n = grupos(ddia()).filter(function (g) { return !g.ok; }).length; sl.hidden = !n; sl.textContent = n; }
  var tT = 0, tE = null;
  function aviso(t, desf) {
    if (tE) tE.remove(); clearTimeout(tT);
    tE = h("div", { "class": "n-ts", role: "status" }, [h("span", { text: t }), desf ? h("button", { type: "button", text: "Desfazer", onclick: function () { tE.remove(); desf(); } }) : null]);
    app.appendChild(tE); tT = setTimeout(function () { if (tE) tE.remove(); }, desf ? 7000 : 3500);
  }

  /* ---------- mapa ---------- */
  var V = {};
  function mapa() {
    var s = A.S(), es = estantes(), cw = sc.clientWidth || 360, ch = sc.clientHeight || 400;
    var xs = s.outline.map(function (p) { return p[0]; }), ys = s.outline.map(function (p) { return p[1]; });
    es.forEach(function (o) { xs.push(o.x, o.x + o.w); ys.push(o.y, o.y + o.h); }); ys.push(A.GATE.y + 0.5);
    var x0 = Math.min.apply(null, xs) - 0.5, x1 = Math.max.apply(null, xs) + 0.5, y0 = Math.min.apply(null, ys) - 0.5, y1 = Math.max.apply(null, ys) + 0.6;
    var dt = largo(), L = y1 - y0, W = x1 - x0;               /* deitado: entrada à esquerda */
    if (S.tudo === null) S.tudo = false;
    var fit = dt ? Math.min(cw / L, ch / W) : Math.min(cw / W, ch / L);
    var perto = dt ? Math.min(ch / W, Math.max(fit * 1.7, 46)) : Math.min(cw / W, 70);
    var k = S.tudo ? fit : Math.max(fit, perto);
    V = { dt: dt, k: k, P: dt ? function (x, y) { return [y1 - y, x - x0]; } : function (x, y) { return [x - x0, y - y0]; } };
    function R(o) { var a = V.P(o.x, o.y), b = V.P(o.x + o.w, o.y + o.h); return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.max(0.1, Math.abs(a[0] - b[0])), h: Math.max(0.1, Math.abs(a[1] - b[1])) }; }
    V.R = R;
    var vw = dt ? L : W, vh = dt ? W : L;
    var g = sv("svg", { viewBox: "0 0 " + vw + " " + vh, width: Math.floor(vw * k), height: Math.floor(vh * k), role: "group", "aria-label": "Mapa do depósito" });
    sv("path", { d: "M" + s.outline.map(function (p) { return V.P(p[0], p[1]).join(" "); }).join("L") + "Z", "class": "m-ch" }, g);
    s.objs.forEach(function (o) {
      if (o.t === "estante" || o.t === "rotulo" || o.t === "foto" || o.x < -2) return;
      var r = R(o), sala = o.t === "area" || o.t === "sala";
      if (o.n === "Entrada") return;
      sv("rect", { x: r.x, y: r.y, width: r.w, height: r.h, rx: 0.08, "class": sala ? "m-rm" : "m-ob" }, g);
      if (sala && r.w > 1.5) { var t = sv("text", { x: r.x + r.w / 2, y: r.y + r.h / 2 + 0.1, "class": "m-tx" }, g); t.textContent = o.n; if (r.w < o.n.length * 0.2) t.setAttribute("transform", "rotate(-90 " + (r.x + r.w / 2) + " " + (r.y + r.h / 2) + ")"); }
    });
    var rota = {};
    if (S.v === "separar" || S.v === "guia") grupos(lista()).forEach(function (x) { if (x.o && !x.ok) rota[x.o.id] = 1; });
    es.forEach(function (o) {
      var r = R(o), c = A.short(o), cheio = (o.prod || []).some(function (a) { return a && a.length; }), on = S.on === o.id;
      var e = sv("g", { "class": "m-es" + (cheio ? "" : " vz") + (rota[o.id] ? " rt" : "") + (on ? " on" : ""), role: "button", "aria-label": o.n }, g);
      sv("rect", { x: r.x + 0.02, y: r.y + 0.02, width: r.w - 0.04, height: r.h - 0.04, rx: 0.1 }, e);
      var fs = Math.min(0.46, r.h * 0.8, r.w / (c.length * 0.8)), t = sv("text", { x: r.x + r.w / 2, y: r.y + r.h / 2 + fs * 0.36, "font-size": fs }, e);
      t.textContent = c;
    });
    if (S.path) {
      sv("polyline", { points: S.path.map(function (p) { return V.P(p[0], p[1]).join(","); }).join(" "), "class": "m-pt" }, g);
      V.me = sv("circle", { r: 0.3, "class": "m-me" }, g); anda();
    }
    var e0 = V.P(A.GATE.x, A.GATE.y), ex = dt ? e0[0] + 0.15 : e0[0], ey = dt ? e0[1] : e0[1] + 0.1;
    sv("rect", { x: ex - 0.95, y: ey - 0.27, width: 1.9, height: 0.54, rx: 0.27, "class": "m-ent", transform: dt ? "rotate(-90 " + ex + " " + ey + ")" : "" }, g);
    var et = sv("text", { x: ex, y: ey + 0.12, "class": "m-tx", style: "fill:#fff", transform: dt ? "rotate(-90 " + ex + " " + ey + ")" : "" }, g); et.textContent = "Entrada";
    /* toque: pega a estante mais perto do dedo, mesmo errando por pouco */
    g.onclick = function (ev) {
      var b = g.getBoundingClientRect(), px = (ev.clientX - b.left) / k, py = (ev.clientY - b.top) / k, me = null, md = Math.max(0.5, 24 / k);
      es.forEach(function (o) { var r = R(o), d = Math.hypot(Math.max(r.x - px, 0, px - r.x - r.w), Math.max(r.y - py, 0, py - r.y - r.h)); if (d < md) { md = d; me = o; } });
      if (me) tocou(me);
    };
    sc.replaceChildren(g); bTudo.textContent = S.tudo ? "Aproximar" : "Ver tudo"; bTudo.hidden = Math.abs(fit - perto) < 2;
  }
  function rolaPara(x, y) { var p = V.P(x, y), g = sc.firstChild; if (!g) return; sc.scrollTo({ left: p[0] * V.k - sc.clientWidth / 2, top: p[1] * V.k - sc.clientHeight / 2 + (largo() ? 0 : 10), behavior: "auto" }); }
  function foca() {
    var o = S.on && estantes().filter(function (e) { return e.id === S.on; })[0];
    if (S.path && S.path.length) { var f = S.path[S.path.length - 1], i = S.path[0]; if (Math.hypot(f[0] - i[0], f[1] - i[1]) * V.k < Math.max(sc.clientWidth, sc.clientHeight) * 0.8) rolaPara((f[0] + i[0]) / 2, (f[1] + i[1]) / 2); else rolaPara(f[0], f[1]); }
    else if (o) rolaPara(o.x + o.w / 2, o.y + o.h / 2); else rolaPara(A.GATE.x, A.GATE.y);
  }
  var rf = 0;
  function anda() {
    cancelAnimationFrame(rf);
    var p = S.path, L = [0], i; for (i = 1; i < p.length; i++) L[i] = L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    var T = L[L.length - 1], dur = Math.max(1600, T * 260), t0 = performance.now(), calmo = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    (function q(n) {
      if (!S.path || S.path !== p || !V.me) return;
      var d = calmo ? 0 : ((n - t0) % (dur + 900)) / dur * T; d = Math.max(0, Math.min(T, d));
      for (i = 1; i < p.length - 1 && L[i] < d; i++);
      var f = L[i] > L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0, a = p[i - 1], b = p[i] || a, c = V.P(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
      V.me.setAttribute("cx", c[0]); V.me.setAttribute("cy", c[1]); if (!calmo) rf = requestAnimationFrame(q);
    })(t0);
  }
  function tocou(o) { if (S.put && S.v === "guardar") { S.put.o = o; S.put.l = null; ir("guardar", null, true); } else ir("estante", { o: o }); }

  /* ---------- telas ---------- */
  var TELAS = {}, atual = null;
  function para() { if (cam) { cam.stop(); cam = null; } }
  function ir(v, d, troca) {
    para(); if (tE) { tE.remove(); tE = null; } if (!troca && atual && v !== "inicio") S.hist.push(atual); if (v === "inicio") { S.hist = []; S.put = null; }
    atual = { v: v, d: d || {} }; S.v = v; S.on = null; S.path = null; pe.replaceChildren(); corpo.replaceChildren(); corpo.scrollTop = 0;
    var r = TELAS[v](atual.d) || {};
    titulo.replaceChildren(document.createTextNode(r.t || "")); if (r.s) titulo.appendChild(h("small", { text: r.s }));
    bVolta.hidden = v === "inicio"; tam(r.tam || "half");
    var g = { inicio: "inicio", separar: "separar", guia: "separar", bipar: "bipar", mais: "mais", importar: "mais" }[v] || "inicio";
    Object.keys(abas).forEach(function (k) { abas[k].setAttribute("aria-current", k === g ? "true" : "false"); });
    selo(); mapa(); foca();
  }
  function volta() { var a = S.hist.pop(); if (!a) { ir("inicio"); return; } ir(a.v, a.d, true); }
  function bt(t, fn, c) { return h("button", { "class": "n-b" + (c ? " " + c : ""), type: "button", text: t, onclick: fn }); }
  function acao(icone, t, s, fn, pri) { return h("button", { "class": "n-go" + (pri ? " pri" : ""), type: "button", onclick: fn }, [h("i", null, [ic(icone)]), h("span", null, [h("b", { text: t }), s ? h("small", { text: s }) : null]), ic("seta", 20)]); }
  function linha(o, l, nome, sub, fn) { return h("button", { "class": "n-it", type: "button", onclick: fn }, [h("span", { "class": "n-pl" + (o ? "" : " no"), text: o ? ender(o, l) : "Sem lugar" }), h("span", { "class": "t" }, [nome, sub ? h("small", { text: sub }) : null])]); }
  function junta(a) { return a.filter(Boolean).join(" · "); }

  TELAS.inicio = function () {
    var g = grupos(ddia()), f = g.filter(function (x) { return !x.ok; }), am = damanha();
    if (f.length) corpo.appendChild(acao("lista", "Separar pedidos", "Faltam " + pl(f.length, "produto", "produtos") + " de " + g.length, function () { S.dia = "h"; ir("separar"); }, true));
    else if (am.length) corpo.appendChild(acao("lista", "Separar os de amanhã", pl(am.length, "pedido", "pedidos"), function () { S.dia = "m"; ir("separar"); }, true));
    else corpo.appendChild(acao("entra", "Trazer os pedidos de hoje", "Cole a lista ou abra o arquivo", function () { ir("importar"); }, true));
    corpo.appendChild(acao("bipar", "Bipar um produto", "Mostra o que é e onde fica", function () { ir("bipar"); }));
    corpo.appendChild(acao("caixa", "Guardar produto", "Diga a estante, o nível e as caixas", function () { S.put = {}; ir("guardar"); }));
    corpo.appendChild(h("p", { "class": "n-mt", text: "Ou toque numa estante no mapa para ver o que tem nela." }));
    return { t: "O que você vai fazer?" };
  };

  TELAS.busca = function (d) {
    var q = d.q, m = A.find(q), ls = h("div", { "class": "n-ls" }), vistos = {};
    m.slice(0, 40).forEach(function (x) { vistos[x.o.id + ":" + x.l + ":" + x.t] = 1; ls.appendChild(linhaItem(x)); });
    corpo.appendChild(ls);
    A.catLoad(function () {
      if (atual.d !== d) return;
      A.catFind(q, 12).forEach(function (p) {
        var w = lugares(p);
        if (!w.length) ls.appendChild(linha(null, 0, p.d, junta([p.c, omie(p.c)]), function () { ir("produto", { p: p }); }));
        else w.forEach(function (x) { var k = x.o.id + ":" + x.l + ":" + x.t; if (!vistos[k]) { vistos[k] = 1; ls.insertBefore(linhaItem(x), ls.querySelector(".no") ? ls.querySelector(".no").parentNode : null); } });
      });
      if (!ls.firstChild) { corpo.appendChild(h("p", { "class": "n-mt", text: "Nada parecido com “" + q + "”. Tente só uma parte do nome ou o código." })); corpo.appendChild(bt("Bipar o produto", function () { ir("bipar"); })); }
    });
    return { t: "Resultado da busca", tam: "full" };
  };
  function linhaItem(x) { var p = VM.pp(x.t); return linha(x.o, x.l, p.nome, junta([p.cod, VM.ql(p), omie(p.cod)]), function () { ir("produto", { p: { d: p.nome, c: p.cod }, x: x }); }); }

  TELAS.produto = function (d) {
    var p = d.p, w = d.x ? [d.x] : lugares(p), x = w[0];
    if (!x) {
      corpo.appendChild(h("p", { "class": "n-al", text: "Ainda não tem lugar no mapa. Se achou o produto, guarde aqui e da próxima vez o app mostra onde está." }));
      corpo.appendChild(h("p", { "class": "n-mt", text: junta([p.c ? "Código " + p.c : "", omie(p.c)]) }));
      pe.appendChild(bt("Definir o lugar", function () { S.put = { p: p }; ir("guardar"); }, "pri"));
      return { t: p.d };
    }
    S.on = x.o.id; var i = VM.pp(x.t);
    corpo.appendChild(h("div", { "class": "n-pl xl", text: ender(x.o, x.l) }));
    corpo.appendChild(h("p", { text: nomeN(x.o, x.l) }));
    var inf = junta([i.cod ? "Código " + i.cod : "", VM.ql(i), omie(i.cod)]); if (inf) corpo.appendChild(h("p", { "class": "n-mt", text: inf }));
    if (w.length > 1) { corpo.appendChild(h("p", { "class": "n-h", text: "Também está em" })); var ls = h("div", { "class": "n-ls" }); w.slice(1).forEach(function (y) { ls.appendChild(linhaItem(y)); }); corpo.appendChild(ls); }
    pe.appendChild(bt("Ver estante", function () { ir("estante", { o: x.o, l: x.l }); }));
    pe.appendChild(bt("Me levar até lá", function () { ir("guia", { o: x.o, l: x.l, nome: i.nome }); }, "pri"));
    return { t: i.nome };
  };

  TELAS.estante = function (d) {
    var o = d.o, n = Math.max(1, o.lv || 1), rk = h("div", { "class": "n-rk" }), tot = 0; S.on = o.id;
    for (var l = n; l >= 1; l--) (function (l) {
      var a = (o.prod && o.prod[l - 1]) || [], c = h("div"); tot += a.length;
      a.forEach(function (t) { var p = VM.pp(t); c.appendChild(h("button", { "class": "n-it", type: "button", onclick: function () { ir("editar", { o: o, l: l, t: t }); } }, [h("span", { "class": "t" }, [p.nome, h("small", { text: junta([p.cod, VM.ql(p), omie(p.cod)]) || "Sem quantidade" })]), ic("lapis", 18)])); });
      if (!a.length) c.appendChild(h("div", { "class": "vz", text: "Vazio" }));
      rk.appendChild(h("div", { "class": "n-lv" + (d.l === l ? " on" : "") }, [h("b", { text: A.nv(o, l) }), c]));
    })(l);
    corpo.appendChild(rk);
    pe.appendChild(bt("Me levar", function () { ir("guia", { o: o, l: d.l || null, nome: "" }); }));
    pe.appendChild(bt("Guardar aqui", function () { S.put = { o: o, l: d.l || null }; ir("guardar"); }, "pri"));
    return { t: "Estante " + A.short(o), s: tot ? pl(tot, "produto", "produtos") + " em " + pl(n, "nível", "níveis") : "Nada mapeado ainda", tam: "half" };
  };

  function passador(t, v, muda) {
    var i = h("input", { type: "text", inputmode: "numeric", "aria-label": t }); i.value = v == null ? "" : v;
    function p(x) { x = x === "" || isNaN(x) ? null : Math.max(0, x); i.value = x == null ? "" : x; muda(x); }
    i.oninput = function () { var x = i.value.replace(/\D/g, ""); muda(x === "" ? null : +x); };
    return h("div", { "class": "n-st" }, [h("span", { text: t }), h("span", null, [h("button", { type: "button", "aria-label": "Menos " + t, text: "−", onclick: function () { p((parseInt(i.value, 10) || 0) - 1); } }), i, h("button", { type: "button", "aria-label": "Mais " + t, text: "+", onclick: function () { p((parseInt(i.value, 10) || 0) + 1); } })])]);
  }
  function qtds(q) { return [passador("Caixas", q.cx, function (v) { q.cx = v; }), passador("Unidades por caixa", q.upc, function (v) { q.upc = v; }), passador("Unidades soltas", q.sol, function (v) { q.sol = v; })]; }
  function poe(o, l, t, em) { if (!o.prod) o.prod = []; while (o.prod.length < l) o.prod.push([]); var a = o.prod[l - 1] || (o.prod[l - 1] = []); if (em == null) a.push(t); else a.splice(em, 0, t); }
  function tira(o, l, t) { var a = o.prod[l - 1], i = a.indexOf(t); if (i >= 0) a.splice(i, 1); return i; }

  TELAS.editar = function (d) {
    var p = VM.pp(d.t); S.on = d.o.id;
    qtds(p).forEach(function (e) { corpo.appendChild(e); });
    if (omie(p.cod)) corpo.appendChild(h("p", { "class": "n-mt", text: "No " + omie(p.cod) + " unidades" }));
    corpo.appendChild(bt("Mudar de lugar", function () { S.put = { p: { d: p.nome, c: p.cod }, cx: p.cx, upc: p.upc, sol: p.sol, de: d }; ir("guardar"); }));
    corpo.appendChild(bt("Tirar desta estante", function () { var i = tira(d.o, d.l, d.t); VM.save(); volta(); aviso("Tirado da " + ender(d.o, d.l) + ".", function () { poe(d.o, d.l, d.t, i); VM.save(); ir("estante", { o: d.o, l: d.l }, true); }); }, "red"));
    pe.appendChild(bt("Salvar", function () { var i = tira(d.o, d.l, d.t); poe(d.o, d.l, VM.fp({ nome: p.nome, cod: p.cod, cx: p.cx, upc: p.upc, sol: p.sol }), i); VM.save(); volta(); aviso("Quantidade salva."); }, "pri"));
    return { t: p.nome, s: junta([ender(d.o, d.l), p.cod]) };
  };

  /* guardar: produto, estante, nível e caixas, na ordem que vier */
  TELAS.guardar = function () {
    var u = S.put || (S.put = {});
    if (!u.p) {
      acharOuBipar(function (p) { u.p = p; ir("guardar", null, true); });
      return { t: "Qual produto?", s: u.o ? "Vai para a estante " + A.short(u.o) : "Bipe ou digite o nome", tam: "full" };
    }
    if (!u.o) {
      corpo.appendChild(h("p", { text: "Toque na estante no mapa, ou escolha aqui:" }));
      var sel = h("select", { "class": "n-tx", "aria-label": "Estante" }, [h("option", { value: "", text: "Escolher estante" })]);
      estantes().sort(function (a, b) { return A.short(a).localeCompare(A.short(b), "pt-BR", { numeric: true }); }).forEach(function (o) { sel.appendChild(h("option", { value: o.id, text: "Estante " + A.short(o) })); });
      sel.onchange = function () { var o = estantes().filter(function (e) { return String(e.id) === sel.value; })[0]; if (o) { u.o = o; ir("guardar", null, true); } };
      corpo.appendChild(sel);
      corpo.appendChild(bt("Bipar a etiqueta da estante", function () { corpo.replaceChildren(); tam("full"); camera(function (c) { var x = A.locFrom(c); if (x) { u.o = x.o; u.l = x.l; ir("guardar", null, true); } else aviso("Essa etiqueta não é de estante."); }); }));
      return { t: "Em qual estante?", s: u.p.d };
    }
    S.on = u.o.id;
    if (!u.l) {
      var rk = h("div", { "class": "n-rk" }), n = Math.max(1, u.o.lv || 1);
      for (var l = n; l >= 1; l--) (function (l) { var a = (u.o.prod && u.o.prod[l - 1]) || []; rk.appendChild(h("button", { "class": "n-lv", type: "button", "aria-label": "Nível " + A.nv(u.o, l), onclick: function () { u.l = l; ir("guardar", null, true); } }, [h("b", { text: A.nv(u.o, l) }), h("div", { "class": "vz" }, [h("span", { text: a.length ? a.map(function (t) { return VM.pp(t).nome; }).join(", ") : "Vazio" })])])); })(l);
      corpo.appendChild(rk); pe.appendChild(bt("Trocar estante", function () { u.o = null; ir("guardar", null, true); }));
      return { t: "Em qual altura?", s: "Estante " + A.short(u.o) + ", vista de frente" };
    }
    corpo.appendChild(h("div", { "class": "n-pl xl", text: ender(u.o, u.l) }));
    qtds(u).forEach(function (e) { corpo.appendChild(e); });
    pe.appendChild(bt("Trocar altura", function () { u.l = null; ir("guardar", null, true); }));
    pe.appendChild(bt("Guardar", function () {
      var ant = JSON.stringify(u.o.prod || []), de = u.de, antD = de ? JSON.stringify(de.o.prod) : null;
      if (de) tira(de.o, de.l, de.t);
      var a = (u.o.prod && u.o.prod[u.l - 1]) || [], igual = a.filter(function (t) { var q = VM.pp(t); return u.p.c ? A.an(q.cod) === A.an(u.p.c) : q.nome === u.p.d; })[0], q = { nome: u.p.d, cod: u.p.c || "", cx: u.cx, upc: u.upc, sol: u.sol };
      if (igual) { var v = VM.pp(igual); q.cx = v.cx == null && u.cx == null ? null : (v.cx || 0) + (u.cx || 0); q.sol = (v.sol || 0) + (u.sol || 0) || null; if (q.upc == null) q.upc = v.upc; tira(u.o, u.l, igual); }
      poe(u.o, u.l, VM.fp(q)); VM.save(); A.beep();
      var o = u.o, l = u.l; S.put = null; S.hist = []; ir("estante", { o: o, l: l }, true);
      aviso((igual ? "Somado em " : "Guardado em ") + ender(o, l) + ".", function () { if (de) de.o.prod = JSON.parse(antD); if (!de || de.o !== o) o.prod = JSON.parse(ant); VM.save(); ir("estante", { o: o, l: l }, true); });
    }, "pri"));
    return { t: "Quantas caixas?", s: u.p.d };
  };

  /* câmera e busca manual juntas */
  function camera(fn) {
    var c = h("div", { "class": "svcam" }); corpo.insertBefore(h("div", { "class": "n-cam" }, [c]), corpo.firstChild); cam = A.camStart(c, function (x) { A.beep(); fn(x); });
  }
  function acharOuBipar(pega) {
    var out = h("div", { "class": "n-ls" }), i = h("input", { "class": "n-tx", type: "search", placeholder: "Ou digite o nome ou o código", "aria-label": "Nome ou código do produto", autocomplete: "off" }), t = 0;
    function mostra(l) { out.replaceChildren(); l.forEach(function (p) { var w = lugares(p)[0]; out.appendChild(linha(w && w.o, w && w.l, p.d, p.c, function () { pega(p); })); }); }
    function codigo(c) {
      A.catLoad(function () {
        var x = A.locFrom(c); if (x) { ir("estante", { o: x.o, l: x.l }); return; }
        var r = doCodigo(c); if (r.p) { pega(r.p); return; }
        out.replaceChildren(h("p", { "class": "n-al", text: "O código " + c + " não está no cadastro. Digite o nome do produto acima e toque nele: o app aprende esse código." }));
        i.dataset.novo = c;
      });
    }
    var ped = pega; pega = function (p) { if (i.dataset.novo) { var a = alias(); a[A.an(i.dataset.novo)] = p.c || p.d; try { localStorage.setItem(ALI, JSON.stringify(a)); } catch (e) {} } ped(p); };
    i.oninput = function () { clearTimeout(t); t = setTimeout(function () { var q = i.value.trim(); if (q.length < 2) { out.replaceChildren(); return; } A.catLoad(function () { mostra(A.catFind(q, 8)); }); }, 120); };
    i.onkeydown = function (e) { if (e.key === "Enter" && /^(\d{6,}|VM\/.+)$/i.test(i.value.trim())) { var c = i.value.trim(); i.value = ""; codigo(c); } };
    corpo.appendChild(i); corpo.appendChild(out);
    if (A.photoBox) corpo.appendChild(h("div", { "class": "n-foto" }, [A.photoBox(function (p) { pega(p); })]));
    camera(codigo);
  }
  TELAS.bipar = function () { acharOuBipar(function (p) { ir("produto", { p: p }); }); return { t: "Aponte para o código", tam: "full" }; };

  TELAS.separar = function () {
    var am = damanha(), seg = h("div", { "class": "n-sg", role: "group", "aria-label": "Qual dia" });
    if (S.dia === "m" && !am.length) S.dia = "h";
    var L = lista(), g = grupos(L), ok = g.filter(function (x) { return x.ok; }).length;
    if (am.length) { [["h", "Hoje"], ["m", "Amanhã (" + am.length + ")"]].forEach(function (x) { seg.appendChild(h("button", { type: "button", "aria-pressed": S.dia === x[0] ? "true" : "false", text: x[1], onclick: function () { S.dia = x[0]; ir("separar", null, true); } })); }); corpo.appendChild(seg); }
    if (!g.length) {
      corpo.appendChild(h("p", { "class": "n-mt", text: "Nenhum pedido para separar. Traga a lista do Mercado Livre." }));
      pe.appendChild(bt("Trazer pedidos", function () { ir("importar"); }, "pri")); return { t: "Separar pedidos" };
    }
    var bar = h("i"); bar.style.width = ok / g.length * 100 + "%"; corpo.appendChild(h("div", { "class": "n-pr" }, [bar]));
    var sg = h("div", { "class": "n-sg", role: "group", "aria-label": "Ver a lista" });
    [["lugar", "Por estante"], ["pedido", "Por pedido"]].forEach(function (x) { sg.appendChild(h("button", { type: "button", "aria-pressed": S.modo === x[0] ? "true" : "false", text: x[1], onclick: function () { S.modo = x[0]; ir("separar", null, true); } })); });
    corpo.appendChild(sg);
    var ls = h("div", { "class": "n-ls" }), top = function () { var y = corpo.scrollTop; ir("separar", null, true); corpo.scrollTop = y; };
    function item(o, l, nome, sub, qtd, feito, muda, abre) {
      return h("div", { "class": "n-it" + (feito ? " ok" : "") }, [h("button", { "class": "n-pl" + (o ? "" : " no"), type: "button", style: "border:0", "aria-label": o ? "Ver " + ender(o, l) + " no mapa" : "Definir lugar", text: o ? ender(o, l) : "Sem lugar", onclick: abre }), h("span", { "class": "t" }, [nome, sub ? h("small", { text: sub }) : null]), h("span", { "class": "n-qt", text: qtd }), h("button", { "class": "n-ck", type: "button", role: "checkbox", "aria-checked": feito ? "true" : "false", "aria-label": "Peguei " + nome, onclick: muda }, [ic("ok", 28)])]);
    }
    if (S.modo === "lugar") g.forEach(function (x) {
      ls.appendChild(item(x.o, x.l, x.nome, x.refs.length > 1 ? pl(x.refs.length, "pedido", "pedidos") : "", x.qtd, x.ok, function () { marca(x, !x.ok); top(); }, function () { if (x.o) ir("guia", { g: x, o: x.o, l: x.l, nome: x.nome, qtd: x.qtd }); else { S.put = { p: { d: x.nome, c: x.cod } }; ir("guardar"); } }));
    });
    else L.forEach(function (o) {
      ls.appendChild(h("p", { "class": "n-h", text: junta([o.comprador || "Venda " + o.venda, o.comprador ? "venda " + o.venda : "", A.isNF(o) ? "falta NF-e" : ""]) }));
      o.itens.forEach(function (i) { var m = A.matchItem(i); ls.appendChild(item(m && m.o, m && m.l, i.nome, "", i.qtd, i.ok, function () { i.ok = !i.ok; i.falta = 0; A.qsave(); top(); }, function () { if (m) ir("produto", { p: { d: i.nome, c: i.cod }, x: m }); else { S.put = { p: { d: i.nome, c: i.cod || i.sku || "" } }; ir("guardar"); } })); });
    });
    corpo.appendChild(ls);
    var prox = g.filter(function (x) { return !x.ok && x.o; })[0];
    pe.appendChild(bt("Imprimir", function () { A.printDay(L, S.dia === "m" ? "enviar amanhã" : "enviar hoje"); }));
    if (prox) pe.appendChild(bt(ok ? "Continuar" : "Começar", function () { proximo(); }, "pri"));
    return { t: ok === g.length ? "Tudo separado" : "Faltam " + (g.length - ok) + " de " + g.length, s: pl(L.length, "pedido", "pedidos"), tam: "full" };
  };
  function proximo() { var x = grupos(lista()).filter(function (y) { return !y.ok && y.o && !y.refs.every(function (r) { return S.pulo && S.pulo[r.o.id + r.it.nome]; }); })[0]; if (x) ir("guia", { g: x, o: x.o, l: x.l, nome: x.nome, qtd: x.qtd }, true); else { S.pulo = null; S.hist = []; S.pos = null; ir("separar", null, true); } }

  /* caminho inteiro no mapa e um botão só */
  TELAS.guia = function (d) {
    var de = S.pos || [A.GATE.x, A.GATE.y - 0.2], r = G._caminho(A.S(), de, d.o), p = r.p, tot = 0, ps = h("ol", { "class": "n-ps" }), ant = 0;
    S.path = p; S.on = d.o.id;
    for (var i = 1; i < p.length; i++) { var m = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), a = G._ang(p[i - 1], p[i]); tot += m; if (m > 0.6) { ps.appendChild(h("li", { text: S.pos && i === 1 ? "Siga uns " + Math.max(1, Math.round(m)) + " m." : G._frase(G._giro(ant, a), m) })); ant = a; } }
    corpo.appendChild(h("div", { style: "display:flex;align-items:center;gap:16px;flex-wrap:wrap" }, [h("div", { "class": "n-pl xl", text: ender(d.o, d.l) }), h("p", { "class": "n-mt", text: "uns " + Math.max(1, Math.round(tot)) + " m " + (S.pos ? "de onde você está" : "da entrada") })]));
    if (d.l) corpo.appendChild(h("p", { text: nomeN(d.o, d.l) }));
    if (!r.ok) corpo.appendChild(h("p", { "class": "n-al", text: "Não achei passagem livre no mapa. A linha mostra só a direção." })); else if (ps.children.length) corpo.appendChild(ps);
    function chegou() { S.pos = p[p.length - 1].slice(); }
    if (d.g) {
      pe.appendChild(bt("Não achei", function () { chegou(); S.pulo = S.pulo || {}; d.g.refs.forEach(function (y) { S.pulo[y.o.id + y.it.nome] = 1; }); proximo(); aviso("Pulei. Ele continua na lista."); }));
      pe.appendChild(bt("Peguei " + d.qtd, function () { chegou(); marca(d.g, true); A.beep(); var g = d.g; proximo(); aviso("Marcado.", function () { marca(g, false); ir("separar", null, true); }); }, "pri"));
      return { t: d.nome, s: "Pegar " + pl(d.qtd, "unidade", "unidades") };
    }
    pe.appendChild(bt("Cheguei", function () { S.pos = null; ir("estante", { o: d.o, l: d.l }, true); }, "pri"));
    return { t: d.nome || "Estante " + A.short(d.o) };
  };

  TELAS.importar = function () {
    var dia = "h", tx = h("textarea", { "class": "n-tx", "aria-label": "Lista de pedidos", placeholder: "Cole aqui as linhas da planilha, com o cabeçalho" }), f = h("input", { type: "file", accept: ".csv,.tsv,.txt,text/csv,text/plain", hidden: "" }), sg = h("div", { "class": "n-sg", role: "group", "aria-label": "Dia de envio" }), er = h("p", { "class": "n-al", role: "alert", hidden: "" });
    [["h", "Para hoje"], ["m", "Para amanhã"], ["", "Data da lista"]].forEach(function (x) { sg.appendChild(h("button", { type: "button", "aria-pressed": dia === x[0] ? "true" : "false", text: x[1], onclick: function (e) { dia = x[0]; [].forEach.call(sg.children, function (b) { b.setAttribute("aria-pressed", b === e.currentTarget ? "true" : "false"); }); } })); });
    f.onchange = function () { var a = f.files[0]; if (!a) return; var r = new FileReader(); r.onload = function () { tx.value = r.result; aviso("Arquivo aberto. Toque em Trazer."); }; r.readAsText(a, "utf-8"); };
    corpo.appendChild(sg); corpo.appendChild(tx); corpo.appendChild(er); corpo.appendChild(f); corpo.appendChild(bt("Abrir arquivo CSV", function () { f.click(); }));
    pe.appendChild(bt("Trazer pedidos", function () {
      var $ = function (i) { return document.getElementById(i); }, n0 = A.orders().length; $("ped").value = tx.value; $("pDia").value = dia; $("pBuild").click();
      var m = $("pMsg").textContent; if (/^Não achei/.test(m) || (!A.orders().length && !n0)) { er.hidden = false; er.textContent = m || "Não achei itens nessa lista."; return; }
      S.dia = dia === "m" ? "m" : "h"; S.hist = []; ir("separar", null, true); aviso(m);
    }, "pri"));
    return { t: "Trazer pedidos", s: "Precisa de venda, código, produto e quantidade", tam: "full" };
  };

  TELAS.mais = function () {
    function g(t, l) { corpo.appendChild(h("p", { "class": "n-h", text: t })); l.forEach(function (e) { if (e) corpo.appendChild(e); }); }
    function cl(i) { var b = document.getElementById(i); if (b) b.click(); }
    var f = h("input", { type: "file", accept: ".csv,.tsv,.txt,.xlsx", hidden: "" });
    f.onchange = function () { var a = f.files[0]; if (!a) return; window.VEstoque.importFile(a, function (e, q) { if (e) aviso(typeof e === "string" ? e : e.message || "Não consegui ler esse arquivo."); else { ir("mais", null, true); aviso("Estoque de " + pl(q, "produto", "produtos") + " atualizado."); } }); };
    corpo.appendChild(f);
    g("Dados", [acao("entra", "Trazer pedidos", "", function () { ir("importar"); }), window.VEstoque ? acao("caixa", "Estoque do Omie", window.VEstoque.when() || "Abra a planilha exportada do Omie", function () { f.click(); }) : null, acao("disco", "Baixar backup", "Guarde uma cópia toda semana", function () { cl("bBak"); aviso("Backup baixado."); }), acao("disco", "Restaurar backup", "", function () { cl("bRst"); })]);
    g("Estantes", [acao("num", "Numerar estantes", "F na frente, T atrás, com prévia", function () { window.VNum.open(); }), acao("print", "Imprimir etiquetas", "", function () { A.printLabels(); })]);
    g("Aparelho", [document.getElementById("nAvisos") ? acao("sino", "Avisos", "", function () { cl("nAvisos"); }) : null, acao("sol", "Modo sol", raiz.classList.contains("sol") ? "Ligado" : "Mais contraste para usar na rua", function () { cl("solBtn"); ir("mais", null, true); }), acao("lapis", "Editor do mapa e 3D", "Mudar estantes de lugar", function () { raiz.classList.remove("novo"); A.go("Map"); })]);
    return { t: "Mais", tam: "full" };
  };

  /* ---------- eventos ---------- */
  var bT = 0;
  busca.oninput = function () { limpa.hidden = !busca.value; clearTimeout(bT); bT = setTimeout(function () { var q = busca.value.trim(); if (q.length < 2) { if (S.v === "busca") ir("inicio"); return; } ir("busca", { q: q }, S.v === "busca"); }, 140); };
  busca.onkeydown = function (e) { if (e.key === "Enter") { var q = busca.value.trim(); if (/^\d{8,14}$/.test(q)) A.catLoad(function () { var r = doCodigo(q); if (r.p) ir("produto", { p: r.p }); }); busca.blur(); } };
  var os = VM.save, mT = 0; VM.save = function () { var r = os.apply(this, arguments); clearTimeout(mT); mT = setTimeout(function () { if (raiz.classList.contains("novo")) mapa(); }, 60); return r; };
  var rT = 0, lw = 0; window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(function () { if (window.innerWidth !== lw || largo()) { lw = window.innerWidth; mapa(); foca(); } }, 120); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) para(); else if (S.v === "bipar" && raiz.classList.contains("novo")) ir("bipar", null, true); });
  A.catLoad(function () {});
  ir("inicio");
  window.VNovo = { ir: ir, S: S };
})();
