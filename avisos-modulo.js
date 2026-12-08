/* VIMAD: aba "Avisos" (pedidos, estoque/tarefas e ao vivo) ligada ao serviço do notebook.
   Autocontido: injeta o botão na barra de baixo e uma tela cheia. Conteúdo das notificações é
   texto de terceiros: tudo entra por textContent, nunca por innerHTML. */
(function () {
  "use strict";
  var KEY_URL = "vimad_avisos_url", KEY_FALAR = "vimad_falar";
  var nav = document.querySelector("nav.nav");
  if (!nav) return;

  function base() {
    var u = null;
    try { u = localStorage.getItem(KEY_URL); } catch (e) {}
    if (u) return u.replace(/\/+$/, "");
    if (location.protocol === "http:") return location.origin;       // aberto pelo notebook
    if (location.hostname === "localhost") return location.origin;
    return "";
  }
  function bloqueado(b) { return location.protocol === "https:" && /^http:\/\/(?!localhost|127\.)/.test(b); }

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (k.slice(0, 2) === "on") e[k] = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function quando(iso) {
    try { return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }
  function get(path) {
    return fetch(base() + path, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  /* ---------- estilo ---------- */
  var st = document.createElement("style");
  st.textContent =
    "nav.nav{grid-template-columns:repeat(5,1fr)!important}" +
    "#nAvisos{position:relative}#nAvisos .avb{position:absolute;top:6px;left:calc(50% + 6px);min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#D85A30;color:#fff;font:700 12px/20px system-ui;text-align:center}" +
    "#avSec{position:fixed;inset:0;z-index:2000;overflow:auto;background:var(--bg,#fff);color:var(--fg,#111);padding:12px 12px 90px;-webkit-overflow-scrolling:touch}" +
    "#avSec .avh{display:flex;gap:8px;align-items:center;margin-bottom:10px}#avSec .avh h2{margin:0;flex:1;font-size:20px}" +
    "#avSec button{min-height:48px;padding:0 16px;border:1px solid var(--fg,#111);border-radius:10px;background:transparent;color:inherit;font:600 15px system-ui}" +
    "#avSec .avt{display:flex;gap:6px;margin-bottom:10px}#avSec .avt button{flex:1}#avSec .avt .on{background:var(--fg,#111);color:var(--bg,#fff)}" +
    "#avSec .avi{border-top:1px solid var(--ln,#ccc);padding:10px 0}#avSec .avi small{color:var(--mut,#666);display:block}" +
    "#avSec .tag{display:inline-block;font-size:12px;padding:2px 8px;border-radius:8px;margin-right:6px;background:#555;color:#fff}#avSec .tag.estoque{background:#9a4a22}#avSec .tag.tarefa{background:#1d5a7a}" +
    "#avSec .avok{float:right;background:#2f7d3b!important;color:#fff!important;border-color:#2f7d3b!important}" +
    "#avSec .avm{padding:14px;border:1px dashed var(--ln,#999);border-radius:10px;color:var(--mut,#555)}" +
    "#avSec input[type=text]{width:100%;min-height:48px;padding:0 10px;border:1px solid var(--ln,#999);border-radius:10px;font:15px system-ui;background:transparent;color:inherit;box-sizing:border-box}";
  document.head.appendChild(st);

  /* ---------- botão na barra ---------- */
  var badge = h("span", { "class": "avb", text: "", hidden: "" });
  var btn = h("button", { id: "nAvisos", type: "button" });
  btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/></svg>';
  btn.appendChild(document.createTextNode("Avisos"));
  btn.appendChild(badge);
  nav.appendChild(btn);

  function setBadge(n) { if (n > 0) { badge.textContent = String(n); badge.removeAttribute("hidden"); } else { badge.setAttribute("hidden", ""); } }

  /* ---------- tela ---------- */
  var sec = null, aba = "pend", corpo = null, abas = {};

  function abrir() {
    if (sec) return;
    corpo = h("div");
    var falar = false; try { falar = localStorage.getItem(KEY_FALAR) === "1"; } catch (e) {}
    var cb = h("input", { type: "checkbox", id: "avFalar" });
    cb.checked = falar;
    cb.onchange = function () { try { localStorage.setItem(KEY_FALAR, cb.checked ? "1" : "0"); } catch (e) {} if (cb.checked) speak("Avisos por voz ligados."); };
    var t = [["pend", "Estoque e tarefas"], ["ped", "Pedidos"], ["vivo", "Ao vivo"]];
    var barra = h("div", { "class": "avt" }, t.map(function (x) {
      var b = h("button", { type: "button", text: x[1], onclick: function () { aba = x[0]; marcar(); render(); } });
      abas[x[0]] = b; return b;
    }));
    sec = h("div", { id: "avSec", role: "dialog", "aria-label": "Avisos" }, [
      h("div", { "class": "avh" }, [h("h2", { text: "Avisos da Vimad" }), h("button", { type: "button", text: "Fechar", onclick: fechar })]),
      barra, corpo,
      h("label", { style: "display:block;margin-top:14px" }, [cb, document.createTextNode(" Falar os avisos neste aparelho (desligue se o notebook já fala)")])
    ]);
    document.body.appendChild(sec);
    document.body.style.overflow = "hidden";
    marcar(); render();
  }
  function fechar() { if (!sec) return; sec.remove(); sec = null; document.body.style.overflow = ""; }
  function marcar() { for (var k in abas) abas[k].className = k === aba ? "on" : ""; }

  function aviso(txt) { corpo.textContent = ""; corpo.appendChild(h("div", { "class": "avm", text: txt })); }

  function configurar(motivo) {
    corpo.textContent = "";
    var inp = h("input", { type: "text", placeholder: "http://IP-DO-NOTEBOOK:3939", value: (function () { try { return localStorage.getItem(KEY_URL) || ""; } catch (e) { return ""; } })() });
    corpo.appendChild(h("div", { "class": "avm", text: motivo }));
    corpo.appendChild(h("p", { text: "Endereço do serviço do notebook:" }));
    corpo.appendChild(inp);
    corpo.appendChild(h("p", {}, [h("button", { type: "button", text: "Salvar e tentar", onclick: function () { try { localStorage.setItem(KEY_URL, inp.value.trim()); } catch (e) {} render(); conectar(); } })]));
  }

  function render() {
    if (!sec) return;
    var b = base();
    if (!b) return configurar("Para ver os avisos, abra este app pelo endereço do notebook (o botão Iniciar Vimad mostra o IP): http://IP-DO-NOTEBOOK:3939/app/ . Aqui na versão da internet o navegador não deixa falar com o notebook.");
    if (bloqueado(b)) return configurar("Esta página é segura (https) e o notebook é http: o navegador bloqueia a conexão. Abra o app em http://IP-DO-NOTEBOOK:3939/app/ .");
    aviso("Carregando…");
    var p;
    if (aba === "pend") p = Promise.all([get("/pendencias?status=aberta"), get("/pendencias?status=feita")]).then(function (r) { pend(r[0], r[1]); });
    else if (aba === "ped") p = Promise.all([get("/resumo"), get("/pedidos")]).then(function (r) { pedidos(r[0], r[1]); });
    else p = get("/historico").then(vivo);
    p.catch(function () { configurar("Não consegui falar com o notebook. Ele está ligado, com o Iniciar Vimad rodando e na mesma rede Wi-Fi?"); });
  }

  function pend(abertas, feitas) {
    setBadge(abertas.length);
    corpo.textContent = "";
    corpo.appendChild(h("h3", { text: "Em aberto (" + abertas.length + ")" }));
    if (!abertas.length) corpo.appendChild(h("div", { "class": "avm", text: "Nada em aberto." }));
    abertas.forEach(function (x) {
      corpo.appendChild(h("div", { "class": "avi" }, [
        h("button", { "class": "avok", type: "button", text: "Feito", onclick: function () { fetch(base() + "/pendencias/" + x.id + "/feito", { method: "POST" }).then(render); } }),
        h("span", { "class": "tag " + (x.tipo || ""), text: x.tipo || "" }),
        h("b", { text: x.produto || "" }),
        h("div", { text: x.detalhe || "" }),
        h("small", { text: [x.quem, quando(x.hora)].filter(Boolean).join(" · ") })
      ]));
    });
    corpo.appendChild(h("h3", { text: "Resolvidas" }));
    feitas.slice(0, 20).forEach(function (x) {
      corpo.appendChild(h("div", { "class": "avi" }, [
        h("span", { "class": "tag " + (x.tipo || ""), text: x.tipo || "" }),
        h("b", { text: (x.produto || "") + " " }),
        document.createTextNode(x.detalhe || ""),
        h("small", { text: "feito " + quando(x.feito_em) })
      ]));
    });
  }

  function pedidos(res, lista) {
    corpo.textContent = "";
    corpo.appendChild(h("div", { "class": "avi", text: res.map(function (r) { return r.status + ": " + r.total; }).join("   ") || "Sem pedidos ainda." }));
    lista.forEach(function (x) {
      corpo.appendChild(h("div", { "class": "avi" }, [
        h("b", { text: "#" + x.numero + " " }),
        document.createTextNode((x.cliente || "") + " "),
        h("span", { "class": "tag", text: x.status || "sem status" }),
        h("small", { text: [x.obs, quando(x.atualizado)].filter(Boolean).join(" · ") })
      ]));
    });
  }

  function linha(e) {
    return h("div", { "class": "avi" }, [
      h("b", { text: (e.app || "") + " " }),
      document.createTextNode(e.resumo || e.falar || e.texto || ""),
      h("small", { text: [e.pessoa || e.titulo, quando(e.hora)].filter(Boolean).join(" · ") })
    ]);
  }
  function vivo(lista) { corpo.textContent = ""; if (!lista.length) aviso("Nada chegou ainda."); lista.forEach(function (e) { corpo.appendChild(linha(e)); }); }

  /* ---------- tempo real ---------- */
  function speak(txt) {
    try { if (!("speechSynthesis" in window)) return; var u = new SpeechSynthesisUtterance(txt); u.lang = "pt-BR"; speechSynthesis.speak(u); } catch (e) {}
  }
  var es = null;
  function conectar() {
    var b = base();
    if (es) { es.close(); es = null; }
    if (!b || bloqueado(b) || !("EventSource" in window)) return;
    es = new EventSource(b + "/eventos");
    es.onmessage = function (m) {
      var e; try { e = JSON.parse(m.data); } catch (x) { return; }
      var falar = false; try { falar = localStorage.getItem(KEY_FALAR) === "1"; } catch (x) {}
      if (falar && e.falar) speak(e.falar);
      get("/pendencias?status=aberta").then(function (a) { setBadge(a.length); }).catch(function () {});
      if (sec) { if (aba === "vivo" && !e.atualizar) { var p = corpo.firstChild; corpo.insertBefore(linha(e), p); } else render(); }
    };
  }

  btn.onclick = abrir;
  conectar();
  if (base() && !bloqueado(base())) get("/pendencias?status=aberta").then(function (a) { setBadge(a.length); }).catch(function () {});
})();
