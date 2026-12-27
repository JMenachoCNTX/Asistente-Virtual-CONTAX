/* Voz del asistente (lee en voz alta con la voz del propio equipo) */
window.VOZ = (function () {
  var s = window.speechSynthesis, turno = 0;
  function voces() { try { return s ? s.getVoices().filter(function (v) { return /^es/i.test(v.lang); }) : []; } catch (e) { return []; } }
  function elegir() {
    var v = voces(), orden = [/(BO|MX|US|419|AR|CO|CL|PE)$/i, /./], hombre = /juan|diego|jorge|carlos|pablo|raul|raúl|male|hombre/i;
    for (var i = 0; i < orden.length; i++) {
      var g = v.filter(function (x) { return orden[i].test(x.lang); });
      var h = g.filter(function (x) { return hombre.test(x.name) && !/female/i.test(x.name); });
      if (h[0] || g[0]) return h[0] || g[0];
    }
    return null;
  }
  if (s) { try { s.getVoices(); s.onvoiceschanged = function () {}; } catch (e) {} }
  return {
    hay: function () { return voces().length > 0; },
    /* Los iPad solo hablan si la primera vez fue con un toque */
    despertar: function () { if (!s) return; try { s.cancel(); var u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } catch (e) {} },
    callar: function () { turno++; if (s) try { s.cancel(); } catch (e) {} },
    decir: function (texto, alTerminar, alFrase) { /* alFrase: para los subtítulos */
      var mio = ++turno, listo = false;
      function fin() { if (listo) return; listo = true; if (mio === turno && alTerminar) alTerminar(); }
      var espera = 4000 + texto.length * 95;
      if (!s) { setTimeout(fin, espera / 1.6); return; }
      try { s.cancel(); } catch (e) {}
      /* En frases: los navegadores cortan los textos largos */
      var partes = texto.match(/[^.!?]+[.!?]*\s*/g) || [texto], v = elegir(), i = 0;
      function seguir() {
        if (mio !== turno) return;
        if (i >= partes.length) return fin();
        if (alFrase) alFrase(partes[i].trim());
        var u = new SpeechSynthesisUtterance(partes[i++]);
        u.lang = v ? v.lang : 'es-MX'; if (v) u.voice = v; u.rate = 1;
        u.onend = seguir; u.onerror = seguir;
        window.__voz = u; s.speak(u);
      }
      seguir(); setTimeout(fin, espera * 1.5);
    }
  };
})();
