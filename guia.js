/* VIMAD: caminho guiado até a frente da estante.
   Desvia de paredes, mesas e estantes (A* numa grade). O aparelho não sabe onde a pessoa está:
   o ponto anda quando ela toca em Próximo. */
(function () {
  "use strict";
  var A = window.VApp;
  if (!A) return;
  var h = A.h, sv = A.sv, CEL = 0.2;

  var st = document.createElement("style");
  st.textContent =
    ".gui{position:fixed;inset:0;z-index:70;background:var(--paper);color:var(--ink);display:flex;flex-direction:column}" +
    ".gui header{display:flex;align-items:center;gap:8px;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top));border-bottom:2px solid var(--line)}" +
    ".gui header div{flex:1;min-width:0;font-weight:700;line-height:1.2}.gui header small{display:block;font-weight:400;font-size:13px;color:var(--soft)}" +
    ".gui header button{min-width:56px;min-height:56px;border:2px solid var(--ink);border-radius:10px;background:var(--surf);color:var(--ink);font:700 16px var(--f-body);cursor:pointer;padding:0 12px}" +
    ".gins{margin:0;padding:12px;background:var(--blue);color:var(--onblue);font:700 22px/1.25 var(--f-body)}" +
    ".gmap{flex:1;min-height:0;overflow:hidden}.gmap svg{width:100%;height:100%;display:block}" +
    ".gmap .gf{fill:var(--floor,#fff);stroke:var(--wall,#16181A);stroke-width:.08}.gmap .gw{stroke:var(--wall,#16181A);stroke-width:.12}" +
    ".gmap .go{fill:var(--steel,#888);opacity:.45}.gmap .gs{fill:var(--steel,#888)}.gmap .gd{fill:#F6C61B;stroke:#16181A;stroke-width:.06}" +
    ".gmap .gp{fill:none;stroke:var(--blue,#1E45C8);stroke-width:.14;stroke-dasharray:.3 .18;stroke-linecap:round;stroke-linejoin:round}" +
    ".gmap .gme{fill:var(--blue,#1E45C8);stroke:#fff;stroke-width:.07}" +
    ".gmap text{font:700 .34px var(--f-body);fill:var(--ink);text-anchor:middle}" +
    ".gft{display:flex;gap:8px;padding:8px 12px;padding-bottom:calc(8px + env(safe-area-inset-bottom));border-top:2px solid var(--line)}" +
    ".gft .btn{flex:1;min-height:64px;font-size:18px}.gft .btn.pri{flex:2}";
  document.head.appendChild(st);

  /* ---------- grade de obstáculos ---------- */
  var NAO_BLOQUEIA = { area: 1, sala: 1, rotulo: 1, porta: 1, foto: 1 };
  function dentro(x, y, poly) {
    var r = false, i, j;
    for (i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
    }
    return r;
  }
  function distSeg(px, py, w) {
    var dx = w[2] - w[0], dy = w[3] - w[1], l = dx * dx + dy * dy;
    var t = l ? Math.max(0, Math.min(1, ((px - w[0]) * dx + (py - w[1]) * dy) / l)) : 0;
    return Math.hypot(px - w[0] - t * dx, py - w[1] - t * dy);
  }
  function grade(s, folga) {
    var xs = s.outline.map(function (p) { return p[0]; }).concat([A.GATE.x]);
    var ys = s.outline.map(function (p) { return p[1]; }).concat([A.GATE.y]);
    var g = { x0: Math.min.apply(null, xs) - 0.4, y0: Math.min.apply(null, ys) - 0.4 };
    g.w = Math.ceil((Math.max.apply(null, xs) + 0.4 - g.x0) / CEL);
    g.h = Math.ceil((Math.max.apply(null, ys) + 0.4 - g.y0) / CEL);
    g.b = new Uint8Array(g.w * g.h);
    var objs = s.objs.filter(function (o) { return !NAO_BLOQUEIA[o.t]; });
    for (var j = 0; j < g.h; j++) for (var i = 0; i < g.w; i++) {
      var x = g.x0 + (i + 0.5) * CEL, y = g.y0 + (j + 0.5) * CEL, bl = !dentro(x, y, s.outline);
      for (var k = 0; !bl && k < s.walls.length; k++) if (distSeg(x, y, s.walls[k]) < folga) bl = true;
      for (var m = 0; !bl && m < objs.length; m++) {
        var o = objs[m];
        if (x > o.x - folga && x < o.x + o.w + folga && y > o.y - folga && y < o.y + o.h + folga) bl = true;
      }
      /* o portão é sempre passagem */
      if (bl && Math.hypot(x - A.GATE.x, y - A.GATE.y) < 0.7) bl = false;
      g.b[j * g.w + i] = bl ? 1 : 0;
    }
    return g;
  }
  function cel(g, p) {
    var i = Math.floor((p[0] - g.x0) / CEL), j = Math.floor((p[1] - g.y0) / CEL);
    return i < 0 || j < 0 || i >= g.w || j >= g.h ? -1 : j * g.w + i;
  }
  function centro(g, c) { return [g.x0 + (c % g.w + 0.5) * CEL, g.y0 + (Math.floor(c / g.w) + 0.5) * CEL]; }
  function perto(g, p) {
    for (var r = 0; r <= 6; r++) for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) {
      var c = cel(g, [p[0] + di * CEL, p[1] + dj * CEL]);
      if (c >= 0 && !g.b[c]) return c;
    }
    return -1;
  }
  function astar(g, ini, fim) {
    var n = g.w * g.h, custo = new Float32Array(n).fill(1e9), de = new Int32Array(n).fill(-1), feito = new Uint8Array(n);
    var fx = fim % g.w, fy = Math.floor(fim / g.w), fila = [];
    function put(c, p) { fila.push([p, c]); var i = fila.length - 1; while (i) { var q = (i - 1) >> 1; if (fila[q][0] <= p) break; fila[i] = fila[q]; i = q; } fila[i] = [p, c]; }
    function pop() {
      var top = fila[0], last = fila.pop();
      if (fila.length) { var i = 0; for (;;) { var k = 2 * i + 1; if (k >= fila.length) break; if (k + 1 < fila.length && fila[k + 1][0] < fila[k][0]) k++; if (fila[k][0] >= last[0]) break; fila[i] = fila[k]; i = k; } fila[i] = last; }
      return top[1];
    }
    custo[ini] = 0; put(ini, 0);
    while (fila.length) {
      var c = pop(); if (feito[c]) continue; feito[c] = 1;
      if (c === fim) { var r = []; while (c >= 0) { r.push(centro(g, c)); c = de[c]; } return r.reverse(); }
      var cx = c % g.w, cy = Math.floor(c / g.w);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue;
        var v = y * g.w + x; if (g.b[v] || feito[v]) continue;
        if (dx && dy && (g.b[cy * g.w + x] || g.b[y * g.w + cx])) continue;
        var nc = custo[c] + (dx && dy ? 1.414 : 1);
        if (nc < custo[v]) { custo[v] = nc; de[v] = c; put(v, nc + Math.hypot(x - fx, y - fy)); }
      }
    }
    return null;
  }
  function livre(g, a, b) {
    var d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / (CEL / 2));
    for (var i = 0; i <= n; i++) {
      var c = cel(g, [a[0] + (b[0] - a[0]) * i / (n || 1), a[1] + (b[1] - a[1]) * i / (n || 1)]);
      if (c < 0 || g.b[c]) return false;
    }
    return true;
  }
  function enxuga(g, p) {
    var r = [p[0]], i = 0;
    while (i < p.length - 1) { var j = p.length - 1; while (j > i + 1 && !livre(g, p[i], p[j])) j--; r.push(p[j]); i = j; }
    return r;
  }
  /* caminho de um ponto até a frente da estante */
  function caminho(s, de, o) {
    var folgas = [0.22, 0.08];
    var lados = [[o.x + o.w / 2, o.y + o.h + 0.45], [o.x + o.w / 2, o.y - 0.45], [o.x - 0.45, o.y + o.h / 2], [o.x + o.w + 0.45, o.y + o.h / 2]];
    for (var f = 0; f < folgas.length; f++) {
      var g = grade(s, folgas[f]), ini = perto(g, de), melhor = null, mc = 1e9;
      if (ini < 0) continue;
      lados.forEach(function (l, idx) {
        var c = cel(g, l); if (c < 0 || g.b[c]) return;
        var p = astar(g, ini, c); if (!p) return;
        var t = 0; for (var i = 1; i < p.length; i++) t += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        t += idx ? 1.5 : 0; /* prefere chegar pela frente */
        if (t < mc) { mc = t; melhor = p; }
      });
      if (melhor) return { p: enxuga(g, melhor), ok: true };
    }
    return { p: [de, lados[0]], ok: false };
  }
  function ang(a, b) { return Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI; } /* 0 = para o fundo */
  function giro(a, b) { return ((b - a + 540) % 360) - 180; }
  function frase(t, m) {
    var d = m < 1.5 ? "um passo ou dois" : "uns " + Math.round(m) + " m";
    var v = Math.abs(t) < 30 ? "Siga em frente " : Math.abs(t) > 150 ? "Dê meia volta e siga " : "Vire à " + (t > 0 ? "direita" : "esquerda") + " e siga ";
    return v + d + ".";
  }

  /* ---------- tela ---------- */
  var G = null;
  function fechar() { if (!G) return; cancelAnimationFrame(G.raf); G.el.remove(); document.documentElement.style.overflow = ""; G = null; }
  function parada() {
    var s = A.S(), t = G.t[G.i], r = caminho(s, G.pos, t.o);
    G.p = r.p; G.ok = r.ok; G.k = 0; G.head = 0; G.todo = false;
    desenha(s); passo(false);
  }
  function desenha(s) {
    var t = G.t[G.i];
    var svg = sv("svg", { role: "img", "aria-label": "Caminho até a estante" }), m = sv("g", {}, svg);
    sv("path", { d: "M" + s.outline.map(function (p) { return p[0] + " " + p[1]; }).join("L") + "Z", "class": "gf" }, m);
    s.walls.forEach(function (w) { sv("line", { x1: w[0], y1: w[1], x2: w[2], y2: w[3], "class": "gw" }, m); });
    G.rot = [];
    s.objs.forEach(function (o) {
      if (o.t === "area" || o.t === "sala" || o.t === "rotulo" || o.t === "foto" || o.x < -2) return;
      var alvo = o.id === t.o.id;
      sv("rect", { x: o.x, y: o.y, width: Math.max(o.w, 0.12), height: Math.max(o.h, 0.12), rx: 0.04, "class": alvo ? "gd" : o.t === "estante" ? "gs" : "go" }, m);
      if (o.t === "estante") { var x = sv("text", { x: o.x + o.w / 2, y: o.y + o.h / 2 + 0.12 }, m); x.textContent = A.short(o); G.rot.push(x); }
    });
    sv("polyline", { points: G.p.map(function (p) { return p.join(","); }).join(" "), "class": "gp" }, m);
    G.me = sv("path", { d: "M0 -.34 L.24 .24 L0 .12 L-.24 .24 Z", "class": "gme" }, m);
    G.svg = svg; G.m = m; G.map.replaceChildren(svg);
  }
  function camera(x, y, head) {
    G.me.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + head + ")");
    if (G.todo) {
      var b = G.m.getBBox(); G.svg.setAttribute("viewBox", (b.x - 0.3) + " " + (b.y - 0.3) + " " + (b.width + 0.6) + " " + (b.height + 0.6));
      G.m.removeAttribute("transform"); G.rot.forEach(function (r) { r.removeAttribute("transform"); }); return;
    }
    /* quem anda fica embaixo no meio; o mapa gira para o caminho apontar para cima */
    G.svg.setAttribute("viewBox", (x - 3.2) + " " + (y - 5) + " 6.4 7");
    G.m.setAttribute("transform", "rotate(" + (-head) + " " + x + " " + y + ")");
    G.rot.forEach(function (r) { r.setAttribute("transform", "rotate(" + head + " " + r.getAttribute("x") + " " + (r.getAttribute("y") - 0.12) + ")"); });
  }
  function anima(de, para, h0, h1) {
    cancelAnimationFrame(G.raf);
    var t0 = performance.now(), dh = giro(h0, h1);
    var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    function q(now) {
      if (!G) return;
      var k = calmo ? 1 : Math.min(1, (now - t0) / 600), e = k * (2 - k);
      camera(de[0] + (para[0] - de[0]) * e, de[1] + (para[1] - de[1]) * e, h0 + dh * e);
      if (k < 1) G.raf = requestAnimationFrame(q);
    }
    q(t0);
  }
  function passo(mover) {
    var p = G.p, k = G.k, t = G.t[G.i], fim = k >= p.length - 1, o = t.o;
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    var head = fim ? ang(p[k], [cx, cy]) : ang(p[k], p[k + 1]);
    var de = mover && G.ult ? G.ult : p[k];
    anima(de, p[k], G.head, head);
    G.head = head; G.ult = p[k];
    G.titulo.replaceChildren(document.createTextNode(t.nome || o.n));
    G.titulo.appendChild(h("small", { text: (G.t.length > 1 ? "Parada " + (G.i + 1) + " de " + G.t.length + " · " : "") + o.n + (t.l ? ", nível " + (A.nv ? A.nv(o, t.l) : t.l) : "") + (t.qtd ? " · pegar " + t.qtd : "") }));
    var tx;
    if (fim) tx = "Você está na frente da " + o.n + "." + (t.l ? " Procure no nível " + (A.nv ? A.nv(o, t.l) : t.l) + " (contando de baixo)." : "");
    else {
      var ant = k ? ang(p[k - 1], p[k]) : 0;
      tx = frase(giro(ant, head), Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1]));
      if (!G.ok) tx = "Não achei passagem livre no mapa. A linha é só a direção.";
    }
    G.ins.textContent = tx;
    var bs = [h("button", { "class": "btn", type: "button", text: "Voltar", onclick: function () { if (G.k > 0) { G.k--; passo(true); } } })];
    if (!fim) bs.push(h("button", { "class": "btn pri", type: "button", text: "Próximo", onclick: function () { G.k++; passo(true); } }));
    else {
      if (window.vmShelf) bs.push(h("button", { "class": "btn", type: "button", text: "Ver estante", onclick: function () { fechar(); window.vmShelf(o, t.l || null, false); } }));
      var ultima = G.i >= G.t.length - 1;
      bs.push(h("button", { "class": "btn pri", type: "button", text: t.done ? (ultima ? "Peguei, terminar" : "Peguei, próxima") : (ultima ? "Terminar" : "Próxima parada"), onclick: function () {
        if (t.done) t.done();
        if (ultima) { fechar(); if (t.done) A.go("Route"); return; }
        G.pos = G.p[G.p.length - 1]; G.i++; G.ult = null; parada();
      } }));
    }
    G.ft.replaceChildren.apply(G.ft, bs);
  }
  function abrir(alvos) {
    if (!alvos || !alvos.length) return;
    fechar();
    var el = h("div", { "class": "gui", role: "dialog", "aria-modal": "true", "aria-label": "Caminho até a estante" });
    G = { el: el, t: alvos, i: 0, pos: [A.GATE.x, A.GATE.y - 0.2], titulo: h("div"), ins: h("p", { "class": "gins", "aria-live": "assertive" }), map: h("div", { "class": "gmap" }), ft: h("div", { "class": "gft" }), raf: 0 };
    var vis = h("button", { type: "button", text: "Mapa todo", onclick: function () { G.todo = !G.todo; vis.textContent = G.todo ? "Seguir" : "Mapa todo"; camera(G.ult[0], G.ult[1], G.head); } });
    el.appendChild(h("header", null, [h("button", { type: "button", text: "Sair", onclick: fechar }), G.titulo, vis]));
    el.appendChild(G.ins); el.appendChild(G.map); el.appendChild(G.ft);
    document.body.appendChild(el); document.documentElement.style.overflow = "hidden";
    parada();
  }
  window.VGuia = { open: abrir, close: fechar, _caminho: caminho, _ang: ang, _giro: giro, _frase: frase };
})();
