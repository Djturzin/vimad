/* VIMAD: mapa em 3D, desenhado em canvas, sem biblioteca e sem internet.
   Um dedo arrasta, dois dedos aproximam e giram, toque escolhe a estante.
   API: window.V3 = { mostra(el, dados), foca(), gira(), tudo(), para() } */
(function () {
  "use strict";
  var EL = null, cv, ov, g, og, D = null, F = [], raf = 0, an = 0, ro = null;
  var C = { x: 0, y: 0, k: 40, a: null, e: 0.96 };           /* centro, px por metro, giro, inclinação */
  var calmo = function () { return window.matchMedia("(prefers-reduced-motion:reduce)").matches; };

  function tela() { return { w: EL.clientWidth, h: EL.clientHeight }; }
  function P(x, y, z) {
    var t = tela(), dx = x - C.x, dy = y - C.y, c = Math.cos(C.a), s = Math.sin(C.a);
    return [t.w / 2 + (dx * c - dy * s) * C.k, t.h / 2 + (dx * s + dy * c) * C.k * Math.sin(C.e) - (z || 0) * C.k * Math.cos(C.e)];
  }
  function chao(px, py) { /* quanto o arrasto anda no chão */
    var u = px / C.k, v = py / (C.k * Math.sin(C.e)), c = Math.cos(C.a), s = Math.sin(C.a);
    return [u * c + v * s, -u * s + v * c];
  }
  function poli(ctx, p, cor, risco, lw) {
    ctx.beginPath(); p.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
    if (cor) { ctx.fillStyle = cor; ctx.fill(); } if (risco) { ctx.strokeStyle = risco; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }

  /* ordem de trás para a frente, por planos que separam as caixas */
  function ordena(B) {
    var s = Math.sin(C.a), c = Math.cos(C.a), n = B.length, fr = [], i, j;
    B.forEach(function (b) {
      var m = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(function (p) { return p[0] * c - p[1] * s; });
      b.u0 = Math.min.apply(null, m); b.u1 = Math.max.apply(null, m); b.d = (b.x + b.w / 2) * s + (b.y + b.h / 2) * c;
    });
    function atras(a, b) {
      var v = 0, e = 0.02;
      if (a.x + a.w <= b.x + e) v += s; else if (b.x + b.w <= a.x + e) v -= s;
      if (a.y + a.h <= b.y + e) v += c; else if (b.y + b.h <= a.y + e) v -= c;
      return Math.abs(v) > 1e-6 ? v > 0 : a.d < b.d;
    }
    for (i = 0; i < n; i++) fr[i] = [];
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (B[i].u1 > B[j].u0 && B[j].u1 > B[i].u0) { if (atras(B[i], B[j])) fr[j].push(i); else fr[i].push(j); }
    var vis = [], out = [], ord = B.map(function (_, q) { return q; }).sort(function (a, b) { return B[a].d - B[b].d; });
    function vai(q) { if (vis[q]) return; vis[q] = 1; fr[q].forEach(vai); out.push(B[q]); }
    ord.forEach(vai); return out;
  }
  function caixa(o, z0, z1, cor, risco) {
    var s = Math.sin(C.a), c = Math.cos(C.a), x0 = o.x, x1 = o.x + o.w, y0 = o.y, y1 = o.y + o.h, fs = [];
    function lado(a, b, t) { var p = [P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)]; poli(g, p, cor[t], risco); fs.push(p); }
    if (s > 0.001) lado([x1, y0], [x1, y1], 1); else if (s < -0.001) lado([x0, y0], [x0, y1], 1);
    if (c > 0.001) lado([x0, y1], [x1, y1], 2); else if (c < -0.001) lado([x0, y0], [x1, y0], 2);
    var tp = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]; poli(g, tp, cor[0], risco); fs.push(tp);
    return fs;
  }
  var COR = {
    cheio: ["#e4f0e8", "#b4d2c0", "#cbe1d3"], vazio: ["#ffffff", "#eaefec", "#f5f8f6"], obs: ["#e6ebe8", "#d3dad6", "#dde3e0"],
    on: ["#0b6b38", "#034522", "#04592B"], rota: ["#fde48a", "#f0c02a", "#f9d450"], nivel: ["#ffd84a", "#dba900", "#F6C61B"]
  };
  function estante(o) {
    var n = Math.max(1, o.lv || 1), H = Math.max(0.6, o.alt || 2), on = D.on === o.id, rt = D.rota[o.id], l, fs = [], risco = D.sol ? "#000" : on ? "#ffffff66" : "#7f9c8b";
    for (l = 1; l <= n; l++) {
      var tem = o.prod && o.prod[l - 1] && o.prod[l - 1].length;
      var cor = on && D.nv === l ? COR.nivel : on ? COR.on : rt && rt[l] ? COR.nivel : rt ? COR.rota : tem ? COR.cheio : COR.vazio;
      fs = fs.concat(caixa(o, (l - 1) * H / n, l * H / n, cor, risco));
    }
    F.push({ o: o, f: fs });
    var t = D.nome(o), tp = P(o.x + o.w / 2, o.y + o.h / 2, H), fz = Math.max(on ? 14 : 10, Math.min(16, C.k * 0.3)), larg = Math.max(o.w, o.h) * C.k;
    g.font = "700 " + fz + "px Inter,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    if (on) {
      var tx = D.nv ? t + "-" + D.nvn(o, D.nv) : t, lg = g.measureText(tx).width + 16, y = tp[1] - 20;
      g.fillStyle = "#14201a"; g.beginPath(); if (g.roundRect) g.roundRect(tp[0] - lg / 2, y - 14, lg, 28, 8); else g.rect(tp[0] - lg / 2, y - 14, lg, 28); g.fill();
      g.fillStyle = "#fff"; g.fillText(tx, tp[0], y + 1);
    } else if (larg > g.measureText(t).width * 0.9) { g.fillStyle = "#14201a"; g.fillText(t, tp[0], tp[1]); }
  }

  function desenha() {
    raf = 0; if (!EL || !D) return;
    var t = tela(), r = Math.min(window.devicePixelRatio || 1, 2); if (!t.w || !t.h) return;
    [cv, ov].forEach(function (c) { if (c.width !== Math.round(t.w * r) || c.height !== Math.round(t.h * r)) { c.width = Math.round(t.w * r); c.height = Math.round(t.h * r); } });
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, t.w, t.h); g.lineJoin = "round"; F = [];
    poli(g, D.chao.map(function (p) { return P(p[0], p[1]); }), "#fff", D.sol ? "#000" : "#a9b6af", 1.5);
    D.salas.forEach(function (o) {
      poli(g, [P(o.x, o.y), P(o.x + o.w, o.y), P(o.x + o.w, o.y + o.h), P(o.x, o.y + o.h)], "#eef2ef");
      if (Math.min(o.w, o.h) * C.k > 30 && Math.max(o.w, o.h) > 1.5) { var c = P(o.x + o.w / 2, o.y + o.h / 2); g.font = "500 12px Inter,system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = "#55635b"; g.fillText(o.n, c[0], c[1]); }
    });
    var B = D.obs.map(function (o) { return { x: o.x, y: o.y, w: o.w, h: o.h, o: o }; }).concat(D.est.map(function (o) { return { x: o.x, y: o.y, w: o.w, h: o.h, o: o, e: 1 }; })), alvo = null;
    ordena(B).forEach(function (b) { if (!b.e) caixa(b.o, 0, Math.min(0.8, b.o.alt || 0.8), COR.obs, null); else if (b.o.id === D.on) alvo = b.o; else estante(b.o); });
    if (alvo) estante(alvo);                                  /* a escolhida nunca fica escondida */
    cima(performance.now());
  }
  /* camada de cima: caminho, ponto andando e entrada */
  function cima(n) {
    var r = Math.min(window.devicePixelRatio || 1, 2), t = tela(), p = D.path; og.setTransform(r, 0, 0, r, 0, 0); og.clearRect(0, 0, t.w, t.h);
    var e = P(D.gate.x, D.gate.y); og.font = "600 12px Inter,system-ui,sans-serif"; og.textAlign = "center"; og.textBaseline = "middle";
    og.fillStyle = "#14201a"; og.beginPath(); if (og.roundRect) og.roundRect(e[0] - 34, e[1] - 2, 68, 24, 12); else og.rect(e[0] - 34, e[1] - 2, 68, 24); og.fill(); og.fillStyle = "#fff"; og.fillText("Entrada", e[0], e[1] + 11);
    if (!p || p.length < 2) return;
    var q = p.map(function (a) { return P(a[0], a[1]); });
    og.beginPath(); q.forEach(function (a, i) { if (i) og.lineTo(a[0], a[1]); else og.moveTo(a[0], a[1]); });
    og.lineCap = "round"; og.lineJoin = "round"; og.strokeStyle = "#04592B"; og.lineWidth = 5; og.setLineDash([0.1, 11]); og.stroke(); og.setLineDash([]);
    var L = [0], i; for (i = 1; i < p.length; i++) L[i] = L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    var T = L[L.length - 1], dur = Math.max(1600, T * 260), d = calmo() ? 0 : Math.min(T, (n % (dur + 900)) / dur * T);
    for (i = 1; i < p.length - 1 && L[i] < d; i++);
    var f = L[i] > L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0, m = P(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f);
    og.beginPath(); og.arc(m[0], m[1], 9, 0, 7); og.fillStyle = "#04592B"; og.fill(); og.strokeStyle = "#fff"; og.lineWidth = 3; og.stroke();
  }
  var gir = 0;
  function laco() { cancelAnimationFrame(gir); if (!D || !D.path || calmo()) return; (function q(n) { if (!EL || !D || !D.path) return; if (!document.hidden && !raf) cima(n); gir = requestAnimationFrame(q); })(performance.now()); }
  function pede() { if (!raf) raf = requestAnimationFrame(desenha); }

  function vai(alvo, ja) {
    cancelAnimationFrame(an); var de = { x: C.x, y: C.y, k: C.k, a: C.a }, t0 = performance.now();
    if (ja || calmo()) { Object.keys(alvo).forEach(function (i) { C[i] = alvo[i]; }); pede(); return; }
    (function q(n) { var f = Math.max(0, Math.min(1, (n - t0) / 280)), s = 1 - Math.pow(1 - f, 3); Object.keys(alvo).forEach(function (i) { C[i] = de[i] + (alvo[i] - de[i]) * s; }); pede(); if (f < 1) an = requestAnimationFrame(q); })(t0);
  }
  function cabe(pts, k1) { /* centraliza um grupo de pontos [x,y,z] na tela */
    var t = tela(), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, g0 = { x: C.x, y: C.y, k: C.k }; C.x = C.y = 0; C.k = 1;
    pts.forEach(function (p) { var q = P(p[0], p[1], p[2]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
    /* sobra 64 em cima, por causa dos botões, e 24 embaixo */
    var k = Math.max(8, Math.min(k1, (t.w - 48) / Math.max(1, x1 - x0), (t.h - 112) / Math.max(1, y1 - y0)));
    var d = chao((x0 + x1) / 2 - t.w / 2, (y0 + y1) / 2 - t.h / 2 - 28 / k); C.x = g0.x; C.y = g0.y; C.k = g0.k;
    return { x: d[0], y: d[1], k: k };
  }
  function foca(ja) {
    if (!EL || !D || !EL.clientWidth) return;
    var pts = [], o = D.est.filter(function (e) { return e.id === D.on; })[0], H = o ? o.alt || 2 : 0;
    if (D.tudo) D.chao.forEach(function (p) { pts.push([p[0], p[1], 0]); });
    else if (D.path) D.path.forEach(function (p) { pts.push([p[0], p[1], 0]); });
    if (!D.tudo && o) [[o.x - 0.6, o.y - 0.6], [o.x + o.w + 0.6, o.y + o.h + 0.6]].forEach(function (p) { pts.push([p[0], p[1], 0], [p[0], p[1], H + 0.5]); });
    if (!pts.length) pts = [[D.gate.x - 4, D.gate.y - 7, 0], [D.gate.x + 3, D.gate.y + 0.8, 0]];
    vai(cabe(pts, D.tudo ? 60 : 84), ja);
  }

  function dentro(p, x, y) { var d = false, i, j; for (i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; }
  function toque(x, y) {
    var i, melhor = null, md = 24; for (i = F.length - 1; i >= 0; i--) if (F[i].f.some(function (p) { return dentro(p, x, y); })) { D.toque(F[i].o); return; }
    D.est.forEach(function (o) { var p = P(o.x + o.w / 2, o.y + o.h / 2, (o.alt || 2) / 2), d = Math.hypot(p[0] - x, p[1] - y); if (d < md) { md = d; melhor = o; } }); if (melhor) D.toque(melhor);
  }
  function gestos() {
    var pt = {}, ini = null, andou = false, dupla = false;
    function l() { return Object.keys(pt).map(function (i) { return pt[i]; }); }
    function par() { var a = l(); return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, r: Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x), x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; }
    function arrasta(dx, dy) { var d = chao(dx, dy); C.x -= d[0]; C.y -= d[1]; }
    cv.onpointerdown = function (e) { cancelAnimationFrame(an); try { cv.setPointerCapture(e.pointerId); } catch (x) {} var b = cv.getBoundingClientRect(), q = { x: e.clientX - b.left, y: e.clientY - b.top }; if (!l().length) { andou = dupla = false; ini = q; } pt[e.pointerId] = q; if (l().length > 1) dupla = true; };
    cv.onpointermove = function (e) {
      var a = pt[e.pointerId]; if (!a) return; var b = cv.getBoundingClientRect(), q = { x: e.clientX - b.left, y: e.clientY - b.top };
      if (l().length === 2) { var m = par(); pt[e.pointerId] = q; var n = par(), r = n.r - m.r; if (r > Math.PI) r -= 2 * Math.PI; if (r < -Math.PI) r += 2 * Math.PI; C.k = Math.max(8, Math.min(160, C.k * n.d / m.d)); C.a -= r; arrasta(n.x - m.x, n.y - m.y); pede(); return; }
      if (!andou && Math.hypot(q.x - ini.x, q.y - ini.y) < 8) return;
      andou = true; pt[e.pointerId] = q; arrasta(q.x - a.x, q.y - a.y); pede();
    };
    cv.onpointerup = function (e) { var a = pt[e.pointerId]; delete pt[e.pointerId]; if (a && !andou && !dupla) toque(a.x, a.y); };
    cv.onpointercancel = function (e) { delete pt[e.pointerId]; };
    cv.addEventListener("wheel", function (e) { e.preventDefault(); C.k = Math.max(8, Math.min(160, C.k * (e.deltaY > 0 ? 0.9 : 1.1))); pede(); }, { passive: false });
  }

  function mostra(el, d) {
    if (!cv) {
      cv = document.createElement("canvas"); ov = document.createElement("canvas"); g = cv.getContext("2d"); og = ov.getContext("2d");
      cv.setAttribute("role", "img"); ov.setAttribute("aria-hidden", "true");
      cv.style.cssText = ov.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none"; ov.style.pointerEvents = "none"; gestos();
    }
    if (EL !== el || !cv.parentNode) { EL = el; el.replaceChildren(cv, ov); }
    cv.setAttribute("aria-label", d.on ? "Mapa em 3D com a estante escolhida em destaque" : "Mapa do depósito em 3D");
    var pose = d.deitado ? Math.PI / 2 - 0.32 : -0.32; if (C.a === null || (D && D.deitado !== d.deitado)) C.a = pose;
    D = d; pede(); laco();
  }
  window.V3 = { mostra: mostra, foca: foca, gira: function () { vai({ a: C.a + Math.PI / 4 }); }, para: function () { cancelAnimationFrame(gir); cancelAnimationFrame(an); EL = null; D = null; }, _c: C };
})();
