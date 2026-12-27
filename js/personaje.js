/* El contador virtual en video, a pantalla completa.
   espera: se levanta y se acerca, y vuelve a empezar solo (siempre en movimiento) · habla: de pie, mientras responde.
   Si el equipo no puede mostrar el video, queda la foto de fondo. */
window.PERSONAJE = (function () {
  var caja, actual = null, quiere = '', clips = {}, turno = 0;
  ['espera', 'habla'].forEach(function (n) {
    clips[n] = 'video/' + n + '.mp4?v=0.3';
    /* Se descargan completos al inicio para que no se corten */
    if (window.fetch) fetch(clips[n]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { clips[n] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); }).catch(function () {});
  });
  function quitar(v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} if (v.parentNode) v.parentNode.removeChild(v); }
  function andar(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function clip(n) {
    var mio = ++turno, v = document.createElement('video'), viejo = actual, hecho = false;
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.playsInline = true; v.loop = true; v.preload = 'auto';
    v.addEventListener('playing', function () {
      if (hecho) return; hecho = true;
      if (mio !== turno) { quitar(v); return; }
      v.className = 'listo'; actual = v;
      if (viejo) setTimeout(function () { quitar(viejo); }, 700);
    });
    v.src = clips[n]; caja.appendChild(v); andar(v);
  }
  /* Si el equipo lo pausa (ahorro de energía, cambio de app), vuelve a andar */
  function reintentar() { if (!caja || document.hidden) return; var v = actual || caja.querySelector('video'); if (v && v.paused) andar(v); }
  document.addEventListener('visibilitychange', reintentar); document.addEventListener('touchend', reintentar); setInterval(reintentar, 3000);
  return {
    iniciar: function (el) { caja = el; quiere = 'espera'; clip('espera'); },
    poner: function (que) { if (!caja || que === quiere) return; quiere = que; clip(que); }
  };
})();
