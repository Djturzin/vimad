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
    "/* Regras: vault > ui-spacing-radius-type-rules e ux-motion-microinteracoes.",
    "   Espaço 4 8 12 16 24 32. Canto interno = externo - padding. Letra 12 14 16 20 24 40.",
    "   Superfície antes de borda; borda só onde a pessoa digita ou marca. */",
    "html.v2:not(.sol){color-scheme:light;--paper:#fff;--surf:#fff;--ink:#14201a;--soft:#55635b;--line:#e1e7e3;--blue:#04592B;--onblue:#fff;--ok:#04592B;--bg:#fff;--fg:#14201a;--mut:#55635b;--ln:#e1e7e3;--acc:#04592B;--floor:#fff;--wall:#7d8c84;--estF:#dbe9e0;--estS:#7fa68e;--grid:#f1f4f2;--grid5:#e1e7e3}",
    "html.v2{--f-body:Inter,system-ui,sans-serif;--f-sign:Montserrat,Inter,system-ui,sans-serif}",
    "#app{--g:#04592B;--g2:#034522;--gl:#e8f3ec;--gl2:#d9eae0;--ink:#14201a;--mut:#55635b;--bd:#e6ebe8;--ct:#7d8c84;--bg:#f3f6f4;--w:#fff;--red:#b3261e;--redl:#fdeceb;--pl:#F6C61B;",
    "--s1:4px;--s2:8px;--s3:12px;--s4:16px;--s6:24px;--s8:32px;--gt:16px;--r1:8px;--r2:12px;--r3:16px;--r4:20px;",
    "--d1:120ms;--d2:180ms;--d3:260ms;--eo:cubic-bezier(.2,.8,.2,1);--f:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;--fh:Montserrat,Inter,system-ui,sans-serif;",
    "position:fixed;inset:0;z-index:50;display:none;background:var(--bg);color:var(--ink);font:400 16px/24px var(--f);color-scheme:light;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;grid-template:auto minmax(0,1fr) auto auto/minmax(0,1fr);grid-template-areas:'hd' 'mp' 'pn' 'nv'}",
    "html.novo #app{display:grid}",
    "html.novo body>header.top,html.novo body>main,html.novo body>nav.nav{display:none!important}",
    "html.novo,html.novo body{overflow:hidden}",
    "html.sol #app{--ink:#000;--mut:#222;--bd:#8a8a8a;--ct:#000;--bg:#f2f2f2;--gl:#dfeee5;--gl2:#c9e2d3;--g:#00381a}",
    "#app *{box-sizing:border-box}",
    "#app button,#app input,#app select,#app textarea{font:inherit;color:inherit}",
    "#app button{cursor:pointer;touch-action:manipulation;transition:transform var(--d1) var(--eo),background-color var(--d1) var(--eo)}",
    "#app button:active{transform:scale(.98)}",
    "#app svg{display:block;flex:none}",
    "#app p{margin:0;max-width:70ch}",
    "#app :focus-visible{outline:2px solid var(--g);outline-offset:2px}",
    "#app header :focus-visible{outline-color:var(--pl)}",
    "/* topo */",
    "#app header{grid-area:hd;background:var(--g);color:#fff;display:flex;align-items:center;gap:var(--s4);padding:var(--s2) var(--gt);padding-top:calc(var(--s2) + env(safe-area-inset-top))}",
    ".n-logo{font:800 20px/24px var(--fh);letter-spacing:.02em}",
    ".n-bus{flex:1;max-width:560px;position:relative}",
    ".n-bus>svg{position:absolute;left:12px;top:12px;color:var(--mut);pointer-events:none}",
    "#app .n-bus input{width:100%;height:48px;border:0;border-radius:var(--r2);padding:0 48px 0 44px;background:#fff;color:#14201a;appearance:none;-webkit-appearance:none}",
    "#app .n-bus input::placeholder,#app .n-tx::placeholder{color:var(--mut);opacity:1}",
    ".n-bus input::-webkit-search-cancel-button{display:none}",
    "#app .n-bus button{position:absolute;right:0;top:0;width:48px;height:48px;border:0;background:none;color:var(--mut);display:grid;place-items:center}",
    "#app .n-bus button[hidden]{display:none}",
    "/* menu */",
    "#app nav{grid-area:nv;display:grid;grid-template-columns:repeat(4,1fr);background:var(--w);box-shadow:0 -1px 0 var(--bd);padding-bottom:env(safe-area-inset-bottom);position:relative;z-index:3}",
    "#app nav button{height:64px;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--s1);font-size:12px;line-height:16px;font-weight:500;color:var(--mut);position:relative}",
    "#app nav button[aria-current=true]{color:var(--g);font-weight:700}",
    ".n-bd{position:absolute;top:4px;left:calc(50% + 8px);min-width:20px;height:20px;border-radius:10px;background:var(--pl);color:#14201a;font:700 12px/20px var(--f);padding:0 4px;text-align:center;font-variant-numeric:tabular-nums}",
    ".n-bd[hidden]{display:none}",
    "/* mapa: traço em px, igual em qualquer zoom */",
    ".n-mp{grid-area:mp;position:relative;min-height:0;overflow:hidden}",
    ".n-sc{position:absolute;inset:0;overflow:auto;display:flex;overscroll-behavior:contain;scrollbar-width:none}",
    ".n-sc::-webkit-scrollbar{display:none}.n-sc svg{margin:auto}",
    ".n-zm{position:absolute;right:var(--gt);top:var(--s3);display:flex;gap:var(--s2)}",
    "#app .n-zm button{height:44px;padding:0 var(--s4);border:0;border-radius:22px;background:var(--w);font-weight:600;font-size:14px;line-height:20px;box-shadow:0 1px 2px #14201a1f,0 4px 12px #14201a14}",
    "#app .n-zm button[hidden]{display:none}#app .n-zm button[aria-pressed=true]{background:var(--g);color:#fff}",
    ".m-ch{fill:var(--w);stroke:#7d8c84;stroke-width:1.5px;vector-effect:non-scaling-stroke;stroke-linejoin:round}",
    ".m-ob{fill:#eef1ef}.m-rm{fill:#f3f6f4}",
    ".m-tx{font:500 .32px var(--f);fill:#5f6d66;text-anchor:middle}",
    ".m-es{cursor:pointer}",
    ".m-es rect{fill:#d3e6da;stroke:none;transition:fill var(--d2) var(--eo)}",
    ".m-es.vz rect{fill:#fff;stroke:#7d8c84;stroke-width:1px;vector-effect:non-scaling-stroke}",
    ".m-es text{font-family:var(--f);font-weight:700;fill:var(--g);text-anchor:middle;pointer-events:none}",
    ".m-es.vz text{font-weight:600;fill:#5f6d66}",
    ".m-es.rt rect{fill:var(--pl);stroke:none}.m-es.rt text{fill:#14201a}",
    ".m-es.on rect{fill:var(--g);stroke:none}.m-es.on text{fill:#fff}",
    "html.sol .m-ch,html.sol .m-es rect{stroke:#000;stroke-width:1.5px;vector-effect:non-scaling-stroke}html.sol .m-es text{fill:#000}html.sol .m-es.on text{fill:#fff}",
    ".m-pt{fill:none;stroke:var(--g);stroke-width:.13;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:.01 .28}",
    ".m-me{fill:var(--g);stroke:#fff;stroke-width:.08}",
    ".m-ent{fill:#14201a}",
    "/* painel */",
    ".n-pn{grid-area:pn;background:var(--w);border-radius:var(--r4) var(--r4) 0 0;margin-top:-20px;position:relative;z-index:2;display:flex;flex-direction:column;min-height:0;box-shadow:0 -4px 24px #14201a14;max-height:56dvh}",
    ".n-hd{flex:none;display:flex;align-items:center;gap:var(--s1);padding:var(--s4) var(--gt) var(--s3)}",
    ".n-hd h2{flex:1;min-width:0;margin:0;font:700 20px/24px var(--fh);letter-spacing:-.01em}",
    ".n-hd small{display:block;margin-top:var(--s1);font:400 14px/20px var(--f);letter-spacing:0;color:var(--mut)}",
    "#app .n-ib{width:44px;height:44px;margin:-8px 0;flex:none;border:0;border-radius:var(--r2);background:none;color:var(--mut);display:grid;place-items:center;align-self:flex-start}",
    "#app .n-ib[hidden]{display:none}",
    "#app .n-hd>.n-ib:first-child{margin-left:-12px}#app .n-hd>.n-ib:last-child{margin-right:-12px}",
    ".n-tg svg{transform:rotate(180deg);transition:transform var(--d2) var(--eo)}.p-min .n-tg svg{transform:none}",
    ".n-bd2{flex:1;min-height:0;overflow:auto;padding:var(--s1) var(--gt) var(--s6);display:flex;flex-direction:column;gap:var(--s4);overscroll-behavior:contain;scrollbar-width:none;animation:n-in var(--d2) var(--eo)}",
    ".n-bd2::-webkit-scrollbar{display:none}",
    "@keyframes n-in{from{opacity:0;transform:translateY(6px)}}",
    ".n-ft{flex:none;display:flex;gap:var(--s2);padding:var(--s3) var(--gt);background:var(--w);box-shadow:0 -1px 0 var(--bd)}",
    ".n-ft:empty{display:none}",
    "/* botões */",
    "#app .n-b{min-height:48px;display:inline-flex;align-items:center;justify-content:center;gap:var(--s2);padding:var(--s2) var(--s4);border:0;border-radius:var(--r2);background:var(--gl);color:var(--g);font-weight:600;line-height:20px;text-align:center}",
    "#app .n-b.pri{background:var(--g);color:#fff}#app .n-b.pri:active{background:var(--g2)}",
    ".n-ft .n-b{flex:1}.n-ft .n-b.pri{flex:2}",
    "#app .n-b.red{background:var(--redl);color:var(--red)}",
    "#app .n-lk{min-height:44px;padding:0 var(--s3);margin-right:-12px;border:0;border-radius:var(--r1);background:none;color:var(--g);font-weight:600;font-size:14px;line-height:20px;flex:none}",
    "/* ação principal e linhas de menu */",
    "#app .n-go{display:flex;align-items:center;gap:var(--s4);width:100%;min-height:64px;padding:var(--s3) 0;border:0;background:none;text-align:left}",
    ".n-go>i{color:var(--g)}.n-go>span{flex:1;min-width:0}",
    ".n-go b{display:block;font-weight:600}",
    ".n-go small{display:block;font-size:14px;line-height:20px;color:var(--mut)}",
    ".n-go>svg{color:var(--ct)}",
    "#app .n-go.pri{padding:var(--s4);border-radius:var(--r3);background:var(--g);color:#fff}",
    ".n-go.pri>i,.n-go.pri>svg{color:#fff}.n-go.pri small{color:#d6eadd}",
    ".n-h+.n-gr{margin-top:-12px}.n-gr>*+*{box-shadow:0 -1px 0 var(--bd)}",
    "/* listas */",
    ".n-ls,.n-gr{display:flex;flex-direction:column}",
    "#app .n-it{display:flex;align-items:center;gap:var(--s3);width:100%;min-height:64px;padding:var(--s3) 0;border:0;background:none;text-align:left}",
    ".n-it+.n-it{box-shadow:0 -1px 0 var(--bd)}",
    ".n-it>span.t{flex:1;min-width:0;font-weight:500;line-height:20px;overflow-wrap:anywhere}",
    ".n-it small{display:block;margin-top:var(--s1);font-weight:400;font-size:14px;line-height:20px;color:var(--mut)}",
    ".n-it>svg{color:var(--ct)}",
    "#app .n-pl{flex:none;width:80px;padding:var(--s1);border:0;border-radius:var(--r1);background:var(--pl);color:#14201a;font:700 16px/24px var(--f);text-align:center;font-variant-numeric:tabular-nums}",
    "#app button.n-pl{min-height:44px}",
    "#app .n-pl.no{background:var(--redl);color:var(--red);font-weight:600;font-size:14px}",
    "#app .n-pl.xl{width:auto;padding:var(--s2) var(--s4);border-radius:var(--r2);font-size:40px;line-height:48px;letter-spacing:-.02em;align-self:flex-start}",
    ".n-qt{flex:none;min-width:32px;font:700 20px/24px var(--f);text-align:right;font-variant-numeric:tabular-nums}",
    "#app .n-ck{flex:none;width:48px;height:48px;margin-right:-8px;border:0;background:none;padding:8px;display:grid;place-items:center;color:transparent}",
    ".n-ck svg{width:32px;height:32px;padding:4px;border-radius:var(--r1);box-shadow:inset 0 0 0 1.5px var(--ct);transition:background-color var(--d1) var(--eo)}",
    ".n-it.ok .n-ck svg{background:var(--g);box-shadow:none;color:#fff}",
    ".n-it.ok .t,.n-it.ok .n-qt{color:var(--mut);text-decoration:line-through}",
    ".n-rw{display:flex;align-items:center;gap:var(--s3)}",
    ".n-pr{flex:1;height:8px;border-radius:4px;background:var(--gl2);overflow:hidden}",
    ".n-pr i{display:block;height:100%;background:var(--g);transform-origin:0 50%}",
    ".n-sg{display:flex;gap:var(--s1);padding:var(--s1);border-radius:var(--r2);background:var(--bg);flex:none}",
    "#app .n-sg button{flex:1;min-height:44px;padding:0 var(--s2);border:0;border-radius:var(--r1);background:none;font-weight:600;font-size:14px;line-height:20px;color:var(--mut)}",
    "#app .n-sg button[aria-pressed=true]{background:var(--w);color:var(--g);box-shadow:0 1px 2px #14201a29}",
    "#app .n-h{font-weight:600;font-size:12px;line-height:16px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-top:var(--s2)}",
    ".n-ls .n-h{padding:var(--s4) 0 var(--s1)}.n-ls .n-h:first-child{padding-top:0;margin-top:0}",
    ".n-mt{color:var(--mut);font-size:14px;line-height:20px}",
    "#app .n-al{padding:var(--s3) var(--s4);border-radius:var(--r2);background:var(--redl);color:var(--red);font-size:14px;line-height:20px;font-weight:500}",
    "#app .n-al[hidden]{display:none}",
    "/* estante de frente */",
    ".n-rk{display:flex;flex-direction:column;flex:none}",
    "#app .n-lv{display:flex;align-items:stretch;gap:var(--s4);width:100%;min-height:64px;padding:var(--s2) 0;border:0;background:none;text-align:left}",
    ".n-lv+.n-lv{box-shadow:0 -1px 0 var(--bd)}",
    ".n-lv>b{flex:none;width:48px;min-height:48px;border-radius:var(--r2);display:grid;place-items:center;font:700 20px/24px var(--f);color:var(--g);background:var(--gl)}",
    ".n-lv.on>b{background:var(--pl);color:#14201a}",
    ".n-lv>div{flex:1;min-width:0;align-self:center}",
    "#app .n-lv .n-it{min-height:48px;padding:var(--s2) 0}",
    ".n-lv .vz{color:var(--mut);font-size:14px;line-height:20px}",
    "/* onde fica na estante, de frente */",
    ".n-fr{display:flex;flex-direction:column;gap:var(--s1)}",
    ".n-fr div{display:flex;align-items:center;gap:var(--s3);min-height:32px;padding:0 var(--s3);border-radius:var(--r1);background:var(--bg);color:var(--mut);font-size:14px;line-height:20px}",
    ".n-fr b{width:16px;text-align:center;font-weight:600}",
    ".n-fr .on{min-height:48px;background:var(--pl);color:#14201a;font-weight:600;font-size:16px}.n-fr .on b{font-size:20px;font-weight:700}",
    ".n-un{font:700 20px/24px var(--f);font-variant-numeric:tabular-nums}",
    "/* campos */",
    ".n-st{display:flex;align-items:center;justify-content:space-between;gap:var(--s3)}",
    ".n-st>span:last-child{display:flex;align-items:center;gap:var(--s2)}",
    "#app .n-st button{width:48px;height:48px;border:0;border-radius:var(--r2);background:var(--gl);color:var(--g);font-size:24px;line-height:24px}",
    "#app .n-st input{width:64px;height:48px;border:1px solid var(--ct);border-radius:var(--r2);text-align:center;font-weight:600;background:var(--w);font-variant-numeric:tabular-nums}",
    "#app .n-tx{width:100%;min-height:48px;border:1px solid var(--ct);border-radius:var(--r2);padding:var(--s2) var(--s4);background:var(--w)}",
    "#app textarea.n-tx{min-height:128px;padding:var(--s3) var(--s4)}",
    ".n-cam .svcam{margin:0;height:32dvh;min-height:176px;border-radius:var(--r3)}",
    ".n-cam.sem .scfr{display:none}.n-cam.sem .svcam{height:auto;min-height:0;background:var(--redl)}.n-cam.sem video{display:none}.n-cam.sem .svst{position:static;padding:var(--s4);color:var(--red);font-weight:500;background:none;text-shadow:none}.n-cam .scfr{border-width:2px;border-radius:var(--r1)}.n-cam .svst{left:16px;top:12px;right:16px;font-size:14px;line-height:20px}",
    ".n-foto .btns{margin:0}#app .n-foto .btns>.btn:first-child{display:none!important}",
    "#app .n-foto .btn{min-height:48px;width:100%;margin:0;border:0;border-radius:var(--r2);background:var(--gl);color:var(--g);font-weight:600;display:flex;align-items:center;justify-content:center}",
    ".n-ps{margin:0;padding:0 0 0 var(--s6);display:flex;flex-direction:column;gap:var(--s1);font-variant-numeric:tabular-nums}",
    "/* registrar estantes e fotos */",
    ".n-jr{display:flex;flex-direction:column;gap:var(--s2)}",
    ".n-jl{display:flex;justify-content:space-between;font-size:12px;line-height:16px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}",
    ".n-jl span:first-child::before{content:'← '}.n-jl span:last-child::after{content:' →'}",
    ".n-jt{display:flex;gap:var(--s2);overflow-x:auto;padding:var(--s2);border-radius:var(--r2);background:var(--bg);box-shadow:inset 0 -6px 0 #E8742A;scroll-snap-type:x proximity;scrollbar-width:none;min-height:120px;align-items:flex-end}",
    ".n-jt::-webkit-scrollbar{display:none}.n-jt .vz{color:var(--mut);font-size:14px;line-height:20px;align-self:center;padding:0 var(--s2)}",
    "#app .n-jb{position:relative;flex:none;width:112px;min-height:104px;margin-bottom:6px;padding:var(--s2);border:0;border-radius:var(--r1);background:#E6CFA0;color:#2A1E0C;display:flex;flex-direction:column;gap:var(--s1);text-align:left;font-size:12px;line-height:16px;font-weight:600;scroll-snap-align:end}",
    "#app .n-jb i{position:absolute;top:4px;left:4px;min-width:20px;height:20px;border-radius:10px;background:#14201a;color:#fff;font:700 12px/20px var(--f);font-style:normal;text-align:center;z-index:1}",
    "#app .n-jb img{width:100%;height:56px;object-fit:cover;border-radius:4px}",
    "#app .n-jb span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;padding-left:20px}#app .n-jb img:not([hidden])+span{padding-left:0}",
    "#app .n-jb small{font-weight:400;opacity:.8}",
    "#app .n-jb.nv{animation:n-jb .7s var(--eo)}@keyframes n-jb{from{transform:translateY(-16px);background:var(--pl)}}",
    ".n-jc{display:flex;flex-direction:column;gap:var(--s2);padding:var(--s3) var(--s4);border-radius:var(--r2);background:var(--bg);font-size:14px;line-height:20px}",
    ".n-jc.ok{background:var(--gl);color:var(--g);font-weight:600}.n-jc.al{background:var(--redl);color:var(--red);font-weight:500}",
    ".n-jc .n-rw{flex-wrap:wrap;gap:var(--s2)}#app .n-jc .n-b{background:var(--w)}",
    ".n-ok{padding:var(--s4);border-radius:var(--r2);background:var(--gl);color:var(--g);font-weight:600}",
    "#app .n-pl.ok{background:var(--gl);color:var(--g)}",
    "#app .n-pr{margin:0 0 var(--s2);font:700 24px/32px var(--f);font-variant-numeric:tabular-nums}",
    "#app .n-it img.n-fo{flex:none;width:48px;height:48px;object-fit:cover;border-radius:var(--r1)}",
    "#app img.n-fn{width:100%;max-height:200px;object-fit:cover;border-radius:var(--r2);margin-bottom:var(--s2)}",
    "#app img.n-fg{width:100%;max-height:240px;object-fit:contain;border-radius:var(--r2);background:var(--bg)}",
    "#app img[hidden]{display:none}",
    ".m-es.pa rect{rx:.25px;stroke:#BA7517;stroke-width:1.5px;stroke-dasharray:4 3;vector-effect:non-scaling-stroke;fill:#fbe6c4}.m-es.pa text{fill:#854F0B}.m-es.pa.on rect{fill:var(--g);stroke:none}.m-es.pa.on text{fill:#fff}",
    ".m-ob.m-pc{fill:#fbe6c4;stroke:#BA7517;stroke-width:1.5px;stroke-dasharray:4 3;vector-effect:non-scaling-stroke;cursor:pointer}",
    "/* aviso */",
    ".n-ts{position:fixed;left:50%;top:calc(72px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9;width:min(440px,calc(100vw - 32px));background:#14201a;color:#fff;border-radius:var(--r2);padding:var(--s1) var(--s1) var(--s1) var(--s4);min-height:56px;display:flex;align-items:center;gap:var(--s3);font-size:14px;line-height:20px;box-shadow:0 8px 32px #14201a40;animation:n-ts var(--d3) var(--eo)}",
    "@keyframes n-ts{from{opacity:0;transform:translate(-50%,-8px)}}",
    ".n-ts span{flex:1;padding:var(--s2) 0}",
    "#app .n-ts button{min-height:48px;padding:0 var(--s4);border:0;border-radius:var(--r1);background:none;color:#8fd6ab;font-weight:600}",
    "/* celular e tablet em pé */",
    "@media (max-width:899px) and (orientation:portrait),(max-width:639px){",
    "#app.p-min .n-pn{height:72px;overflow:hidden}",
    "#app.p-full{grid-template-rows:auto 0 minmax(0,1fr) auto}",
    "#app.p-full .n-pn{max-height:none;margin:0;border-radius:0;box-shadow:none}",
    "#app.p-full .n-zm{display:none}}",
    "@media (min-width:640px){#app{--gt:24px}}",
    "/* tablet deitado: painel ao lado */",
    "@media (min-width:900px),(min-width:640px) and (orientation:landscape){",
    "#app{grid-template:auto minmax(0,1fr)/minmax(0,1fr) 400px;grid-template-areas:'hd nv' 'mp pn'}",
    "#app .n-pn{max-height:none;margin:0;border-radius:0;box-shadow:-1px 0 0 var(--bd)}",
    "#app .n-tg{display:none}",
    "#app nav{background:var(--g);box-shadow:none;padding:env(safe-area-inset-top) var(--s2) 0}",
    "#app nav button{color:#d6eadd}",
    "#app nav button[aria-current=true]{color:#fff}",
    "#app nav button[aria-current=true]::after{content:'';position:absolute;left:24px;right:24px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:var(--pl)}",
    "#app nav :focus-visible{outline-color:var(--pl);outline-offset:-4px}",
    ".n-ts{left:calc((100vw - 400px)/2)}}",
    "@media print{#app,#n-volta{display:none!important}}",
    "@media (prefers-reduced-motion:reduce){#app *{transition:none!important;animation:none!important}}",
    "/* telas de apoio: numerar, avisos e editor na mesma linguagem */",
    "html.v2 .num{padding:16px 16px 0}",
    "html.v2 .num h2{margin:0 0 8px;font:700 20px/24px var(--f-sign);letter-spacing:-.01em}",
    "html.v2 .num p{font-size:14px;line-height:20px;margin:0 0 16px}",
    "html.v2 .num label.corte{font-weight:600;margin:0 0 16px}",
    "html.v2 .num input[type=range]{accent-color:#04592B}",
    "html.v2 .num svg{border:0;border-radius:16px;background:#f3f6f4;margin-bottom:16px}",
    "html.v2 .num .nml{gap:12px;min-height:64px}",
    "html.v2 .num .nml input{width:96px;border:1px solid #7d8c84;border-radius:12px;font:600 16px/24px var(--f-body)}",
    "html.v2 .num .pe{gap:8px;padding:12px 0 calc(12px + env(safe-area-inset-bottom))}",
    "html.v2 .num .btn{min-height:48px;border:0;border-radius:12px;background:#e8f3ec;color:#04592B;font:600 16px/20px var(--f-body)}",
    "html.v2 .num .btn.pri{background:#04592B;color:#fff}",
    "html.v2 #avSec{padding:16px 16px 32px;font:400 16px/24px var(--f-body)}",
    "html.v2 #avSec .avh{margin-bottom:16px}html.v2 #avSec .avh h2{font:700 20px/24px var(--f-sign)}",
    "html.v2 #avSec button{border:0;border-radius:12px;background:#e8f3ec;color:#04592B;font:600 14px/20px var(--f-body)}",
    "html.v2 #avSec .avt{gap:4px;padding:4px;border-radius:12px;background:#f3f6f4;margin-bottom:16px}",
    "html.v2 #avSec .avt button{min-height:44px;padding:0 8px;border-radius:8px;background:none;color:#55635b}",
    "html.v2 #avSec .avt .on{background:#fff;color:#04592B;box-shadow:0 1px 2px #14201a29}",
    "html.v2 #avSec .avi{padding:12px 0}",
    "html.v2 #avSec .avm{padding:16px;border:0;border-radius:12px;background:#f3f6f4;font-size:14px;line-height:20px}",
    "html.v2 #avSec input[type=text]{padding:0 16px;border-color:#7d8c84;border-radius:12px;font:400 16px/24px var(--f-body)}",
    "html.v2:not(.novo) .top{background:#04592B;color:#fff;border:0}",
    "html.v2:not(.novo) .top .wrap{height:64px}",
    "html.v2:not(.novo) .top .brand{font:800 20px/24px var(--f-sign);text-transform:uppercase}",
    "html.v2:not(.novo) .top .where,html.v2:not(.novo) .top #solBtn,html.v2:not(.novo) body>nav.nav{display:none!important}",
    "html.v2 .num svg rect{stroke:none}html.v2 .num svg path,html.v2 .num svg polygon,html.v2 .num svg polyline{stroke:#a9b6af}",
    "html.v2:not(.novo) #vMap{padding-top:16px}html.v2:not(.novo) #vMap h1{margin:16px 0 8px;font:700 20px/24px var(--f-sign)}",
    "html.v2:not(.novo) #vMap button{border:0;border-radius:12px;min-height:48px;padding:0 16px;background:#e8f3ec;color:#04592B;font:600 14px/20px var(--f-body)}html.v2:not(.novo) #vMap button.on{background:#04592B;color:#fff}html.v2:not(.novo) #vMap .row,html.v2:not(.novo) #vMap .tabs{gap:8px}html.v2:not(.novo) #vMap .cv{border:0;border-radius:16px}",
    "#n-volta{position:fixed;right:16px;top:calc(8px + env(safe-area-inset-top));z-index:60;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:#fff;color:#04592B;font:600 16px/20px Inter,system-ui,sans-serif}",
    "html.novo #n-volta{display:none}"
  ].join("\n");
  document.head.appendChild(css);

  var IC = {
    mapa: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
    busca: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4", lista: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
    bipar: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M12 8v8M16 8v8",
    mais: "M4 7h16M4 12h16M4 17h16", jornada: "M5 21V4M5 4h12l-2 4 2 4H5", palete: "M3 15h18M3 19h18M5 15v4M12 15v4M19 15v4M6 15V8h12v7", foto: "M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", x: "M6 6l12 12M18 6L6 18", volta: "M15 5l-7 7 7 7", caixa: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", ok: "M5 13l4 4L19 7",
    cima: "M6 14l6-6 6 6", seta: "M9 5l7 7-7 7", sai: "M12 16V4M7 9l5-5 5 5M4 20h16", entra: "M12 4v12M7 11l5 5 5-5M4 20h16", num: "M9 4L7 20M17 4l-2 16M4 9h16M3 15h16", print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z", sol: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1", sino: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", disco: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6", lapis: "M4 20l1-5L16 4l4 4L9 19z"
  };
  function ic(n, t) {
    var s = sv("svg", { width: t || 24, height: t || 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" });
    sv("path", { d: IC[n] }, s); return s;
  }
  function pl(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function m2(n) { return n == null ? "" : String(n).replace(".", ","); }

  /* ---------- dados ---------- */
  function estantes() { return A.S().objs.filter(function (o) { return (o.t === "estante" || (o.t === "pallet" && o.prod)) && o.x > -2; }); }
  function ender(o, l) { return A.short(o) + (l ? "-" + A.nv(o, l) : ""); }
  function pend(o) { return o.itens.some(function (i) { return !i.ok; }); }
  function ddia() {
    /* hoje, mais o que falta de atrasados e sem data; pronto de outro dia sai da lista */
    var hj = new Date().toDateString();
    return A.orders().filter(function (o) { var d = A.diaOff(o); return d === 0 || ((d === -1 || d === null) && (o.feito === hj || !pronto(o))); });
  }
  function pronto(o) { return o.itens.length > 0 && o.itens.every(function (i) { return i.ok; }); }
  function carimba() { A.orders().forEach(function (o) { if (!pronto(o)) delete o.feito; else if (!o.feito) o.feito = new Date().toDateString(); }); A.qsave(); }
  function depois() { return A.orders().filter(function (o) { return A.diaOff(o) === 2; }); }
  function damanha() { return A.orders().filter(function (o) { return A.diaOff(o) === 1; }); }
  function lista() { return S.dia === "m" ? damanha() : S.dia === "d" ? depois() : S.dia === "t" ? A.orders() : ddia(); }
  function grupos(l) {
    var d = A.routeData(l), g = [], sh = {};
    Object.keys(d.gr).forEach(function (k) { var x = d.gr[k]; sh[x.m.o.id] = x.m.o; g.push({ o: x.m.o, l: x.m.l, t: x.m.t, refs: x.refs }); });
    var ord = A.order(Object.keys(sh).map(function (i) { return sh[i]; })).map(function (o) { return o.id; });
    g.sort(function (a, b) { return ord.indexOf(a.o.id) - ord.indexOf(b.o.id) || b.l - a.l; });
    Object.keys(d.ms).forEach(function (k) { g.push({ o: null, refs: d.ms[k].refs }); });
    g.forEach(function (x) {
      x.nome = x.refs[0].it.nome; x.cod = x.refs[0].it.cod || x.refs[0].it.sku || "";
      x.ok = x.refs.every(function (r) { return r.it.ok; });
      x.qtd = x.refs.reduce(function (a, r) { return a + (!x.ok && r.it.ok ? 0 : +r.it.qtd || 0); }, 0); /* só o que falta pegar */
    });
    return g;
  }
  /* devolve como desfazer, sem mexer no que já estava pego */
  function marca(g, v) { var an = g.refs.map(function (r) { return [r.it, r.it.ok, r.it.falta]; }); g.refs.forEach(function (r) { r.it.ok = v; r.it.falta = 0; }); carimba(); selo(); return function () { an.forEach(function (x) { x[0].ok = x[1]; x[0].falta = x[2]; }); carimba(); selo(); }; }
  /* preco de venda do Omie (precos.json: codigo -> [preco, foto]) */
  var PR = null; (function () { try { fetch("precos.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { PR = j; if (atual && /^(busca|produto|estante)$/.test(atual.v)) ir(atual.v, atual.d, true); } }, function () {}); } catch (e) {} })();
  function prDe(c) { if (!PR || !c) return null; var v = PR[c]; if (v) return v; var k = A.an(c); for (var x in PR) if (A.an(x) === k) return PR[x]; return null; }
  function preco(c) { var v = prDe(c); return v && v[0] ? "R$ " + v[0].toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+,)/g, ".") : ""; }
  function fotoWeb(c) { var v = prDe(c); return v && v[1] ? "https://http2.mlstatic.com/" + v[1] + "-F.jpg" : ""; }
  function omie(c) { var e = c && window.VEstoque ? window.VEstoque.get(c) : null; return e ? "Omie " + m2(e.disponivel) : ""; }
  function nomeN(o, l) { return tipoN(o) + ", nível " + A.nv(o, l) + (l === 1 ? ", o de baixo" : l === (o.lv || 1) ? ", o de cima" : ""); }
  var ALI = "vimad-eans-v1";
  function alias() { try { return JSON.parse(localStorage.getItem(ALI)) || {}; } catch (e) { return {}; } }
  /* mesma chave para unidade, caixa e etiqueta GS1 */
  function chaveC(c) { return A.miolo(c) || A.an(c); }
  var FAL = "vimad-eans-falta";
  function faltam() { try { return JSON.parse(localStorage.getItem(FAL)) || {}; } catch (e) { return {}; } }
  function anota(c, achou) { var f = faltam(), k = A.gtin(c) || String(c).trim(); if (achou) delete f[k]; else f[k] = (f[k] || 0) + 1; try { localStorage.setItem(FAL, JSON.stringify(f)); } catch (e) {} }
  function esquece(c) { var a = alias(); delete a[chaveC(c)]; delete a[A.an(c)]; delete a[c]; try { localStorage.setItem(ALI, JSON.stringify(a)); } catch (e) {} aviso("Código esquecido."); }
  function doCodigo(c) {
    var z = alias(), a = z[chaveC(c)] || z[A.an(c)], L = A.catAll();
    var r = A.scanLook(c); if (r.one && !r.web) return { p: r.one, l: [] };
    if (a) { var f = L.filter(function (p) { return p.c === a || p.d === a; })[0]; if (f) return { p: f, l: [] }; }
    return { p: r.one, l: r.list, web: r.web };
  }
  window.VSabe = function (c) { return !!doCodigo(c).p; };
  function lugares(p) {
    var w = A.whereIs(p, p.c); if (w.length) return w;
    var m = A.matchItem({ cod: p.c, sku: "", nome: p.d }); return m ? [m] : [];
  }

  /* ---------- estrutura ---------- */
  var S = { v: "inicio", hist: [], on: null, alvo: null, pos: null, path: null, dia: "h", modo: "lugar", tudo: null, put: null, nv: null, d3: localStorage.getItem("vimad-mapa-3d") === "1" };
  var cam = null, app = h("div", { id: "app" }), busca, limpa, sc = h("div", { "class": "n-sc" }), titulo = h("h2"), corpo = h("div", { "class": "n-bd2" }), pe = h("div", { "class": "n-ft" }), bVolta, bTudo, b3d, bGira, bAlt, abas = {}, sl;
  busca = h("input", { type: "search", inputmode: "search", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Nome ou código", "aria-label": "Buscar produto" });
  limpa = h("button", { type: "button", "aria-label": "Limpar busca", hidden: "", onclick: function () { busca.value = ""; limpa.hidden = true; ir("inicio"); } }, [ic("x", 20)]);
  bTudo = h("button", { type: "button", onclick: function () { S.tudo = !S.tudo; mapa(); foca(); } });
  b3d = h("button", { type: "button", text: "3D", "aria-label": "Mapa em 3D", onclick: function () { S.d3 = !S.d3; try { localStorage.setItem("vimad-mapa-3d", S.d3 ? "1" : "0"); } catch (e) {} mapa(); foca(true); } });
  bGira = h("button", { type: "button", text: "Girar", "aria-label": "Girar o mapa", onclick: function () { window.V3.gira(); } });
  bVolta = h("button", { "class": "n-ib", type: "button", "aria-label": "Voltar", onclick: function () { volta(); } }, [ic("volta")]);
  bAlt = h("button", { "class": "n-ib n-tg", type: "button", "aria-label": "Mostrar mais mapa ou mais painel", onclick: function () { tam(app.classList.contains("p-min") ? "half" : app.classList.contains("p-full") ? "half" : "min"); setTimeout(function () { mapa(); foca(); }, 30); } }, [ic("cima")]);
  function aba(id, nome, icone, fn) { return (abas[id] = h("button", { type: "button", onclick: fn }, [ic(icone, 26), nome])); }
  app.appendChild(h("header", null, [h("div", { "class": "n-logo", text: "VIMAD" }), h("div", { "class": "n-bus" }, [ic("busca"), busca, limpa])]));
  app.appendChild(h("div", { "class": "n-mp" }, [sc, h("div", { "class": "n-zm" }, [bGira, bTudo, b3d])]));
  app.appendChild(h("section", { "class": "n-pn", "aria-label": "Painel" }, [h("div", { "class": "n-hd" }, [bVolta, titulo, bAlt]), corpo, pe]));
  app.appendChild(h("nav", { "aria-label": "Menu" }, [
    aba("inicio", "Mapa", "mapa", function () { busca.value = ""; limpa.hidden = true; ir("inicio"); }), aba("separar", "Separar", "lista", function () { ir("separar"); }),
    aba("bipar", "Bipar", "bipar", function () { ir("bipar"); }), aba("mais", "Mais", "mais", function () { ir("mais"); })]));
  sl = h("span", { "class": "n-bd", hidden: "" }); abas.separar.appendChild(sl);
  document.body.appendChild(app);
  document.body.appendChild(h("button", { id: "n-volta", type: "button", text: "Voltar ao app", onclick: function () { raiz.classList.add("novo"); A.go("Queue"); ir("inicio"); } }));
  raiz.classList.add("novo", "v2");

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
    V = { dt: dt, k: k, P: dt ? function (x, y) { return [y1 - y, x - x0]; } : function (x, y) { return [x - x0, y - y0]; }, W: dt ? function (a, b) { return [b + x0, y1 - a]; } : function (a, b) { return [a + x0, b + y0]; } };
    function R(o) { var a = V.P(o.x, o.y), b = V.P(o.x + o.w, o.y + o.h); return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.max(0.1, Math.abs(a[0] - b[0])), h: Math.max(0.1, Math.abs(a[1] - b[1])) }; }
    V.R = R;
    var vw = dt ? L : W, vh = dt ? W : L;
    var rota = {};
    if (S.v === "separar" || S.v === "guia") grupos(lista()).forEach(function (x) { if (x.o && !x.ok) (rota[x.o.id] = rota[x.o.id] || {})[x.l] = 1; });
    b3d.setAttribute("aria-pressed", S.d3 ? "true" : "false"); bGira.hidden = !S.d3;
    if (S.d3 && window.V3) {
      cancelAnimationFrame(rf); bTudo.hidden = false; bTudo.textContent = S.tudo ? "Aproximar" : "Ver tudo";
      var ob = s.objs.filter(function (o) { return o.t !== "estante" && o.t !== "rotulo" && o.t !== "foto" && o.t !== "porta" && o.x >= -2 && o.n !== "Entrada"; });
      window.V3.mostra(sc, { est: es, chao: s.outline, salas: ob.filter(function (o) { return o.t === "area" || o.t === "sala"; }), obs: ob.filter(function (o) { return o.t !== "area" && o.t !== "sala"; }), gate: A.GATE, on: S.on, nv: S.nv, rota: rota, path: S.path, tudo: S.tudo, deitado: dt, sol: raiz.classList.contains("sol"), nome: A.short, nvn: A.nv, toque: tocou });
      return;
    }
    if (window.V3) window.V3.para();
    var g = sv("svg", { viewBox: "0 0 " + vw + " " + vh, width: Math.floor(vw * k), height: Math.floor(vh * k), role: "group", "aria-label": "Mapa do depósito" });
    sv("path", { d: "M" + s.outline.map(function (p) { return V.P(p[0], p[1]).join(" "); }).join("L") + "Z", "class": "m-ch" }, g);
    s.objs.forEach(function (o) {
      if (o.t === "estante" || o.t === "rotulo" || o.t === "foto" || o.x < -2) return;
      var r = R(o), sala = o.t === "area" || o.t === "sala";
      if (o.n === "Entrada") return;
      sv("rect", { x: r.x, y: r.y, width: r.w, height: r.h, rx: 0.08, "class": sala ? "m-rm" : "m-ob" + (o.t === "pallet" && S.v === "pallets" ? " m-pc" : "") }, g);
      if (sala && r.w > 1.5) { var t = sv("text", { x: r.x + r.w / 2, y: r.y + r.h / 2 + 0.1, "class": "m-tx" }, g); t.textContent = o.n; if (r.w < o.n.length * 0.2) t.setAttribute("transform", "rotate(-90 " + (r.x + r.w / 2) + " " + (r.y + r.h / 2) + ")"); }
    });
    es.forEach(function (o) {
      var r = R(o), c = A.short(o), cheio = (o.prod || []).some(function (a) { return a && a.length; }), on = S.on === o.id;
      var e = sv("g", { "class": "m-es" + (ePal(o) ? " pa" : "") + (cheio ? "" : " vz") + (rota[o.id] ? " rt" : "") + (on ? " on" : ""), role: "button", "aria-label": o.n }, g);
      sv("rect", { x: r.x + 0.02, y: r.y + 0.02, width: r.w - 0.04, height: r.h - 0.04, rx: 0.1 }, e);
      var pe1 = r.h > r.w * 1.3, lg = pe1 ? r.h : r.w, cu = pe1 ? r.w : r.h, fs = Math.min(0.46, cu * 0.8, lg / (c.length * 0.72)), mx = r.x + r.w / 2, my = r.y + r.h / 2, t = sv("text", { x: mx, y: my + fs * 0.36, "font-size": fs }, e);
      if (pe1 && r.w < c.length * 0.32) t.setAttribute("transform", "rotate(-90 " + mx + " " + my + ")"); else if (pe1) t.setAttribute("font-size", Math.min(0.46, r.w / (c.length * 0.72)));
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
      if (S.v === "pallets" && S.palNovo) { var wc = V.W(px, py), np = palCria(wc[0], wc[1]); S.palNovo = false; S.hist = []; ir("estante", { o: np, l: 1 }); aviso(np.n + " criado.", function () { palTira(np); ir("pallets", null, true); }); return; }
      if (S.v === "pallets" && !me) { var mp = null, mq = Math.max(0.5, 24 / k); palLivres().forEach(function (o) { var r = R(o), d2 = Math.hypot(Math.max(r.x - px, 0, px - r.x - r.w), Math.max(r.y - py, 0, py - r.y - r.h)); if (d2 < mq) { mq = d2; mp = o; } }); if (mp) { var u0 = palUsa(mp); ir("estante", { o: mp, l: 1 }); aviso(mp.n + " agora é o lugar " + A.short(mp) + ".", function () { u0(); ir("pallets", null, true); }); return; } }
      if (me) tocou(me);
    };
    sc.replaceChildren(g); bTudo.textContent = S.tudo ? "Aproximar" : "Ver tudo"; bTudo.hidden = Math.abs(fit - perto) < 2;
  }
  function rolaPara(x, y) { var p = V.P(x, y), g = sc.firstChild; if (!g) return; sc.scrollTo({ left: p[0] * V.k - sc.clientWidth / 2, top: p[1] * V.k - sc.clientHeight / 2 + (largo() ? 0 : 10), behavior: "auto" }); }
  function foca(ja) {
    if (S.d3 && window.V3) { window.V3.foca(ja === true); return; }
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
      var d = calmo ? T : Math.max(0, Math.min(T, (n - t0) / dur * T));
      for (i = 1; i < p.length - 1 && L[i] < d; i++);
      var f = L[i] > L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0, a = p[i - 1], b = p[i] || a, c = V.P(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
      V.me.setAttribute("cx", c[0]); V.me.setAttribute("cy", c[1]); if (d < T) rf = requestAnimationFrame(q);
    })(t0);
  }
  function tocou(o) { if (S.put && S.v === "guardar") { S.put.o = o; S.put.l = null; ir("guardar", null, true); } else ir("estante", { o: o }); }

  /* ---------- telas ---------- */
  var TELAS = {}, atual = null;
  function para() { if (cam) { cam.stop(); cam = null; } }
  function ir(v, d, troca) {
    para(); if (tE) { tE.remove(); tE = null; } if (!troca && atual && v !== "inicio") S.hist.push(atual); if (v === "inicio") { S.hist = []; S.put = null; }
    atual = { v: v, d: d || {} }; S.v = v; S.palNovo = false; S.on = null; S.nv = null; S.path = null; pe.replaceChildren();
    if (v === "busca") { if (busca.value.trim() !== d.q) busca.value = d.q; } else busca.value = ""; limpa.hidden = !busca.value; corpo.replaceChildren(); corpo.scrollTop = 0;
    var r = TELAS[v](atual.d) || {};
    titulo.replaceChildren(document.createTextNode(r.t || "")); if (r.s) titulo.appendChild(h("small", { text: r.s }));
    bVolta.hidden = v === "inicio"; tam(r.tam || "half");
    var g = { inicio: "inicio", separar: "separar", guia: "separar", bipar: "bipar", mais: "mais", importar: "mais", codigos: "mais" }[v] || "inicio";
    Object.keys(abas).forEach(function (k) { abas[k].setAttribute("aria-current", k === g ? "true" : "false"); });
    selo(); mapa(); foca();
  }
  function volta() { var a = S.hist.pop(); if (!a) { ir("inicio"); return; } ir(a.v, a.d, true); }
  function bt(t, fn, c) { return h("button", { "class": "n-b" + (c ? " " + c : ""), type: "button", text: t, onclick: fn }); }
  function acao(icone, t, s, fn, pri) { return h("button", { "class": "n-go" + (pri ? " pri" : ""), type: "button", onclick: fn }, [h("i", null, [ic(icone)]), h("span", null, [h("b", { text: t }), s ? h("small", { text: s }) : null]), ic("seta", 20)]); }
  function linha(o, l, nome, sub, fn, cod) { return h("button", { "class": "n-it", type: "button", onclick: fn }, [h("span", { "class": "n-pl" + (o ? "" : " no"), text: o ? ender(o, l) : "Sem lugar" }), h("span", { "class": "t" }, [nome, sub ? h("small", { text: sub }) : null]), cod !== undefined ? foto(chaveF(nome, cod), "n-fo", fotoWeb(cod)) : null]); }
  function junta(a) { return a.filter(Boolean).join(" · "); }

  TELAS.inicio = function () {
    var g = grupos(ddia()), f = g.filter(function (x) { return !x.ok; }), am = damanha();
    if (f.length) corpo.appendChild(acao("lista", "Separar pedidos", "Faltam " + pl(f.length, "produto", "produtos") + " de " + g.length, function () { S.dia = "h"; ir("separar"); }, true));
    else if (am.length) corpo.appendChild(acao("lista", "Separar os de amanhã", pl(am.length, "pedido", "pedidos"), function () { S.dia = "m"; ir("separar"); }, true));
    else corpo.appendChild(acao("entra", "Trazer os pedidos de hoje", "Cole a lista ou abra o arquivo", function () { ir("importar"); }, true));
    corpo.appendChild(h("div", { "class": "n-gr" }, [acao("bipar", "Bipar um produto", "Mostra o que é e onde fica", function () { ir("bipar"); }), acao("caixa", "Guardar produto", "Escolha a estante, o nível e as caixas", function () { S.put = {}; ir("guardar"); })]));
    var jc = jConta(jLe()); corpo.appendChild(acao("jornada", "Registrar estantes", jc.f ? jc.f + " de " + jc.t + " níveis prontos" : "Estante por estante, nível por nível", function () { ir("jornada", { ir: 1 }); }));
    return { t: "O que você vai fazer?", s: "Ou toque numa estante para ver o que tem nela" };
  };

  TELAS.busca = function (d) {
    var q = d.q, m = noNome(q, A.find(q)), ls = h("div", { "class": "n-ls" }), vistos = {};
    m.slice(0, 40).forEach(function (x) { vistos[x.o.id + ":" + x.l + ":" + x.t] = 1; ls.appendChild(linhaItem(x)); });
    corpo.appendChild(ls);
    A.catLoad(function () {
      if (atual.d !== d) return;
      A.catFind(q, 20, true).forEach(function (p) {
        var w = lugares(p);
        if (!w.length) ls.appendChild(linha(null, 0, p.d, junta([preco(p.c), p.c, omie(p.c)]), function () { ir("produto", { p: p }); }, p.c));
        else w.forEach(function (x) { var k = x.o.id + ":" + x.l + ":" + x.t; if (!vistos[k]) { vistos[k] = 1; ls.insertBefore(linhaItem(x), ls.querySelector(".no") ? ls.querySelector(".no").parentNode : null); } });
      });
      if (!ls.firstChild) { corpo.appendChild(h("p", { "class": "n-mt", text: "Nada parecido com “" + q + "”. Tente só uma parte do nome ou o código." })); corpo.appendChild(bt("Bipar o produto", function () { ir("bipar"); })); }
    });
    return { t: "Resultado da busca", tam: "full" };
  };
  function linhaItem(x) { var p = VM.pp(x.t); return linha(x.o, x.l, p.nome, junta([preco(p.cod), p.cod, VM.ql(p), omie(p.cod)]), function () { ir("produto", { p: { d: p.nome, c: p.cod }, x: x }); }, p.cod || ""); }
  /* busca: primeiro quem tem o texto no nome, depois quem so bate no codigo */
  function noNome(q, m) { var ws = String(q).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/).filter(Boolean); function n(x) { var t = VM.pp(x.t).nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); return ws.every(function (w) { return t.indexOf(w) >= 0; }) ? 0 : 1; } return m.map(function (x, i) { return [n(x), i, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (a) { return a[2]; }); }

  function caminho(o) { var r = G._caminho(A.S(), S.pos && S.v === "guia" ? S.pos : [A.GATE.x, A.GATE.y - 0.2], o), m = 0; for (var i = 1; i < r.p.length; i++) m += Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]); return { p: r.p, ok: r.ok, m: Math.max(1, Math.round(m)) }; }
  function pos(l, n) { return n < 2 ? "" : l === n ? "em cima" : l === 1 ? "embaixo" : ""; }
  /* a estante vista de frente, com o nível certo em amarelo */
  function frente(o, l) {
    var n = Math.max(1, o.lv || 1), f = h("div", { "class": "n-fr", role: "img", "aria-label": nomeN(o, l) });
    for (var i = n; i >= 1; i--) f.appendChild(h("div", { "class": i === l ? "on" : "" }, [h("b", { text: A.nv(o, i) }), h("span", { text: i === l ? "Está aqui" + (pos(i, n) ? ", " + pos(i, n) : "") : pos(i, n) })]));
    return f;
  }
  TELAS.produto = function (d) {
    var p = d.p, w = lugares(p), x = w[0];
    if (d.x && d.x.o.prod && (d.x.o.prod[d.x.l - 1] || []).indexOf(d.x.t) >= 0) { x = d.x; w = [x].concat(w.filter(function (y) { return !(y.o.id === x.o.id && y.l === x.l && y.t === x.t); })); }
    if (!x) {
      corpo.appendChild(h("p", { "class": "n-al", text: "Ainda não tem lugar no mapa. Se achou o produto, guarde aqui e da próxima vez o app mostra onde está." }));
      if (preco(p.c)) corpo.appendChild(h("p", { "class": "n-pr", text: preco(p.c) }));
      corpo.appendChild(h("p", { "class": "n-mt", text: junta([p.c ? "Código " + p.c : "", omie(p.c)]) }));
      corpo.appendChild(foto(chaveF(p.d, p.c), "n-fg", fotoWeb(p.c)));
      pe.appendChild(bt("Definir o lugar", function () { S.put = { p: p }; ir("guardar"); }, "pri"));
      return { t: p.d };
    }
    S.on = x.o.id; S.nv = x.l; var i = VM.pp(x.t), c = caminho(x.o); S.path = c.p;
    corpo.appendChild(h("div", { "class": "n-rw" }, [h("div", { "class": "n-pl xl", text: ender(x.o, x.l) }), h("p", { "class": "n-mt", text: "uns " + c.m + " m da entrada" })]));
    if (preco(i.cod)) corpo.appendChild(h("p", { "class": "n-pr", text: preco(i.cod) }));
    var inf = junta([i.cod ? "Código " + i.cod : "", VM.ql(i), omie(i.cod)]); if (inf) corpo.appendChild(h("p", { "class": "n-mt", text: inf }));
    corpo.appendChild(foto(chaveF(i.nome, i.cod), "n-fg", fotoWeb(i.cod)));
    corpo.appendChild(frente(x.o, x.l));
    if (w.length > 1) { corpo.appendChild(h("p", { "class": "n-h", text: "Também está em" })); var ls = h("div", { "class": "n-ls" }); w.slice(1).forEach(function (y) { ls.appendChild(linhaItem(y)); }); corpo.appendChild(ls); }
    pe.appendChild(bt("Quantidade", function () { ir("editar", { o: x.o, l: x.l, t: x.t }); }));
    pe.appendChild(bt("Ver estante", function () { ir("estante", { o: x.o, l: x.l }); }, "pri"));
    return { t: i.nome };
  };

  TELAS.estante = function (d) {
    var o = d.o, n = Math.max(1, o.lv || 1), rk = h("div", { "class": "n-rk" }), tot = 0; S.on = o.id; S.nv = d.l || null;
    for (var l = n; l >= 1; l--) (function (l) {
      var a = (o.prod && o.prod[l - 1]) || [], c = h("div"); tot += a.length;
      c.appendChild(foto(chaveN(o, l), "n-fn")); a.forEach(function (t) { var p = VM.pp(t); c.appendChild(h("button", { "class": "n-it", type: "button", onclick: function () { ir("editar", { o: o, l: l, t: t }); } }, [foto(chaveF(p.nome, p.cod), "n-fo", fotoWeb(p.cod)), h("span", { "class": "t" }, [p.nome, h("small", { text: junta([preco(p.cod), p.cod, VM.ql(p), omie(p.cod)]) })]), ic("lapis", 18)])); });
      if (!a.length) c.appendChild(h("div", { "class": "vz", text: "Vazio" }));
      rk.appendChild(h("div", { "class": "n-lv" + (d.l === l ? " on" : "") }, [h("b", { text: A.nv(o, l) }), c]));
    })(l);
    corpo.appendChild(rk);
    if (d.l) setTimeout(function () { var e = rk.querySelector(".on"); if (e && atual.d === d) corpo.scrollTop = Math.max(0, e.offsetTop - corpo.offsetTop - 8); }, 40);
    if (ePal(o) && !tot) pe.appendChild(bt("Tirar pallet", function () { var u = palTira(o); ir("pallets", null, true); aviso(o.n + " saiu do mapa.", function () { if (u) u(); ir("estante", { o: o, l: 1 }, true); }); }, "red"));
    else pe.appendChild(bt("Registrar", function () { jVai(o, d.l || primeiroLivre(o)); ir("jornada"); }));
    pe.appendChild(bt("Guardar aqui", function () { S.put = { o: o, l: d.l || null }; ir("guardar"); }, "pri"));
    return { t: tipoN(o), s: tot ? pl(tot, "produto", "produtos") + " em " + pl(n, "nível", "níveis") : "Nada mapeado ainda", tam: "half" };
  };

  function passador(t, v, muda) {
    var i = h("input", { type: "text", inputmode: "numeric", "aria-label": t }); i.value = v == null ? "" : v;
    function p(x) { x = x === "" || isNaN(x) ? null : Math.max(0, x); i.value = x == null ? "" : x; muda(x); }
    i.oninput = function () { var x = i.value.replace(/\D/g, ""); muda(x === "" ? null : +x); };
    return h("div", { "class": "n-st" }, [h("span", { text: t }), h("span", null, [h("button", { type: "button", "aria-label": "Menos " + t, text: "−", onclick: function () { p((parseInt(i.value, 10) || 0) - 1); } }), i, h("button", { type: "button", "aria-label": "Mais " + t, text: "+", onclick: function () { p((parseInt(i.value, 10) || 0) + 1); } })])]);
  }
  function qtds(q, mudou) { return [["Caixas", "cx"], ["Unidades por caixa", "upc"], ["Unidades soltas", "sol"]].map(function (x) { return passador(x[0], q[x[1]], function (v) { q[x[1]] = v; if (mudou) mudou(); }); }); }
  function poe(o, l, t, em) { if (!o.prod) o.prod = []; while (o.prod.length < l) o.prod.push([]); var a = o.prod[l - 1] || (o.prod[l - 1] = []); if (em == null) a.push(t); else a.splice(em, 0, t); }
  function tira(o, l, t) { var a = o.prod[l - 1], i = a.indexOf(t); if (i >= 0) a.splice(i, 1); return i; }

  TELAS.editar = function (d) {
    var p = VM.pp(d.t); S.on = d.o.id; S.nv = d.l;
    var fe = foto(chaveF(p.nome, p.cod), "n-fg"); corpo.appendChild(fe);
    qtds(p).forEach(function (e) { corpo.appendChild(e); });
    corpo.appendChild(btFoto(chaveF(p.nome, p.cod), "Foto do produto", 640, function () { var n2 = foto(chaveF(p.nome, p.cod), "n-fg"); fe.replaceWith(n2); fe = n2; }));
    if (omie(p.cod)) corpo.appendChild(h("p", { "class": "n-mt", text: "No " + omie(p.cod) + " unidades" }));
    corpo.appendChild(bt("Mudar de lugar", function () { S.put = { p: { d: p.nome, c: p.cod }, cx: p.cx, upc: p.upc, sol: p.sol, de: d }; ir("guardar"); }));
    corpo.appendChild(bt("Tirar desta estante", function () { var i = tira(d.o, d.l, d.t); VM.save(); volta(); aviso("Tirado da " + ender(d.o, d.l) + ".", function () { poe(d.o, d.l, d.t, i); VM.save(); ir("estante", { o: d.o, l: d.l }, true); }); }, "red"));
    pe.appendChild(bt("Salvar", function () { var i = tira(d.o, d.l, d.t), nt = VM.fp({ nome: p.nome, cod: p.cod, cx: p.cx, upc: p.upc, sol: p.sol }), an = S.hist[S.hist.length - 1]; poe(d.o, d.l, nt, i < 0 ? null : i); VM.save(); if (an && an.d.x && an.d.x.t === d.t) an.d.x.t = nt; d.t = nt; volta(); aviso("Quantidade salva."); }, "pri"));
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
    S.on = u.o.id; S.nv = u.l || null;
    if (!u.l) {
      var rk = h("div", { "class": "n-rk" }), n = Math.max(1, u.o.lv || 1);
      for (var l = n; l >= 1; l--) (function (l) { var a = (u.o.prod && u.o.prod[l - 1]) || []; rk.appendChild(h("button", { "class": "n-lv", type: "button", "aria-label": "Nível " + A.nv(u.o, l), onclick: function () { u.l = l; ir("guardar", null, true); } }, [h("b", { text: A.nv(u.o, l) }), h("div", { "class": "vz" }, [pos(l, n) ? h("b", { text: pos(l, n) === "em cima" ? "Em cima. " : "Embaixo. " }) : null, a.length ? a.map(function (t) { return VM.pp(t).nome; }).join(", ") : "Vazio"])])); })(l);
      corpo.appendChild(rk); pe.appendChild(bt("Trocar estante", function () { u.o = null; ir("guardar", null, true); }));
      return { t: "Em qual nível?", s: tipoN(u.o) + ". " + u.p.d };
    }
    corpo.appendChild(h("div", { "class": "n-pl xl", text: ender(u.o, u.l) }));
    var som = h("p", { "class": "n-un", "aria-live": "polite" });
    function soma() { var q = (u.cx || 0) * (u.upc || 0) + (u.sol || 0); som.textContent = u.cx && u.upc == null ? "Falta dizer quantas vêm em cada caixa" : q ? "Total: " + pl(q, "unidade", "unidades") : "Pode guardar sem contar"; som.className = q && !(u.cx && u.upc == null) ? "n-un" : "n-mt"; }
    qtds(u, soma).forEach(function (e) { corpo.appendChild(e); }); corpo.appendChild(som); soma();
    pe.appendChild(bt("Trocar nível", function () { u.l = null; ir("guardar", null, true); }));
    pe.appendChild(bt("Guardar", function () {
      var ant = JSON.stringify(u.o.prod || []), de = u.de, antD = de ? JSON.stringify(de.o.prod) : null;
      if (de) tira(de.o, de.l, de.t);
      var a = (u.o.prod && u.o.prod[u.l - 1]) || [], igual = a.filter(function (t) { var q = VM.pp(t); if (u.cx && q.cx && u.upc != null && q.upc != null && u.upc !== q.upc) return false; return u.p.c ? A.an(q.cod) === A.an(u.p.c) : q.nome === u.p.d; })[0], q = { nome: u.p.d, cod: u.p.c || "", cx: u.cx, upc: u.upc, sol: u.sol };
      if (igual) { var v = VM.pp(igual); q.cx = v.cx == null && u.cx == null ? null : (v.cx || 0) + (u.cx || 0); q.sol = (v.sol || 0) + (u.sol || 0) || null; if (q.upc == null) q.upc = v.upc; tira(u.o, u.l, igual); }
      poe(u.o, u.l, VM.fp(q)); VM.save(); A.beep();
      var o = u.o, l = u.l, sep = u.sep; S.put = null; S.hist = []; if (sep) ir("separar", null, true); else ir("estante", { o: o, l: l }, true);
      aviso((igual ? "Somado em " : "Guardado em ") + ender(o, l) + ".", function () { if (de) de.o.prod = JSON.parse(antD); if (!de || de.o !== o) o.prod = JSON.parse(ant); VM.save(); ir("estante", { o: o, l: l }, true); });
    }, "pri"));
    return { t: "Quantas caixas?", s: u.p.d };
  };

  /* câmera e busca manual juntas */
  function camera(fn) {
    var c = h("div", { "class": "svcam" }), cx = h("div", { "class": "n-cam" }, [c]); corpo.insertBefore(cx, corpo.firstChild); cam = A.camStart(c, function (x) { A.beep(); fn(x); });
    var m = c.querySelector(".svst"), ve = function () { cx.classList.toggle("sem", /bloqueada|Não achei câmera|não libera|Não consegui|Sem internet/.test(m.textContent)); }; if (m) { new MutationObserver(ve).observe(m, { childList: true, characterData: true, subtree: true }); ve(); }
  }
  function acharOuBipar(pega, lido, rot) {
    var out = h("div", { "class": "n-ls" }), i = h("input", { "class": "n-tx", type: "search", placeholder: "Ou digite o nome ou o código", "aria-label": "Nome ou código do produto", autocomplete: "off" }), t = 0;
    function mostra(l, dica) { out.replaceChildren(); if (dica) out.appendChild(h("p", { "class": "n-mt", text: dica })); l.forEach(function (p) { var w = lugares(p)[0]; out.appendChild(linha(w && w.o, w && w.l, p.d, p.c, function () { pega(p); })); }); }
    function codigo(c) {
      A.catLoad(function () {
        var x = A.locFrom(c); if (x) { if (rot) rot(x); else ir("estante", { o: x.o, l: x.l }); return; }
        var r = doCodigo(c); delete i.dataset.novo; if (r.p) { pega(r.p); return; }
        if (r.l && r.l.length) { i.dataset.novo = c; mostra(r.l, (r.web ? "Nas lojas, o " + c + " é: " + r.web + ". Qual destes é ele no seu cadastro?" : "Qual destes é o " + c + "?") + " Toque no certo e o app lembra. Se não for nenhum, digite o nome acima."); return; }
        anota(c); i.dataset.novo = c;
        out.replaceChildren(h("p", { "class": "n-al", text: "O código " + c + " não está no cadastro do Omie. " + (r.web ? "Nas lojas, ele é: " + r.web + ". " : "") + "Digite o nome do produto acima e toque nele: o app aprende esse código." })); i.focus();
      });
    }
    var ped = pega; pega = function (p) { if (i.dataset.novo) { var a = alias(); a[chaveC(i.dataset.novo)] = p.c || p.d; try { localStorage.setItem(ALI, JSON.stringify(a)); } catch (e) {} var cn = i.dataset.novo; anota(cn, true); delete i.dataset.novo; ped(p); aviso("Código aprendido para este produto.", function () { esquece(cn); }); return; } ped(p); };
    i.oninput = function () { clearTimeout(t); t = setTimeout(function () { var q = i.value.trim(); if (q.length < 2) { out.replaceChildren(); return; } A.catLoad(function () { mostra(A.catFind(q, 8)); }); }, 120); };
    i.onkeydown = function (e) { if (e.key === "Enter" && /^(\d{6,}|VM\/.+)$/i.test(i.value.trim())) { var c = i.value.trim(); i.value = ""; codigo(c); } };
    corpo.appendChild(i); corpo.appendChild(out);
    if (A.photoBox) corpo.appendChild(h("div", { "class": "n-foto" }, [A.photoBox(function (p) { pega(p); })]));
    camera(codigo); if (lido) codigo(lido);
  }
  TELAS.bipar = function (d) { acharOuBipar(function (p) { ir("produto", { p: p }); }, d.c); return { t: "Aponte para o código", tam: "full" }; };

  TELAS.separar = function () {
    var am = damanha(), dp = depois(), seg = h("div", { "class": "n-sg", role: "group", "aria-label": "Qual dia" });
    if ((S.dia === "m" && !am.length) || (S.dia === "d" && !dp.length)) S.dia = "h";
    var L = lista(), g = grupos(L), ok = g.filter(function (x) { return x.ok; }).length;
    if (am.length || dp.length) { [["h", "Hoje"], am.length ? ["m", "Amanhã (" + am.length + ")"] : null, dp.length ? ["d", "Depois (" + dp.length + ")"] : null].filter(Boolean).forEach(function (x) { seg.appendChild(h("button", { type: "button", "aria-pressed": S.dia === x[0] ? "true" : "false", text: x[1], onclick: function () { S.dia = x[0]; ir("separar", null, true); } })); }); corpo.appendChild(seg); }
    if (!g.length) {
      corpo.appendChild(h("p", { "class": "n-mt", text: "Nenhum pedido para separar. Traga a lista do Mercado Livre." }));
      pe.appendChild(bt("Trazer pedidos", function () { ir("importar"); }, "pri")); return { t: "Separar pedidos" };
    }
    var bar = h("i"); bar.style.transform = "scaleX(" + ok / g.length + ")";
    var ped = S.modo === "pedido";
    corpo.appendChild(h("div", { "class": "n-rw" }, [h("div", { "class": "n-pr", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": g.length, "aria-valuenow": ok, "aria-label": "Produtos separados" }, [bar]), h("button", { "class": "n-lk", type: "button", text: ped ? "Ver por estante" : "Ver por pedido", onclick: function () { S.modo = ped ? "lugar" : "pedido"; ir("separar", null, true); } })]));
    var ls = h("div", { "class": "n-ls" }), top = function () { var y = corpo.scrollTop; ir("separar", null, true); corpo.scrollTop = y; };
    function item(o, l, nome, sub, qtd, feito, muda, abre) {
      return h("div", { "class": "n-it" + (feito ? " ok" : "") }, [h("button", { "class": "n-pl" + (o ? "" : " no"), type: "button", style: "border:0", "aria-label": o ? "Ver " + ender(o, l) + " no mapa" : "Definir lugar", text: o ? ender(o, l) : "Definir lugar", onclick: abre }), h("span", { "class": "t" }, [nome, sub ? h("small", { text: sub }) : null]), h("span", { "class": "n-qt", text: qtd }), h("button", { "class": "n-ck", type: "button", role: "checkbox", "aria-checked": feito ? "true" : "false", "aria-label": "Peguei " + nome, onclick: muda }, [ic("ok", 28)])]);
    }
    if (S.modo === "lugar") g = g.filter(function (x) { return !x.ok; }).concat(g.filter(function (x) { return x.ok; }));
    if (S.modo === "lugar") g.forEach(function (x, n) {
      if (x.ok && (!n || !g[n - 1].ok)) ls.appendChild(h("p", { "class": "n-h", text: "Já separado" }));
      else if (!x.ok && !x.o && (!n || g[n - 1].o)) ls.appendChild(h("p", { "class": "n-h", text: "Sem lugar no mapa" }));
      ls.appendChild(item(x.o, x.l, x.nome, junta([!x.ok && x.refs.some(function (r) { return r.it.falta; }) ? "Não achado" : "", x.refs.length > 1 ? pl(x.refs.length, "pedido", "pedidos") : ""]), x.qtd, x.ok, function () { marca(x, !x.ok); top(); }, function () { if (x.o) ir("guia", { g: x, o: x.o, l: x.l, nome: x.nome, qtd: x.qtd }); else { S.put = { p: { d: x.nome, c: x.cod }, sep: 1 }; ir("guardar"); } }));
    });
    else L.forEach(function (o) {
      ls.appendChild(h("p", { "class": "n-h", text: junta([o.comprador || "Venda " + o.venda, o.comprador ? "venda " + o.venda : "", A.isNF(o) ? "falta NF-e" : ""]) }));
      o.itens.forEach(function (i) { var m = A.matchItem(i); ls.appendChild(item(m && m.o, m && m.l, i.nome, "", i.qtd, i.ok, function () { i.ok = !i.ok; i.falta = 0; carimba(); selo(); top(); }, function () { if (m) ir("produto", { p: { d: i.nome, c: i.cod }, x: m }); else { S.put = { p: { d: i.nome, c: i.cod || i.sku || "" }, sep: 1 }; ir("guardar"); } })); });
    });
    corpo.appendChild(ls);
    var prox = g.filter(function (x) { return !x.ok && x.o; })[0];
    pe.appendChild(bt("Imprimir", function () { A.printDay(L, S.dia === "m" ? "enviar amanhã" : S.dia === "d" ? "enviar depois" : "enviar hoje"); }));
    if (prox) pe.appendChild(bt(ok ? "Continuar" : "Começar", function () { proximo(); }, "pri"));
    return { t: ok === g.length ? "Tudo separado" : "Faltam " + (g.length - ok) + " de " + g.length, s: pl(L.length, "pedido", "pedidos"), tam: "full" };
  };
  function proximo() { var x = grupos(lista()).filter(function (y) { return !y.ok && y.o && !y.refs.every(function (r) { return S.pulo && S.pulo[r.o.id + r.it.nome]; }); })[0]; if (x) ir("guia", { g: x, o: x.o, l: x.l, nome: x.nome, qtd: x.qtd }, true); else { S.pulo = null; S.hist = []; S.pos = null; ir("separar", null, true); } }

  /* um item por vez: onde está, quanto pegar e o caminho no mapa */
  TELAS.guia = function (d) {
    S.on = d.o.id; S.nv = d.l; var c = caminho(d.o), L = grupos(lista()).filter(function (x) { return x.o; }), feitos = L.filter(function (x) { return x.ok; }).length, m = d.g.t ? VM.pp(d.g.t) : null; S.path = c.p;
    corpo.appendChild(h("div", { "class": "n-rw" }, [h("div", { "class": "n-pl xl", text: ender(d.o, d.l) }), h("div", null, [h("p", { "class": "n-un", text: "Pegar " + d.qtd }), h("p", { "class": "n-mt", text: "uns " + c.m + " m " + (S.pos ? "daqui" : "da entrada") })])]));
    /* sem código igual, o par foi feito pelo nome: a pessoa confere */
    var cods = d.g.refs.map(function (r) { return [A.an(r.it.cod), A.an(r.it.sku)]; }).reduce(function (x, y) { return x.concat(y); }, []).filter(function (x) { return x.length >= 5; }), igual = m && (A.an(m.nome) === A.an(d.nome) || cods.some(function (k) { return A.an(d.g.t).indexOf(k) >= 0; }));
    if (m && !igual) corpo.appendChild(h("p", { "class": "n-al", text: "Confira: na estante está como “" + m.nome + "”." }));
    if (!c.ok) corpo.appendChild(h("p", { "class": "n-mt", text: "Não achei passagem livre no mapa. A linha mostra só a direção." }));
    corpo.appendChild(frente(d.o, d.l));
    function chegou() { S.pos = c.p[c.p.length - 1].slice(); }
    pe.appendChild(bt("Não achei", function () { chegou(); S.pulo = S.pulo || {}; d.g.refs.forEach(function (y) { y.it.falta = 1; S.pulo[y.o.id + y.it.nome] = 1; }); A.qsave(); proximo(); aviso("Ficou na lista como não achado."); }));
    pe.appendChild(bt("Peguei " + d.qtd, function () { chegou(); var volt = marca(d.g, true); A.beep(); proximo(); aviso("Marcado.", function () { volt(); ir("separar", null, true); }); }, "pri"));
    return { t: d.nome, s: "Item " + Math.min(L.length, feitos + 1) + " de " + L.length };
  };

  TELAS.importar = function () {
    var dia = "h", tx = h("textarea", { "class": "n-tx", "aria-label": "Lista de pedidos", placeholder: "Cole aqui as linhas da planilha, com o cabeçalho" }), f = h("input", { type: "file", accept: ".csv,.tsv,.txt,text/csv,text/plain", hidden: "" }), sg = h("div", { "class": "n-sg", role: "group", "aria-label": "Dia de envio" }), er = h("p", { "class": "n-al", role: "alert", hidden: "" });
    [["h", "Para hoje"], ["m", "Para amanhã"], ["", "Data da planilha"]].forEach(function (x) { sg.appendChild(h("button", { type: "button", "aria-pressed": dia === x[0] ? "true" : "false", text: x[1], onclick: function (e) { dia = x[0]; [].forEach.call(sg.children, function (b) { b.setAttribute("aria-pressed", b === e.currentTarget ? "true" : "false"); }); } })); });
    f.onchange = function () { var a = f.files[0]; if (!a) return; var r = new FileReader(); r.onload = function () { tx.value = r.result; traz(); }; r.readAsText(a, "utf-8"); };
    corpo.appendChild(sg); corpo.appendChild(bt("Abrir planilha CSV", function () { f.value = ""; f.click(); })); corpo.appendChild(h("p", { "class": "n-h", text: "Ou cole as linhas" })); corpo.appendChild(tx); corpo.appendChild(er); corpo.appendChild(f);
    function traz() {
      var $ = function (i) { return document.getElementById(i); }, n0 = A.orders().length; $("ped").value = tx.value; $("pDia").value = dia; $("pBuild").click();
      var m = $("pMsg").textContent; if (/^Não achei/.test(m) || (!A.orders().length && !n0)) { er.hidden = false; er.textContent = m || "Não achei itens nessa lista."; return; }
      S.dia = dia === "m" ? "m" : "h"; if (!dia && !ddia().length) S.dia = damanha().length ? "m" : "d"; S.hist = []; ir("separar", null, true); aviso(m);
    }
    pe.appendChild(bt("Trazer pedidos", traz, "pri"));
    return { t: "Trazer pedidos", s: "Precisa de venda, código, produto e quantidade", tam: "full" };
  };

  TELAS.mais = function () {
    function g(t, l) { corpo.appendChild(h("p", { "class": "n-h", text: t })); corpo.appendChild(h("div", { "class": "n-gr" }, l)); }
    function cl(i) { var b = document.getElementById(i); if (b) b.click(); }
    var f = h("input", { type: "file", accept: ".csv,.tsv,.txt,.xlsx", hidden: "" });
    f.onchange = function () { var a = f.files[0]; if (!a) return; window.VEstoque.importFile(a, function (e, q) { if (e) aviso(typeof e === "string" ? e : e.message || "Não consegui ler esse arquivo."); else { ir("mais", null, true); aviso("Estoque de " + pl(q, "produto", "produtos") + " atualizado."); } }); };
    corpo.appendChild(f);
    g("Dados", [acao("entra", "Trazer pedidos", "", function () { ir("importar"); }), window.VEstoque ? acao("caixa", "Estoque do Omie", window.VEstoque.when() || "Abra a planilha exportada do Omie", function () { f.click(); }) : null, acao("disco", "Baixar backup", "Guarde uma cópia toda semana", function () { cl("bBak"); aviso("Backup baixado."); }), acao("sai", "Restaurar backup", "", function () { cl("bRst"); })]);
    var nf = Object.keys(faltam()).length, na = Object.keys(alias()).length;
    if (nf || na) g("Códigos de barras", [acao("bipar", "Códigos que faltam no Omie", junta([nf ? pl(nf, "sem cadastro", "sem cadastro") : "", na ? pl(na, "aprendido", "aprendidos") : ""]), function () { ir("codigos"); })]);
    g("Estantes", [acao("jornada", "Registrar estantes", (function () { var c = jConta(jLe()); return c.f + " de " + c.t + " níveis prontos"; })(), function () { ir("jornada", { ir: 1 }); }), acao("palete", "Pallets no chão", "Usar um pallet como lugar", function () { ir("pallets"); }), acao("num", "Numerar estantes", "Dar número e letra a cada estante", function () { window.VNum.open(); }), acao("print", "Imprimir etiquetas", "", function () { A.printLabels(); })]);
    g("Aparelho", [document.getElementById("nAvisos") ? acao("sino", "Avisos", "", function () { cl("nAvisos"); }) : null, acao("sol", "Modo sol", raiz.classList.contains("sol") ? "Ligado" : "Mais contraste para usar na rua", function () { cl("solBtn"); ir("mais", null, true); }), acao("lapis", "Editor do mapa", "Mudar estantes de lugar", function () { raiz.classList.remove("novo"); A.go("Map"); })]);
    return { t: "Mais", tam: "full" };
  };

  /* o que foi bipado e o Omie não conhece, para cadastrar lá */
  TELAS.codigos = function () {
    var f = faltam(), a = alias(), L = A.catAll(), ls = h("div", { "class": "n-ls" }), tx = ["codigo de barras;codigo do produto;produto"];
    function lin(k, nome, sub, fn) { ls.appendChild(h("button", { "class": "n-it", type: "button", onclick: fn }, [h("span", { "class": "t" }, [k, h("small", { text: junta([nome, sub]) })]), fn ? ic("seta", 20) : null])); }
    var kf = Object.keys(f), ka = Object.keys(a);
    if (kf.length) ls.appendChild(h("p", { "class": "n-h", text: "Falta dizer o produto" })); kf.forEach(function (k) { tx.push(k + ";;"); lin(k, "Bipado " + pl(f[k], "vez", "vezes"), "", function () { ir("bipar", { c: k }); }); });
    if (ka.length) ls.appendChild(h("p", { "class": "n-h", text: "Aprendidos neste aparelho" })); ka.forEach(function (k) { var p = L.filter(function (x) { return x.c === a[k] || x.d === a[k]; })[0] || { d: a[k], c: "" }; tx.push(k + ";" + p.c + ";" + p.d); lin(k, p.d, "toque para esquecer", function () { var v = a[k]; esquece(k); ir("codigos", null, true); aviso("Código esquecido.", function () { var b = alias(); b[k] = v; try { localStorage.setItem(ALI, JSON.stringify(b)); } catch (e) {} ir("codigos", null, true); }); }); });
    if (!ls.firstChild) ls.appendChild(h("p", { "class": "n-mt", text: "Nenhum código pendente." }));
    corpo.appendChild(ls); pe.appendChild(bt("Copiar a lista", function () { navigator.clipboard.writeText(tx.join("\n")).then(function () { aviso("Lista copiada."); }, function () { aviso("Este navegador não deixou copiar."); }); }, "pri"));
    return { t: "Códigos que faltam no Omie", tam: "full" };
  };


  /* ---------- fotos (produto e nível), guardadas no aparelho ---------- */
  var FDB = null, FURL = {};
  function fdb() { return FDB || (FDB = new Promise(function (ok, no) { try { var r = indexedDB.open("vimad-fotos", 1); r.onupgradeneeded = function () { r.result.createObjectStore("f"); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { FDB = null; no(r.error); }; } catch (e) { FDB = null; no(e); } })); }
  function fput(k, b) { return fdb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("f", "readwrite"); t.objectStore("f").put(b, k); t.oncomplete = function () { ok(); }; t.onerror = function () { no(t.error); }; }); }); }
  function fget(k) { return fdb().then(function (d) { return new Promise(function (ok) { var q = d.transaction("f").objectStore("f").get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function chaveF(nome, cod) { return "p:" + (A.an(cod) || String(nome || "").toLowerCase().trim()); }
  function chaveN(o, l) { return "n:" + o.id + ":" + l; }
  /* img que aparece sozinha quando a foto existe */
  function foto(k, cls, web) {
    var im = h("img", { "class": cls || "n-fo", alt: "", hidden: "", decoding: "async", loading: "lazy" });
    function poeSrc(u) { im.src = u; im.hidden = false; }
    im.onerror = function () { im.hidden = true; };
    if (FURL[k]) poeSrc(FURL[k]); else if (FURL[k] === null) { if (web) poeSrc(web); } else fget(k).then(function (b) { if (!b) { FURL[k] = null; if (web) poeSrc(web); return; } FURL[k] = URL.createObjectURL(b); poeSrc(FURL[k]); });
    return im;
  }
  function guardaFoto(k, b) { if (!b) return Promise.resolve(false); if (FURL[k]) URL.revokeObjectURL(FURL[k]); FURL[k] = URL.createObjectURL(b); return fput(k, b).then(function () { return true; }, function () { return false; }); }
  function reduz(src, w0, h0, max) { var s = Math.min(1, max / Math.max(w0, h0)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w0 * s)); c.height = Math.max(1, Math.round(h0 * s)); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, "image/jpeg", 0.72); }); }
  /* foto do que a câmera aberta está vendo agora, sem abrir outra tela */
  function retrato(max) { var v = corpo.querySelector(".svcam video"); if (!v || !v.videoWidth) return Promise.resolve(null); return reduz(v, v.videoWidth, v.videoHeight, max); }
  /* foto pelo seletor do aparelho (quando a câmera não está aberta) */
  function fotoArq(max, fn) {
    var f = h("input", { type: "file", accept: "image/*", capture: "environment", hidden: "" });
    f.onchange = function () { var a = f.files && f.files[0]; f.remove(); if (!a) return; var u = URL.createObjectURL(a), im = new Image(); im.onload = function () { reduz(im, im.naturalWidth, im.naturalHeight, max).then(function (b) { URL.revokeObjectURL(u); fn(b); }); }; im.onerror = function () { URL.revokeObjectURL(u); aviso("Não consegui abrir essa foto."); }; im.src = u; };
    document.body.appendChild(f); f.click();
  }
  function btFoto(k, t, max, depois) { return bt(t, function () { fotoArq(max, function (b) { guardaFoto(k, b).then(function (ok) { aviso(ok ? "Foto guardada neste aparelho." : "Não consegui guardar a foto."); if (depois) depois(); }); }); }); }

  /* ---------- jornada de registro: estante por estante, nível por nível ---------- */
  var JK = "vimad-jornada-v1";
  function jLe() { try { var j = JSON.parse(localStorage.getItem(JK)); if (j && j.feito) return j; } catch (e) {} return { feito: {} }; }
  function jGrava(j) { try { localStorage.setItem(JK, JSON.stringify(j)); } catch (e) {} }
  function jOrdem() { return estantes().sort(function (a, b) { return A.short(a).localeCompare(A.short(b), "pt-BR", { numeric: true }); }); }
  function nivs(o) { return Math.max(1, o.lv || 1); }
  function jConta(j, so) { var t = 0, f = 0; (so ? [so] : estantes()).forEach(function (o) { var n = nivs(o); t += n; for (var l = 1; l <= n; l++) if (j.feito[o.id + ":" + l]) f++; }); return { t: t, f: f }; }
  /* próximo nível sem fazer: primeiro acima nesta estante, depois as estantes seguintes */
  function jProx(j, o, l) {
    var L = jOrdem(), i = o ? L.indexOf(o) : 0, k, s;
    if (o) for (k = l + 1; k <= nivs(o); k++) if (!j.feito[o.id + ":" + k]) return { o: o, l: k };
    for (s = o ? 1 : 0; s <= L.length; s++) { var e = L[((i < 0 ? 0 : i) + s) % L.length]; if (!e) break; for (k = 1; k <= nivs(e); k++) if (!j.feito[e.id + ":" + k]) return { o: e, l: k }; }
    return null;
  }
  function jAtual(j) { var o = j.o && estantes().filter(function (e) { return e.id === j.o; })[0]; if (o && j.l >= 1 && j.l <= nivs(o)) return { o: o, l: j.l }; return null; }
  function jVai(o, l) { var j = jLe(); j.o = o.id; j.l = l; jGrava(j); }
  function primeiroLivre(o) { var j = jLe(); for (var l = 1; l <= nivs(o); l++) if (!j.feito[o.id + ":" + l]) return l; return 1; }
  function mesmo(t, p) { var q = VM.pp(t); return p.c ? A.an(q.cod) === A.an(p.c) : q.nome === p.d; }

  TELAS.jornada = function (d) {
    var j = jLe(), L = jOrdem();
    if (!L.length) { corpo.appendChild(h("p", { "class": "n-mt", text: "Ainda não há estantes no mapa." })); return { t: "Registrar estantes" }; }

    /* escolher por onde começar */
    if (d.escolher) {
      var ls = h("div", { "class": "n-ls" });
      L.forEach(function (o) { var c = jConta(j, o); ls.appendChild(h("button", { "class": "n-it", type: "button", onclick: function () { jVai(o, primeiroLivre(o)); S.hist = []; ir("jornada", { ir: 1 }, true); } }, [h("span", { "class": "n-pl" + (c.f === c.t ? " ok" : ""), text: A.short(o) }), h("span", { "class": "t" }, [c.f === c.t ? "Pronta" : c.f ? c.f + " de " + c.t + " níveis prontos" : "Começar", h("small", { text: pl(((o.prod || []).reduce(function (a, x) { return a + (x ? x.length : 0); }, 0)), "produto", "produtos") + " no mapa" })]), ic("seta", 20)])); });
      corpo.appendChild(ls);
      return { t: "Por qual estante?", s: "Toque na estante onde você está", tam: "full" };
    }

    var at = jAtual(j);
    if (!at) { var px = jProx(j, null, 0); if (px) { jVai(px.o, px.l); at = px; } }
    var tot = jConta(j);
    if (!at || d.fim) {
      corpo.appendChild(h("p", { "class": "n-ok", text: "Todos os " + tot.t + " níveis foram registrados." }));
      pe.appendChild(bt("Revisar de novo", function () { jGrava({ feito: {} }); ir("jornada", { ir: 1 }, true); }));
      pe.appendChild(bt("Pronto", function () { ir("inicio"); }, "pri"));
      return { t: "Depósito registrado" };
    }
    var o = at.o, l = at.l, n = nivs(o);
    S.on = o.id; S.nv = l;

    /* indo até a estante: mapa com o caminho, câmera fechada */
    if (d.ir) {
      var c0 = caminho(o); S.path = c0.p;
      corpo.appendChild(h("div", { "class": "n-rw" }, [h("div", { "class": "n-pl xl", text: ender(o, l) }), h("p", { "class": "n-mt", text: "uns " + c0.m + " m da entrada" })]));
      corpo.appendChild(h("p", { text: "Vá até " + (ePal(o) ? "o pallet " : "a estante ") + A.short(o) + ". Comece pelo nível " + A.nv(o, l) + (l === 1 ? ", o de baixo" : "") + ", da esquerda para a direita." }));
      corpo.appendChild(frente(o, l));
      corpo.appendChild(h("div", { "class": "n-pr", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": tot.t, "aria-valuenow": tot.f, "aria-label": "Níveis prontos" }, [h("i", { style: "transform:scaleX(" + (tot.t ? tot.f / tot.t : 0) + ")" })]));
      corpo.appendChild(h("p", { "class": "n-mt", text: tot.f + " de " + tot.t + " níveis prontos no depósito" }));
      pe.appendChild(bt("Outra estante", function () { ir("jornada", { escolher: 1 }); }));
      pe.appendChild(bt("Cheguei, bipar", function () { ir("jornada", null, true); }, "pri"));
      return { t: "Agora " + (ePal(o) ? "o " : "a ") + tipoN(o).toLowerCase().replace(/ (\S+)$/, function (m) { return m.toUpperCase(); }), s: tot.f ? "Continue de onde parou" : "Uma estante de cada vez", tam: "half" };
    }

    /* bipando: câmera em cima, nível de frente da esquerda para a direita */
    var faixa = h("div", { "class": "n-jt", role: "list", "aria-label": "Produtos do nível, da esquerda para a direita" }), msg = h("div", { "class": "n-jm", "aria-live": "polite" }), ult = null;
    function desenha(nova) {
      var a = (o.prod && o.prod[l - 1]) || []; faixa.replaceChildren();
      if (!a.length) { faixa.appendChild(h("div", { "class": "vz", text: "Nada ainda. Bipe o primeiro produto da esquerda." })); return; }
      a.forEach(function (t, i) { var p = VM.pp(t), q = VM.ql(p); faixa.appendChild(h("button", { "class": "n-jb" + (t === nova ? " nv" : ""), type: "button", role: "listitem", "aria-label": "Posição " + (i + 1) + ": " + p.nome, onclick: function () { ir("editar", { o: o, l: l, t: t }); } }, [h("i", { text: i + 1 }), foto(chaveF(p.nome, p.cod)), h("span", { text: p.nome }), q ? h("small", { text: q }) : null])); });
      setTimeout(function () { faixa.scrollLeft = faixa.scrollWidth; }, 0);
    }
    function diz(t, cls, bts) { msg.replaceChildren(h("div", { "class": "n-jc" + (cls ? " " + cls : "") }, [h("p", { text: t }), bts && bts.length ? h("div", { "class": "n-rw" }, bts) : null])); }
    function botaoFoto(p) { return bt("Foto", function () { retrato(480).then(function (b) { if (!b) { aviso("Abra a câmera para tirar a foto."); return; } guardaFoto(chaveF(p.d, p.c), b).then(function (ok) { desenha(); aviso(ok ? "Foto guardada." : "Não consegui guardar a foto."); }); }); }); }
    function desfazer(fotos, txt) { return function () { fotos.forEach(function (f) { f[0].prod = JSON.parse(f[1]); }); VM.save(); desenha(); diz(txt || "Desfeito."); }; }
    function poeAqui(p) {
      var bx = corpo.querySelector("input.n-tx"); if (bx && bx.value) { bx.value = ""; var lr = bx.nextElementSibling; if (lr) lr.replaceChildren(); }
      var a = (o.prod && o.prod[l - 1]) || [], ja = a.filter(function (t) { return mesmo(t, p); })[0];
      if (ja) { diz("Já está aqui, na posição " + (a.indexOf(ja) + 1) + ": " + p.d + ".", "", [botaoFoto(p)]); desenha(ja); return; }
      var w = A.whereIs(p, p.c).filter(function (x) { return !(x.o === o && x.l === l); }), antes = [[o, JSON.stringify(o.prod || [])]];
      function poe1(t, txt) { poe(o, l, t); VM.save(); ult = t; desenha(t); var pos = o.prod[l - 1].length; diz("Posição " + pos + ": " + txt + ". Bipe o próximo, à direita.", "ok", [botaoFoto(p), bt("Desfazer", desfazer(antes))]); }
      if (!w.length) { poe1(VM.fp({ nome: p.d, cod: p.c || "" }), p.d); return; }
      A.beep(false);
      diz(p.d + " já está no mapa em " + w.map(function (x) { return ender(x.o, x.l); }).filter(function (v, i, s) { return s.indexOf(v) === i; }).join(", ") + ". Ficou só aqui ou está nos dois lugares?", "al", [
        bt("Mudou pra cá", function () { w.forEach(function (x) { if (x.o !== o) antes.push([x.o, JSON.stringify(x.o.prod)]); }); var t = w[0].t; w.forEach(function (x) { tira(x.o, x.l, x.t); }); poe1(t, p.d + " (mudou de lugar)"); }, "pri"),
        bt("Está nos dois", function () { poe1(VM.fp({ nome: p.d, cod: p.c || "" }), p.d); })]);
    }
    acharOuBipar(poeAqui, null, function (x) { if (x.o === o && x.l === l) { diz("Você está em " + ender(o, l) + ". Pode bipar os produtos, da esquerda para a direita.", "ok"); return; } jVai(x.o, x.l); ir("jornada", null, true); aviso(tipoN(x.o) + ", nível " + A.nv(x.o, x.l) + "."); });
    var topo = h("div", { "class": "n-jr" }, [
      h("div", { "class": "n-jl" }, [h("span", { text: "Esquerda" }), h("span", { text: "Direita" })]), faixa, msg]);
    corpo.insertBefore(topo, corpo.children[1] || null);
    corpo.appendChild(h("p", { "class": "n-h", text: "Onde você está" }));
    corpo.appendChild(frente(o, l));
    var fn = foto(chaveN(o, l), "n-fn"); corpo.appendChild(fn);
    desenha();

    function avanca(ok) {
      var jj = jLe(); if (ok) jj.feito[o.id + ":" + l] = Date.now(); else delete jj.feito[o.id + ":" + l];
      var nx = jProx(jj, o, l); if (!nx) { jj.o = null; jj.l = null; jGrava(jj); ir("jornada", { fim: 1 }, true); return; }
      jj.o = nx.o.id; jj.l = nx.l; jGrava(jj);
      if (nx.o !== o) { ir("jornada", { ir: 1 }, true); aviso(tipoN(o) + (ePal(o) ? " pronto." : " pronta.")); }
      else { ir("jornada", null, true); aviso((ok ? "Nível " + A.nv(o, l) + " pronto. " : "") + "Agora o nível " + A.nv(o, nx.l) + (nx.l > l ? ", logo acima" : "") + "."); }
    }
    function rodape() {
      pe.replaceChildren(bt("Pular", function () { avanca(false); }), bt("Terminei o nível " + A.nv(o, l), pergunta, "pri"));
    }
    function pergunta() {
      var a = (o.prod && o.prod[l - 1]) || [];
      diz(a.length ? "Olhou até o canto da direita? Tem mais alguma coisa no nível " + A.nv(o, l) + "?" : "O nível " + A.nv(o, l) + " está vazio mesmo?", "", [
        bt("Foto do nível inteiro", function () { retrato(1280).then(function (b) { if (!b) { aviso("Abra a câmera para tirar a foto."); return; } guardaFoto(chaveN(o, l), b).then(function (k) { aviso(k ? "Foto do nível guardada." : "Não consegui guardar a foto."); fn.replaceWith(fn = foto(chaveN(o, l), "n-fn")); }); }); })]);
      pe.replaceChildren(bt(a.length ? "Tem mais" : "Não, tem coisa", function () { msg.replaceChildren(); rodape(); }), bt(a.length ? "Não tem, próximo" : "Vazio, próximo", function () { avanca(true); }, "pri"));
    }
    rodape();
    return { t: tipoN(o) + (n > 1 ? " · nível " + A.nv(o, l) : ""), s: "Nível " + l + " de " + n + (n > 1 && l === 1 ? ", o de baixo" : n > 1 && l === n ? ", o de cima" : "") + " · " + tot.f + " de " + tot.t + " prontos", tam: "full" };
  };

  /* ---------- pallets no chão: só vira lugar quando a pessoa pede ---------- */
  function ePal(o) { return o && o.t === "pallet"; }
  function tipoN(o) { return (ePal(o) ? "Pallet " : "Estante ") + A.short(o); }
  function palLivres() { return A.S().objs.filter(function (o) { return ePal(o) && !o.prod && o.x > -2; }); }
  function palNovoId() { var s = A.S(), m = 0; s.objs.forEach(function (o) { if (+o.id > m) m = +o.id; }); if (s.n != null && s.n > m) m = s.n; s.n = m + 1; return m + 1; }
  function palTag() { var usados = {}; A.S().objs.forEach(function (o) { if (o.tg) usados[String(o.tg).toUpperCase()] = 1; }); for (var i = 1; ; i++) if (!usados["P" + i]) return "P" + i; }
  /* um pallet do mapa vira lugar: ganha etiqueta P1, P2... e um nível */
  function palUsa(o) { var ant = JSON.stringify({ tg: o.tg, lv: o.lv, prod: o.prod }); if (!o.tg) { o.tg = palTag(); o.ptg = 1; } o.lv = 1; if (!o.prod) o.prod = [[]]; VM.save(); return function () { var a = JSON.parse(ant); o.tg = a.tg; o.lv = a.lv; if (a.prod) o.prod = a.prod; else delete o.prod; if (!o.tg) { delete o.tg; delete o.ptg; } if (a.lv == null) delete o.lv; VM.save(); }; }
  function palCria(x, y) {
    var t = palTag(), o = { id: palNovoId(), t: "pallet", n: "Pallet " + t, tg: t, x: Math.round((x - 0.6) * 100) / 100, y: Math.round((y - 0.5) * 100) / 100, w: 1.2, h: 1, alt: 1.2, lv: 1, prod: [[]], novo: 1 };
    A.S().objs.push(o); VM.save(); return o;
  }
  /* pallet criado aqui sai do mapa; pallet que já estava desenhado só deixa de ser lugar */
  function palTira(o) {
    var s = A.S(), i = s.objs.indexOf(o); if (i < 0) return null;
    if (o.novo) { s.objs.splice(i, 1); VM.save(); return function () { s.objs.splice(i, 0, o); VM.save(); }; }
    var ant = { tg: o.tg, ptg: o.ptg, lv: o.lv, prod: o.prod }; delete o.prod; delete o.lv; if (o.ptg) { delete o.tg; delete o.ptg; } VM.save();
    return function () { Object.keys(ant).forEach(function (k) { if (ant[k] !== undefined) o[k] = ant[k]; }); VM.save(); };
  }

  TELAS.pallets = function (d) {
    var es = estantes().filter(ePal);
    if (d.novo) {
      S.palNovo = true;
      corpo.appendChild(h("p", { text: "Toque no mapa, no lugar do chão onde está o pallet." }));
      corpo.appendChild(h("p", { "class": "n-mt", text: "Ele entra com 1,2 m por 1 m. Para acertar o tamanho depois, use o Editor do mapa em Mais." }));
      pe.appendChild(bt("Cancelar", function () { volta(); }));
      return { t: "Onde fica o pallet?", tam: "min" };
    }
    corpo.appendChild(h("p", { "class": "n-mt", text: "Pallet no chão vira um lugar do mapa, como uma estante de um nível só. Fica no mapa até você tirar." }));
    var ls = h("div", { "class": "n-ls" });
    if (es.length) { ls.appendChild(h("p", { "class": "n-h", text: "Pallets em uso" })); es.forEach(function (o) { var q = ((o.prod && o.prod[0]) || []).length; ls.appendChild(linha(o, null, o.n, q ? pl(q, "produto", "produtos") : "Vazio", function () { ir("estante", { o: o, l: 1 }); })); }); }
    var lv = palLivres();
    if (lv.length) { ls.appendChild(h("p", { "class": "n-h", text: "Já desenhados no mapa (toque para usar)" })); lv.forEach(function (o) { ls.appendChild(h("button", { "class": "n-it", type: "button", onclick: function () { var u = palUsa(o); ir("estante", { o: o, l: 1 }); aviso(o.n + " agora é o lugar " + A.short(o) + ".", function () { u(); ir("pallets", null, true); }); } }, [h("span", { "class": "n-pl no", text: "Pallet" }), h("span", { "class": "t" }, [o.n, h("small", { text: "Tocar para guardar produtos nele" })]), ic("seta", 20)])); }); }
    corpo.appendChild(ls);
    pe.appendChild(bt("Novo pallet no mapa", function () { ir("pallets", { novo: 1 }); }, "pri"));
    return { t: "Pallets no chão", s: es.length ? pl(es.length, "pallet em uso", "pallets em uso") : "Nenhum em uso", tam: "half" };
  };

  /* ---------- eventos ---------- */
  var bT = 0;
  busca.oninput = function () { limpa.hidden = !busca.value; clearTimeout(bT); bT = setTimeout(function () { var q = busca.value.trim(); if (q.length < 2) { if (S.v === "busca") ir("inicio"); return; } ir("busca", { q: q }, S.v === "busca"); }, 140); };
  busca.onkeydown = function (e) { if (e.key === "Enter") { clearTimeout(bT); var q = busca.value.trim(); if (/^\d{8,14}$/.test(q)) A.catLoad(function () { var r = doCodigo(q); if (r.p) ir("produto", { p: r.p }); else ir("bipar", { c: q }); }); else if (q.length > 1) ir("busca", { q: q }, S.v === "busca"); busca.blur(); } };
  var os = VM.save, mT = 0; VM.save = function () { var r = os.apply(this, arguments); clearTimeout(mT); mT = setTimeout(function () { if (raiz.classList.contains("novo")) mapa(); }, 60); if (r === false) setTimeout(function () { aviso("Não salvou: a memória deste aparelho está cheia. Baixe o backup em Mais."); }, 80); return r; };
  var rT = 0, lw = 0; window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(function () { if (window.innerWidth !== lw || largo()) { lw = window.innerWidth; mapa(); foca(); } }, 120); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) para(); else if ((S.v === "bipar" || (S.v === "jornada" && atual && !(atual.d.ir || atual.d.fim || atual.d.escolher)) || (S.v === "guardar" && S.put && !S.put.p)) && raiz.classList.contains("novo")) ir(S.v, null, true); });
  A.catLoad(function () {});
  ir("inicio");
  window.VNovo = { ir: ir, S: S, aviso: aviso };
})();
