/* VIMAD: numera as estantes (F frente, T trás; ímpar à esquerda, par à direita, C no meio).
   Mostra a prévia, deixa corrigir cada código e permite desfazer. */
(function () {
  "use strict";
  var A = window.VApp, VM = window.VM;
  if (!A || !VM) return;
  var h = A.h, sv = A.sv, K = "vimad-num-v1", KC = "vimad-num-corte";

  var st = document.createElement("style");
  st.textContent =
    ".num{position:fixed;inset:0;z-index:75;background:var(--paper);color:var(--ink);overflow:auto;padding:0 12px 24px}" +
    ".num .in{max-width:640px;margin:0 auto}.num h2{margin:14px 0 6px}" +
    ".num label.corte{display:block;font-weight:700;margin:10px 0}.num label.corte input{width:100%;min-height:48px}" +
    ".num svg{width:100%;max-height:55vh;display:block;background:var(--surf);border:2px solid var(--line);border-radius:10px}" +
    ".num .nml{display:flex;align-items:center;gap:10px;min-height:56px;border-bottom:1px solid var(--line)}.num .nml span{flex:1;min-width:0}" +
    ".num .nml input{width:100px;min-height:48px;font:700 20px var(--f-body);text-transform:uppercase;text-align:center;border:2px solid var(--ink);border-radius:8px;background:var(--surf);color:var(--ink)}" +
    ".num .pe{position:sticky;bottom:0;display:flex;gap:8px;padding:10px 0;background:var(--paper)}.num .pe .btn{flex:1;min-height:56px}" +
    ".num .erro{color:#C62828;font-weight:700}";
  document.head.appendChild(st);

  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function grava(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function estantes() { return A.S().objs.filter(function (o) { return o.t === "estante"; }); }
  function cx(o) { return o.x + o.w / 2; }
  function cy(o) { return o.y + o.h / 2; }

  /* corte = metros a partir do portão onde começa o Trás */
  function propor(corte) {
    var cod = {}, todas = estantes().filter(function (o) { return o.x >= -2; });
    ["F", "T"].forEach(function (area) {
      var g = todas.filter(function (o) { return ((A.GATE.y - cy(o)) >= corte) === (area === "T"); });
      if (!g.length) return;
      var xs = g.map(cx), mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs), r = mx - mn;
      var n = { E: 1, D: 2, C: 1 };
      g.sort(function (a, b) { return cy(b) - cy(a) || cx(a) - cx(b); }).forEach(function (o) {
        var lado = r < 0.6 ? (cx(o) < A.GATE.x ? "E" : "D") : cx(o) <= mn + r * 0.35 ? "E" : cx(o) >= mx - r * 0.15 ? "D" : "C";
        if (lado === "C") cod[o.id] = area + "C" + (n.C++);
        else { cod[o.id] = area + n[lado]; n[lado] += 2; }
      });
    });
    return cod;
  }

  var T = null;
  function fechar() { if (!T) return; T.remove(); T = null; document.documentElement.style.overflow = ""; }
  function redesenha() { try { VM.show(); } catch (e) {} }
  function aplicar(cod) {
    if (!ler(K)) {
      var ant = {};
      estantes().forEach(function (o) { ant[o.id] = [o.n, o.tg || null]; });
      grava(K, ant);
    }
    estantes().forEach(function (o) { var c = cod[o.id]; if (c) { o.tg = c; o.n = "Estante " + c; } });
    VM.save(); redesenha();
  }
  function desfazer() {
    var ant = ler(K); if (!ant) return;
    estantes().forEach(function (o) { var a = ant[o.id]; if (!a) return; o.n = a[0]; if (a[1]) o.tg = a[1]; else delete o.tg; });
    grava(K, null); VM.save(); redesenha();
  }

  function abrir() {
    fechar();
    var s = A.S(), corte = +ler(KC) || 22, cod = propor(corte), inputs = {};
    var el = h("div", { "class": "num", role: "dialog", "aria-modal": "true", "aria-label": "Numerar estantes" });
    var mapa = h("div"), lista = h("div"), erro = h("p", { "class": "erro", role: "alert" });
    var rot = h("span"), faixa = h("input", { type: "range", min: "3", max: "28", step: "0.5", value: String(corte), "aria-label": "Onde começa o Trás" });
    function desenhaMapa() {
      var xs = s.outline.map(function (p) { return p[0]; }), ys = s.outline.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x0, hh = Math.max.apply(null, ys) - y0;
      var svg = sv("svg", { viewBox: (x0 - 0.3) + " " + (y0 - 0.3) + " " + (w + 0.6) + " " + (hh + 0.6), role: "img", "aria-label": "Prévia da numeração" });
      sv("path", { d: "M" + s.outline.map(function (p) { return p[0] + " " + p[1]; }).join("L") + "Z", fill: "none", stroke: "currentColor", "stroke-width": 0.08 }, svg);
      estantes().forEach(function (o) {
        var c = cod[o.id]; if (!c) return;
        sv("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: 0.05, fill: c.charAt(0) === "T" ? "#9AA7D9" : "#F6C61B", stroke: "#16181A", "stroke-width": 0.04 }, svg);
        var tx = sv("text", { x: cx(o), y: cy(o) + 0.15, "text-anchor": "middle", "font-size": 0.42, "font-weight": 700, fill: "#16181A" }, svg);
        tx.textContent = c;
      });
      var yc = A.GATE.y - corte;
      sv("line", { x1: x0, x2: x0 + w, y1: yc, y2: yc, stroke: "#C62828", "stroke-width": 0.08, "stroke-dasharray": ".3 .2" }, svg);
      var g = sv("text", { x: A.GATE.x, y: A.GATE.y + 0.2, "text-anchor": "middle", "font-size": 0.45, fill: "currentColor" }, svg);
      g.textContent = "Portão";
      mapa.replaceChildren(svg);
    }
    function monta() {
      rot.textContent = "O Trás (azul) começa a " + String(corte).replace(".", ",") + " m do portão";
      desenhaMapa(); lista.replaceChildren(); inputs = {};
      estantes().filter(function (o) { return cod[o.id]; }).sort(function (a, b) { return cod[a.id].localeCompare(cod[b.id], "pt-BR", { numeric: true }); }).forEach(function (o) {
        var i = h("input", { type: "text", maxlength: "5", "aria-label": "Novo código de " + o.n });
        i.value = cod[o.id]; inputs[o.id] = i;
        i.onchange = function () { cod[o.id] = i.value.trim().toUpperCase(); i.value = cod[o.id]; desenhaMapa(); };
        var qt = (o.prod || []).reduce(function (a, l) { return a + (l ? l.length : 0); }, 0);
        lista.appendChild(h("div", { "class": "nml" }, [h("span", { text: o.n + (qt ? " (" + qt + " produtos)" : "") }), h("b", { text: "vira" }), i]));
      });
    }
    faixa.oninput = function () { corte = +faixa.value; grava(KC, corte); cod = propor(corte); erro.textContent = ""; monta(); };
    var pe = [h("button", { "class": "btn", type: "button", text: "Cancelar", onclick: fechar })];
    if (ler(K)) pe.push(h("button", { "class": "btn", type: "button", text: "Desfazer numeração", onclick: function () { desfazer(); fechar(); } }));
    pe.push(h("button", { "class": "btn pri", type: "button", text: "Aplicar", onclick: function () {
      var visto = {}, ruim = "";
      estantes().forEach(function (o) {
        var c = cod[o.id] || (o.tg || "");
        if (cod[o.id] !== undefined && !/^[A-Z]{1,2}\d{1,2}$/.test(c)) ruim = "Código inválido em " + o.n + ". Use letras e número, como F3 ou TC1.";
        else if (c && visto[c]) ruim = "O código " + c + " está repetido.";
        visto[c] = 1;
      });
      if (ruim) { erro.textContent = ruim; return; }
      aplicar(cod); fechar();
    } }));
    el.appendChild(h("div", { "class": "in" }, [
      h("h2", { text: "Numerar estantes" }),
      h("p", { "class": "hlp", text: "Ímpar à esquerda, par à direita, C no meio, contando do portão para o fundo. O nível vira letra, com A embaixo. Nada muda até você tocar em Aplicar. Depois, imprima as etiquetas de novo." }),
      h("label", { "class": "corte" }, [rot, faixa]), mapa, lista, erro, h("div", { "class": "pe" }, pe)
    ]));
    document.body.appendChild(el); document.documentElement.style.overflow = "hidden"; T = el; monta();
  }

  var v = document.getElementById("vMap");
  if (v) v.insertBefore(h("button", { "class": "btn sm", type: "button", text: "Numerar estantes", style: "margin:6px 0", onclick: abrir }), v.firstChild);
  window.VNum = { open: abrir, propor: propor, aplicar: aplicar, desfazer: desfazer };
})();
