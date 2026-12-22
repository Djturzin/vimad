/* VIMAD: estoque do Omie. O arquivo exportado é lido no próprio aparelho e fica só no localStorage.
   Nada de estoque sai daqui nem vai para o repositório.
   API: window.VEstoque = { get(codigo), when(), importFile(file, cb(erro, qtd)), button() } */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var KEY = "vimad-estoque-v1";
  var cache, infos = [];

  function norm(s) {
    return String(s === null || s === undefined ? "" : s).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ").trim();
  }
  function chave(c) { return String(c === null || c === undefined ? "" : c).replace(/\s+/g, "").toUpperCase(); }

  /* número pt-BR ("1.234,50"); células numéricas do XLSX já chegam como Number */
  function numero(v) {
    if (typeof v === "number") return isFinite(v) ? v : null;
    var s = String(v === null || v === undefined ? "" : v).replace(/\s/g, "");
    if (!s) return null;
    if (s.indexOf(",") >= 0) {
      if (s.lastIndexOf(".") > s.lastIndexOf(",")) s = s.replace(/,/g, "");
      else s = s.replace(/\./g, "").replace(",", ".");
    } else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
    return Number(s);
  }

  /* ---------------- texto (CSV/TSV) ---------------- */
  function texto(u8) {
    if (u8[0] === 255 && u8[1] === 254) return new TextDecoder("utf-16le").decode(u8);
    if (u8[0] === 254 && u8[1] === 255) return new TextDecoder("utf-16be").decode(u8);
    try { return new TextDecoder("utf-8", { fatal: true }).decode(u8); }
    catch (e) { return new TextDecoder("windows-1252").decode(u8); }
  }
  function separar(txt, d) {
    var linhas = [], lin = [], cel = "", asp = false, i, c;
    for (i = 0; i < txt.length; i++) {
      c = txt.charAt(i);
      if (asp) {
        if (c === '"') { if (txt.charAt(i + 1) === '"') { cel += '"'; i++; } else asp = false; }
        else cel += c;
      } else if (c === '"' && cel === "") asp = true;
      else if (c === d) { lin.push(cel); cel = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && txt.charAt(i + 1) === "\n") i++;
        lin.push(cel); linhas.push(lin); lin = []; cel = "";
      } else cel += c;
    }
    if (cel !== "" || lin.length) { lin.push(cel); linhas.push(lin); }
    return linhas;
  }

  /* ---------------- cabeçalho ---------------- */
  function primeira(nomes, testes) {
    var t, i;
    for (t = 0; t < testes.length; t++)
      for (i = 0; i < nomes.length; i++)
        if (nomes[i] && testes[t].test(nomes[i])) return i;
    return -1;
  }
  function colunas(linha) {
    var nomes = [], qt = [], i;
    for (i = 0; i < linha.length; i++) {
      nomes[i] = norm(linha[i]);
      /* colunas de dinheiro, mínimo e previsão não são quantidade */
      qt[i] = /valor|cmc|custo|preco|minimo|maximo|previs|financeiro|r\$|data|local/.test(nomes[i]) ? "" : nomes[i];
    }
    var col = {
      cod: primeira(nomes, [/^codigo (do )?produto$/, /^cod(igo)? (do )?prod(uto)?$/, /^codigo$/, /^cod$/, /^sku$/, /^produto codigo$/, /^codigo interno$/, /^referencia$/]),
      desc: primeira(nomes, [/^descricao( do produto)?$/, /descricao/, /^(nome do )?produto$/]),
      ean: primeira(nomes, [/\bean\b/, /gtin/, /codigo de barras/]),
      fis: primeira(qt, [/fisico/]),
      disp: primeira(qt, [/disponivel/]),
      saldo: primeira(qt, [/^saldo/, /^estoque atual/, /^(quantidade|qtde?)( em estoque)?$/, /^estoque$/])
    };
    if (col.cod < 0 || (col.fis < 0 && col.disp < 0 && col.saldo < 0)) return null;
    return col;
  }

  function extrair(linhas) {
    var col = null, ini = 0, i, itens = {}, ean = {}, n = 0;
    for (i = 0; i < linhas.length && i < 60; i++) {
      col = linhas[i] && colunas(linhas[i]);
      if (col) { ini = i + 1; break; }
    }
    if (!col) return null;
    for (i = ini; i < linhas.length; i++) {
      var l = linhas[i];
      if (!l) continue;
      var bruto = String(l[col.cod] === undefined ? "" : l[col.cod]).trim();
      /* aceita ="00123", usado para o Excel não cortar zeros */
      bruto = bruto.replace(/^="?(.*?)"?$/, "$1");
      var k = chave(bruto);
      if (!k || /^(TOTAL|SUBTOTAL)/.test(k)) continue;
      var f = col.fis >= 0 ? numero(l[col.fis]) : null;
      var d = col.disp >= 0 ? numero(l[col.disp]) : null;
      var s = col.saldo >= 0 ? numero(l[col.saldo]) : null;
      var saldo = f !== null ? f : (s !== null ? s : d);
      var disp = d !== null ? d : (s !== null ? s : f);
      if (saldo === null) continue;
      /* o mesmo código em vários locais de estoque: soma */
      if (Object.prototype.hasOwnProperty.call(itens, "$" + k)) {
        itens["$" + k][0] += saldo; itens["$" + k][1] += disp;
      } else { itens["$" + k] = [saldo, disp]; n++; }
      if (col.ean >= 0) {
        var e = String(l[col.ean] === undefined ? "" : l[col.ean]).replace(/\D/g, "");
        if (e.length >= 8) ean["$" + e] = "$" + k;
      }
    }
    Object.keys(itens).forEach(function (c) {
      itens[c] = [Math.round(itens[c][0] * 1000) / 1000, Math.round(itens[c][1] * 1000) / 1000];
    });
    return { itens: itens, ean: ean, qtd: n };
  }

  /* ---------------- XLSX (zip + XML, sem biblioteca) ---------------- */
  function u16(b, p) { return b[p] | (b[p + 1] << 8); }
  function u32(b, p) { return (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24)) >>> 0; }

  function entradas(b) {
    var p = b.length - 22, min = Math.max(0, b.length - 22 - 65535);
    while (p >= min && u32(b, p) !== 0x06054b50) p--;
    if (p < min) throw new Error("Arquivo XLSX incompleto ou corrompido.");
    var total = u16(b, p + 10), q = u32(b, p + 16), out = {}, i;
    for (i = 0; i < total; i++) {
      if (u32(b, q) !== 0x02014b50) throw new Error("Este XLSX não pôde ser lido. Salve como CSV e importe de novo.");
      var nl = u16(b, q + 28);
      var nome = new TextDecoder("utf-8").decode(b.subarray(q + 46, q + 46 + nl));
      out[nome.replace(/^\//, "")] = { metodo: u16(b, q + 10), tam: u32(b, q + 20), loc: u32(b, q + 42) };
      q += 46 + nl + u16(b, q + 30) + u16(b, q + 32);
    }
    return out;
  }
  function abrir(b, e) {
    if (!e) return Promise.resolve("");
    var ini = e.loc + 30 + u16(b, e.loc + 26) + u16(b, e.loc + 28);
    var dados = b.slice(ini, ini + e.tam);
    if (e.metodo === 0) return Promise.resolve(new TextDecoder("utf-8").decode(dados));
    if (e.metodo !== 8) return Promise.reject(new Error("Compactação do XLSX não suportada. Salve como CSV."));
    if (typeof DecompressionStream === "undefined")
      return Promise.reject(new Error("Este navegador não abre XLSX. Exporte ou salve como CSV."));
    var fluxo = new Blob([dados]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(fluxo).arrayBuffer().then(function (a) { return new TextDecoder("utf-8").decode(a); });
  }
  function ent(s) {
    return s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos);/g, function (m, e) {
      if (e === "amp") return "&";
      if (e === "lt") return "<";
      if (e === "gt") return ">";
      if (e === "quot") return '"';
      if (e === "apos") return "'";
      return String.fromCodePoint(e.charAt(1) === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    });
  }
  /* tira o prefixo de namespace (<x:row> vira <row>) */
  function limpar(x) { return x.replace(/<(\/?)[A-Za-z_][\w.-]*:/g, "<$1"); }
  function textos(x) {
    var re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, m, s = "";
    x = x.replace(/<rPh[\s\S]*?<\/rPh>/g, "");
    while ((m = re.exec(x))) s += m[1];
    return ent(s);
  }
  function compartilhadas(x) {
    var out = [], re = /<si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/si>)/g, m;
    while ((m = re.exec(x))) out.push(textos(m[1] || ""));
    return out;
  }
  function planilha(x, ss) {
    var linhas = [], reL = /<row(?:\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/row>)/g, m;
    while ((m = reL.exec(x))) {
      var lin = [], reC = /<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g, c, pos = 0;
      while ((c = reC.exec(m[1] || ""))) {
        var at = c[1] || "", miolo = c[2] || "";
        var r = /\sr="([A-Z]+)\d*"/.exec(at), t = /\st="(\w+)"/.exec(at);
        if (r) {
          var n = 0, i;
          for (i = 0; i < r[1].length; i++) n = n * 26 + r[1].charCodeAt(i) - 64;
          pos = n - 1;
        }
        var v = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(miolo), tipo = t ? t[1] : "n", val = "";
        if (tipo === "inlineStr") val = textos(miolo);
        else if (v) {
          if (tipo === "s") val = ss[Number(v[1])] || "";
          else if (tipo === "n") val = Number(v[1]);
          else if (tipo !== "e") val = ent(v[1]);
        }
        lin[pos++] = val;
      }
      linhas.push(lin);
    }
    return linhas;
  }
  function lerXlsx(b) {
    var z = entradas(b);
    var abas = Object.keys(z).filter(function (n) { return /^xl\/worksheets\/[^\/]+\.xml$/i.test(n); })
      .sort(function (a, c) { return a.localeCompare(c, "en", { numeric: true }); });
    if (!abas.length) return Promise.reject(new Error("Não achei nenhuma planilha dentro do arquivo."));
    return abrir(b, z["xl/sharedStrings.xml"]).then(function (s) {
      var ss = compartilhadas(limpar(s));
      var i = 0;
      function proxima() {
        if (i >= abas.length) return null;
        return abrir(b, z[abas[i++]]).then(function (x) {
          return extrair(planilha(limpar(x), ss)) || proxima();
        });
      }
      return proxima();
    });
  }

  function interpretar(u8) {
    if (u8[0] === 0x50 && u8[1] === 0x4b) return lerXlsx(u8);
    if (u8[0] === 0xd0 && u8[1] === 0xcf)
      return Promise.reject(new Error("Arquivo .xls antigo. Salve como .xlsx ou CSV e importe de novo."));
    var txt = texto(u8).replace(/^\uFEFF/, ""), ds = [";", "\t", ","], i, r, melhor = null;
    for (i = 0; i < ds.length; i++) {
      r = extrair(separar(txt, ds[i]));
      if (r && (!melhor || r.qtd > melhor.qtd)) melhor = r;
    }
    return Promise.resolve(melhor);
  }

  /* ---------------- armazenamento ---------------- */
  function dados() {
    if (cache === undefined) {
      cache = null;
      try {
        var r = localStorage.getItem(KEY);
        if (r) { var d = JSON.parse(r); if (d && d.itens) cache = d; }
      } catch (e) {}
    }
    return cache;
  }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function when() {
    var d = dados();
    if (!d) return "";
    var t = new Date(d.quando);
    return dois(t.getDate()) + "/" + dois(t.getMonth() + 1) + "/" + t.getFullYear() + " " + dois(t.getHours()) + ":" + dois(t.getMinutes());
  }
  function get(codigo) {
    var d = dados(), k = chave(codigo);
    if (!d || !k) return null;
    var tem = function (o, c) { return Object.prototype.hasOwnProperty.call(o, c); };
    var c = "$" + k;
    if (!tem(d.itens, c)) {
      if (d.ean && tem(d.ean, c)) c = d.ean[c];
      else {
        /* o Excel pode ter cortado zeros à esquerda: só vale se não houver dúvida */
        var z = k.replace(/^0+/, ""), achados = Object.keys(d.itens).filter(function (x) { return x.slice(1).replace(/^0+/, "") === z; });
        if (!z || achados.length !== 1) return null;
        c = achados[0];
      }
    }
    var v = d.itens[c];
    return v ? { saldo: v[0], disponivel: v[1], data: when() } : null;
  }

  function lerBytes(file) {
    if (file.arrayBuffer) return file.arrayBuffer();
    return new Promise(function (ok, falha) {
      var fr = new FileReader();
      fr.onload = function () { ok(fr.result); };
      fr.onerror = function () { falha(new Error("Não consegui ler o arquivo.")); };
      fr.readAsArrayBuffer(file);
    });
  }
  function importFile(file, cb) {
    var feito = cb || function () {};
    if (!file) { feito("Nenhum arquivo escolhido.", 0); return; }
    lerBytes(file).then(function (a) { return interpretar(new Uint8Array(a)); }).then(function (r) {
      if (!r) throw new Error("Não achei as colunas. O arquivo precisa ter o código do produto e o estoque (físico, disponível ou saldo).");
      if (!r.qtd) throw new Error("Achei o cabeçalho, mas nenhum produto com quantidade.");
      var d = { v: 1, quando: new Date().toISOString(), qtd: r.qtd, itens: r.itens, ean: r.ean };
      try { localStorage.setItem(KEY, JSON.stringify(d)); }
      catch (e) { throw new Error("Não consegui salvar neste aparelho. Falta espaço."); }
      cache = d;
      return r.qtd;
    }).then(function (q) {
      atualizar();
      try { W.dispatchEvent(new CustomEvent("vimad-estoque", { detail: { qtd: q } })); } catch (e) {}
      feito(null, q);
    }, function (e) {
      feito(e && e.message ? e.message : "Não consegui ler o arquivo.", 0);
    });
  }

  /* ---------------- tela ---------------- */
  function resumo() {
    var d = dados();
    return d ? "Estoque: " + d.qtd + (d.qtd === 1 ? " produto" : " produtos") + ", importado em " + when() + "." : "Nenhum estoque importado neste aparelho.";
  }
  function atualizar() { infos.forEach(function (p) { p.textContent = resumo(); }); }
  function button() {
    var box = document.createElement("div"), bt = document.createElement("button"),
      inp = document.createElement("input"), info = document.createElement("div");
    box.className = "vest";
    box.style.margin = "8px 0 12px";
    bt.type = "button"; bt.className = "btn"; bt.textContent = "Importar estoque do Omie";
    bt.style.minHeight = "56px"; bt.style.width = "100%";
    inp.type = "file"; inp.hidden = true;
    inp.accept = ".csv,.tsv,.txt,.xlsx,text/csv,text/tab-separated-values,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    info.className = "hlp"; info.setAttribute("aria-live", "polite"); info.textContent = resumo();
    infos.push(info);
    bt.onclick = function () { inp.click(); };
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      bt.disabled = true; info.textContent = "Lendo o arquivo...";
      importFile(f, function (erro) {
        bt.disabled = false; inp.value = "";
        if (erro) info.textContent = erro + " " + resumo();
      });
    };
    box.appendChild(bt); box.appendChild(inp); box.appendChild(info);
    return box;
  }

  W.VEstoque = { get: get, when: when, importFile: importFile, button: button };

  if (W.addEventListener) W.addEventListener("storage", function (e) {
    if (e.key === KEY) { cache = undefined; atualizar(); }
  });

  function injetar() {
    var col = document.querySelector("#vFind .coll");
    if (!col || col.querySelector(".vest")) return;
    var h1 = col.querySelector("h1");
    col.insertBefore(button(), h1 ? h1.nextSibling : col.firstChild);
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injetar);
    else injetar();
  }
})();
