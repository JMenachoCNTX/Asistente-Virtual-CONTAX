/* Voz de la TV: usa la del navegador si existe; si no, la voz propia (js/voz-espeak.js). Mismas funciones que VOZ. */
(function () {
  var nativa = window.VOZ, w = null, lista = false, ctx = null, turno = 0, espera = {}, n = 0, sonando = null, alCambiar = null, falla = '', audio = null, forma = 1;
  try { forma = +localStorage.getItem('cx-forma') || 1; } catch (e) {}
  var MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function propia() { return !nativa.hay(); }
  function cargar() {
    if (w || !window.Worker || !propia()) return;
    try {
      w = new Worker('js/voz-espeak.js?v=0.9');
      w.onmessage = function (e) {
        if (e.data.listo) { lista = true; if (alCambiar) alCambiar(); return; }
        var f = espera[e.data.n]; delete espera[e.data.n]; if (f) f(e.data.wav);
      };
      w.onerror = function (e) { falla = 'motor: ' + (e.message || 'no carga'); console.error('voz', falla); if (alCambiar) alCambiar(); };
    } catch (e) { falla = 'motor: ' + e.message; console.error(e); }
  }
  setTimeout(cargar, 1500);                          /* da tiempo a que aparezcan las voces del navegador */
  function pedir(texto, f) { var k = ++n; espera[k] = f; w.postMessage({ n: k, texto: texto }); }
  function parar() { if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} } if (sonando) { sonando.onended = null; try { sonando.stop(); } catch (e) {} sonando = null; } }
  window.VOZ = {
    hay: function () { return nativa.hay() || (lista && (forma === 2 ? !!audio : !!ctx)); },
    propia: propia,
    cuandoLista: function (f) { alCambiar = f; if (lista || !propia()) f(); },
    /* El navegador solo deja sonar después de un OK del control */
    despertar: function () {
      nativa.despertar(); cargar();
      try { var C = window.AudioContext || window.webkitAudioContext; if (!ctx) ctx = new C(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { falla = 'ctx: ' + e.message; }
      try { if (!audio) { audio = new Audio(); audio.src = MUDO; var p = audio.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) { falla = 'audio: ' + e.message; }
    },
    /* true si el navegador bloqueó el sonido hasta que alguien presione OK */
    dormida: function () { return propia() && !!ctx && ctx.state !== 'running'; },
    forma: function (f) { if (f) { forma = f; try { localStorage.setItem('cx-forma', f); } catch (e) {} } return forma; },
    diagnostico: function () { return 'nativa:' + nativa.hay() + ' motor:' + (lista ? 'ok' : w ? 'cargando' : 'no') + ' ctx:' + (ctx ? ctx.state + '@' + ctx.currentTime.toFixed(1) : 'no') + ' forma:' + forma + (falla ? ' falla:' + falla : '') + ' ' + navigator.userAgent; },
    /* Toca un audio ya hecho (voz natural) con la forma de sonido elegida */
    tocar: function (b, fin, mal) {
      parar();
      if (forma === 2) {
        if (!audio) return mal(); var u = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })), listo = function (f) { return function () { URL.revokeObjectURL(u); f(); }; };
        audio.onended = listo(fin); audio.onerror = listo(mal); audio.src = u; audio.volume = 1; var p = audio.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== 'AbortError') { falla = 'audio: ' + e.name; mal(); } }); return;
      }
      if (!ctx) return mal(); var mio = ++turno; if (ctx.state === 'suspended') ctx.resume();
      ctx.decodeAudioData(b, function (d) { if (mio !== turno) return; var s = ctx.createBufferSource(); s.buffer = d; s.connect(ctx.destination); s.onended = fin; sonando = s; s.start(); }, mal);
    },
    callar: function () { turno++; parar(); nativa.callar(); },
    decir: function (texto, fin, frase) {
      if (!propia()) return nativa.decir(texto, fin, frase);
      if (!lista || !ctx) { if (fin) setTimeout(fin, 3000 + texto.length * 65); return; }
      parar(); var mio = ++turno, partes = texto.match(/[^.!?]+[.!?]*\s*/g) || [texto], i = 0, sig = null;
      function preparar(k) { return k < partes.length ? new Promise(function (ok) { pedir(window.PRONUNCIAR(partes[k]), function (wav) { if (!wav) return ok(null); if (forma === 2) return ok(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))); ctx.decodeAudioData(wav, ok, function () { ok(null); }); }); }) : null; }
      sig = preparar(0);
      (function seguir() {
        if (mio !== turno) return;
        if (i >= partes.length) { if (fin) fin(); return; }
        var k = i++, ahora = sig;
        ahora.then(function (b) {
          if (mio !== turno) return;
          sig = preparar(i);                         /* prepara la frase siguiente mientras suena esta */
          if (frase) frase(partes[k].trim());
          if (!b) { setTimeout(seguir, 800 + partes[k].length * 60); return; }
          if (typeof b === 'string') {
            audio.onended = function () { URL.revokeObjectURL(b); seguir(); }; audio.onerror = function () { falla = 'audio no suena'; seguir(); };
            audio.src = b; audio.volume = 1; var p = audio.play(); if (p && p.catch) p.catch(function (e) { falla = 'audio: ' + e.name; setTimeout(function () { if (mio === turno) seguir(); }, 1500); }); return;
          }
          if (ctx.state === 'suspended') ctx.resume();
          /* un poco más grave y suave que la voz original */
          var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
          f.type = 'lowpass'; f.frequency.value = 5200; g.gain.value = 1.5;
          s.buffer = b; s.connect(f); f.connect(g); g.connect(ctx.destination); s.onended = seguir; sonando = s; s.start();
        });
      })();
    }
  };
})();
