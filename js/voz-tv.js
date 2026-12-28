/* Voz de la TV: usa la del navegador si existe; si no, la voz propia (js/voz-espeak.js). Mismas funciones que VOZ. */
(function () {
  var nativa = window.VOZ, w = null, lista = false, ctx = null, turno = 0, espera = {}, n = 0, sonando = null, alCambiar = null;
  function propia() { return !nativa.hay(); }
  function cargar() {
    if (w || !window.Worker || !propia()) return;
    try {
      w = new Worker('js/voz-espeak.js?v=0.8');
      w.onmessage = function (e) {
        if (e.data.listo) { lista = true; if (alCambiar) alCambiar(); return; }
        var f = espera[e.data.n]; delete espera[e.data.n]; if (f) f(e.data.wav);
      };
      w.onerror = function (e) { console.error('voz', e.message); };
    } catch (e) { console.error(e); }
  }
  setTimeout(cargar, 1500);                          /* da tiempo a que aparezcan las voces del navegador */
  function pedir(texto, f) { var k = ++n; espera[k] = f; w.postMessage({ n: k, texto: texto }); }
  function parar() { if (sonando) { sonando.onended = null; try { sonando.stop(); } catch (e) {} sonando = null; } }
  window.VOZ = {
    hay: function () { return nativa.hay() || (lista && !!ctx); },
    propia: propia,
    cuandoLista: function (f) { alCambiar = f; if (lista || !propia()) f(); },
    /* El navegador solo deja sonar después de un OK del control */
    despertar: function () {
      nativa.despertar(); cargar();
      try { var C = window.AudioContext || window.webkitAudioContext; if (!ctx) ctx = new C(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { console.error(e); }
    },
    callar: function () { turno++; parar(); nativa.callar(); },
    decir: function (texto, fin, frase) {
      if (!propia()) return nativa.decir(texto, fin, frase);
      if (!lista || !ctx) { if (fin) setTimeout(fin, 3000 + texto.length * 65); return; }
      parar(); var mio = ++turno, partes = texto.match(/[^.!?]+[.!?]*\s*/g) || [texto], i = 0, sig = null;
      function preparar(k) { return k < partes.length ? new Promise(function (ok) { pedir(window.PRONUNCIAR(partes[k]), function (wav) { if (!wav) return ok(null); ctx.decodeAudioData(wav, ok, function () { ok(null); }); }); }) : null; }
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
