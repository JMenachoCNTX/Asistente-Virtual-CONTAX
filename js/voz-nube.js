/* Voz natural «Contador Virtual» (ElevenLabs), por el servicio voz-contax (código en el repo PortalNUMMEROS, carpeta voz-contax).
   Se pone delante de VOZ: si el audio no llega (sin internet, sin créditos…), habla la voz anterior.
   La tablet pide el audio; la TV lo recoge con la huella del mismo texto. */
(function () {
  var base = window.VOZ, URL_ = window.CONFIG.vozNube; if (!URL_ || !window.fetch || !window.crypto || !crypto.subtle) return;
  var esTV = !!base.tocar, turno = 0, audio = null, url = null, pedidos = {}, ultima = '';
  var MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function texto(t) { return window.PRONUNCIAR(t).trim(); }
  function huella(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function limite(p, ms) { return new Promise(function (ok, no) { var r = setTimeout(function () { no(Error('demora')); }, ms); p.then(function (x) { clearTimeout(r); ok(x); }, function (e) { clearTimeout(r); no(e); }); }); }
  function audioDe(r) { if (!r.ok) return r.text().then(function (t) { throw Error(r.status + ' ' + t.slice(0, 120)); }); return r.arrayBuffer(); }
  function pedir(t) {
    t = texto(t); if (pedidos[t]) return pedidos[t];
    var p = esTV ? huella(t).then(function (h) { return fetch(URL_ + '/voz/' + h + '.mp3'); }).then(audioDe)
      : window.NUBE.pase().then(function (k) { return fetch(URL_ + '/voz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-AppCheck': k }, body: JSON.stringify({ texto: t }) }); }).then(audioDe);
    p = limite(p, 9000); pedidos = {}; pedidos[t] = p; p.catch(function (e) { ultima = e.message; if (pedidos[t] === p) delete pedidos[t]; console.warn('voz nube', e.message); });
    return p;
  }
  function soltar() { if (!audio) return; audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} if (url) { URL.revokeObjectURL(url); url = null; } }
  function tocar(b, fin, mal) {
    if (esTV) return base.tocar(b, fin, mal);
    if (!audio) return mal(); soltar(); url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
    audio.onended = fin; audio.onerror = mal; audio.src = url; var p = audio.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== 'AbortError') mal(); });
  }
  var nueva = Object.create(base);
  nueva.preparar = function (t) { pedir(t).catch(function () {}); };   /* modo TV: la tablet solo encarga el audio */
  nueva.despertar = function () { base.despertar(); if (esTV) return; if (!audio) audio = new Audio(); if (audio.paused) try { audio.src = MUDO; var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
  nueva.callar = function () { turno++; soltar(); base.callar(); };
  nueva.decir = function (t, fin, frase) {
    nueva.callar(); var mio = turno, hecho = false;
    function anterior() { if (mio !== turno || hecho) return; hecho = true; base.decir(t, function () { if (mio === turno && fin) fin(); }, frase); }
    pedir(t).then(function (b) { if (mio !== turno) return; tocar(b.slice(0), function () { if (mio === turno && !hecho) { hecho = true; if (fin) fin(); } }, anterior); }, anterior);
  };
  nueva.diagnostico = function () { return 'nube:' + (ultima || 'bien') + ' ' + (base.diagnostico ? base.diagnostico() : ''); };
  window.VOZ = nueva;
})();
