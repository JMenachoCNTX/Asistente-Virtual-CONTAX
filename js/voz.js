/* La voz del asistente: SOLO la natural «Contador Virtual» (ElevenLabs), por el servicio voz-contax (código en el repo PortalNUMMEROS, carpeta voz-contax).
   Si no hay audio (sin créditos, sin internet…) NO habla ninguna otra voz: queda el texto en pantalla (pedido de Jhonny).
   La tablet encarga el audio con su pase; la TV (window.ES_TV) lo recoge con la huella del mismo texto. */
/* Cómo se dicen teléfonos y direcciones de internet */
window.PRONUNCIAR = function (t) {
  return t.replace(/\b\d{3}-?\d{5}\b/g, function (n) { return n.replace(/\D/g, '').split('').join(' ').replace(/^(\S \S \S) /, '$1, '); })
    .replace(/@/g, ' arroba ').replace(/(\w)\.(com|bo|gob|net|org)\b/gi, '$1 punto $2').replace(/\bRCV\b/g, 'erre ce ve').replace(/\bQR\b/g, 'cu erre');
};
window.VOZ = (function () {
  var URL_ = window.CONFIG.vozNube, TV = !!window.ES_TV, turno = 0, ctx = null, audio = null, sonando = null, url = null, pedidos = {}, ultima = '', forma = 1, reloj = null;
  try { if (TV) forma = +localStorage.getItem('cx-forma') || 1; } catch (e) {}
  if (!TV) forma = 2;                    /* 1: Web Audio · 2: <audio>. En la TV se elige con «probar sonido» */
  var MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function huella(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function enlace(t) { return huella(window.PRONUNCIAR(t).trim()).then(function (h) { return URL_ + '/voz/' + h + '.mp3'; }); }
  function limite(p, ms) { return new Promise(function (ok, no) { var r = setTimeout(function () { no(Error('demora')); }, ms); p.then(function (x) { clearTimeout(r); ok(x); }, function (e) { clearTimeout(r); no(e); }); }); }
  function audioDe(r) { if (!r.ok) return r.text().then(function (t) { throw Error(r.status + ' ' + t.slice(0, 120)); }); return r.arrayBuffer(); }
  function encargar(t) { return window.NUBE.pase().then(function (k) { return fetch(URL_ + '/voz', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-AppCheck': k }, body: JSON.stringify({ texto: window.PRONUNCIAR(t).trim() }) }); }).then(audioDe); }
  function pedir(t) {
    if (pedidos[t]) return pedidos[t];
    var p = limite(Promise.resolve().then(function () { return TV ? enlace(t).then(function (u) { return fetch(u); }).then(audioDe) : encargar(t); }), 9000);
    pedidos = {}; pedidos[t] = p; p.then(function () { ultima = ''; }, function (e) { ultima = e.message; if (pedidos[t] === p) delete pedidos[t]; console.warn('voz', e.message); });
    return p;
  }
  function parar() {
    clearTimeout(reloj);
    if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} } if (url) { URL.revokeObjectURL(url); url = null; }
    if (sonando) { sonando.onended = null; try { sonando.stop(); } catch (e) {} sonando = null; }
  }
  function tocar(b, fin, mal) {
    if (forma === 2) {
      if (!audio) return mal(); url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
      audio.onended = fin; audio.onerror = mal; audio.src = url; var p = audio.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== 'AbortError') { ultima = e.name; mal(); } }); return;
    }
    if (!ctx) return mal(); var mio = turno; if (ctx.state === 'suspended') ctx.resume();
    ctx.decodeAudioData(b.slice(0), function (d) { if (mio !== turno) return; var s = ctx.createBufferSource(); s.buffer = d; s.connect(ctx.destination); s.onended = fin; sonando = s; s.start(); }, mal);
  }
  return {
    hay: function () { return !/^(503|demora|Failed)/.test(ultima) && !!(forma === 2 ? audio : ctx); },
    /* El navegador solo deja sonar después de un toque (o de un OK del control) */
    despertar: function () {
      if (TV) try { var C = window.AudioContext || window.webkitAudioContext; if (!ctx) ctx = new C(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { ultima = e.message; }
      if (!audio) audio = new Audio(); if (audio.paused && !url) try { audio.src = MUDO; var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    },
    dormida: function () { return !!ctx && ctx.state !== 'running'; },
    forma: function (f) { if (f) { forma = f; try { localStorage.setItem('cx-forma', f); } catch (e) {} } return forma; },
    diagnostico: function () { return 'voz:' + (ultima || 'bien') + ' ctx:' + (ctx ? ctx.state + '@' + ctx.currentTime.toFixed(1) : 'no') + ' forma:' + forma + ' ' + navigator.userAgent; },
    preparar: function (t) { pedir(t).catch(function () {}); },   /* modo TV: la tablet solo encarga el audio */
    /* Lista de respuestas fuera de lo fijo, para revisarlas en audios.html */
    anotar: function (x) { window.NUBE.pase().then(function (k) { return fetch(URL_ + '/extras', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-AppCheck': k }, body: JSON.stringify(x) }); }).catch(function (e) { console.warn('extras', e.message); }); },
    extras: function () { return window.NUBE.pase().then(function (k) { return fetch(URL_ + '/extras', { headers: { 'X-Firebase-AppCheck': k } }); }).then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }); },
    encargar: encargar, enlace: enlace,
    callar: function () { turno++; parar(); },
    /* Sin audio: espera lo que se tarda en leer y termina callado */
    decir: function (t, fin) {
      turno++; parar(); var mio = turno, desde = Date.now();
      function listo() { if (mio === turno) { turno++; if (fin) fin(); } }
      function mudo() { if (mio === turno) reloj = setTimeout(listo, Math.max(1500, 2500 + t.length * 60 - (Date.now() - desde))); }
      pedir(t).then(function (b) { if (mio === turno) tocar(b, listo, mudo); }, mudo);
    }
  };
})();
