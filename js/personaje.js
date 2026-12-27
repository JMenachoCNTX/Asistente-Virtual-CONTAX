/* El contador virtual en video.
   espera: sentado (se repite) · levanta: se para e invita a hablar (una vez) · habla: gesticula (se repite)
   Si el equipo no puede mostrar el video, queda la foto de fondo. */
window.PERSONAJE = (function () {
  var caja, actual = null, parado = false, quiere = 'espera', clips = {}, turno = 0;
  ['espera', 'levanta', 'habla'].forEach(function (n) {
    clips[n] = 'video/' + n + '.mp4?v=0.2.1';
    /* Se descargan completos al inicio para que no se corten */
    if (window.fetch) fetch(clips[n]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { clips[n] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); }).catch(function () {});
  });
  function clip(n, repetir, alFinal) {
    var mio = ++turno, v = document.createElement('video'), viejo = actual, hecho = false;
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.playsInline = true; v.loop = !!repetir; v.preload = 'auto';
    function mostrar() {
      if (hecho) return; hecho = true;
      if (mio !== turno) { quitar(v); return; }
      v.className = 'listo'; actual = v;
      setTimeout(function () { if (viejo) quitar(viejo); }, 450);
    }
    v.addEventListener('playing', mostrar);
    v.addEventListener('ended', function () { if (mio === turno && alFinal) alFinal(); });
    v.src = clips[n]; caja.appendChild(v);
    var p = v.play(); if (p && p.catch) p.catch(function () { if (mio !== turno) quitar(v); });
  }
  function quitar(v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} if (v.parentNode) v.parentNode.removeChild(v); }
  function reintentar() { if (caja && actual && actual.paused && !actual.ended) { var p = actual.play(); if (p && p.catch) p.catch(function () {}); } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) reintentar(); });
  return {
    iniciar: function (el) { caja = el; clip('espera', true); },
    /* que: 'espera' | 'atento' | 'habla' */
    poner: function (que) {
      if (!caja || que === quiere) return;
      quiere = que;
      if (que === 'espera') { parado = false; clip('espera', true); return; }
      if (!parado) { parado = 'subiendo'; clip('levanta', false, function () { parado = true; if (quiere === 'habla') clip('habla', true); }); return; }
      if (parado === 'subiendo') return;           /* al terminar de pararse sigue lo pedido */
      if (que === 'habla') clip('habla', true);
      else if (actual) actual.loop = false;        /* termina el gesto y se queda atento */
    }
  };
})();
