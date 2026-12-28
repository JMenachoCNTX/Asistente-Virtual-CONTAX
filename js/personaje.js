/* El contador virtual en video, a pantalla completa.
   espera: tres videos que se turnan (se acerca → camina → café) · escucha: con la tablet · piensa: con la computadora · habla: de pie, mientras responde.
   Cada uno tiene dos formas: vertical y ancha (-h, el contador entero a la izquierda sobre fondo azul para pantallas horizontales).
   Si el equipo no puede mostrar el video, queda la foto de fondo. */
window.PERSONAJE = (function () {
  var TURNOS = { espera: ['espera', 'camina', 'cafe'], escucha: ['lee'], piensa: ['trabaja'], habla: ['habla'] }, cual = 0;
  var caja, actual = null, quiere = '', clips = {}, turno = 0, ancha = null, oculto = false;
  function bajar(n) {
    if (clips[n]) return;
    clips[n] = 'video/' + n + '.mp4?v=1.4';
    /* Se descargan completos al inicio para que no se corten */
    if (window.fetch) fetch(clips[n]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { clips[n] = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); }).catch(function () {});
  }
  function quitar(v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} if (v.parentNode) v.parentNode.removeChild(v); }
  function andar(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function nombre(que, k) { var l = TURNOS[que]; return l[k % l.length] + (ancha ? '-h' : ''); }
  function clip(que) {
    var varios = TURNOS[que].length > 1, n = nombre(que, varios ? cual : 0), seguido = false; bajar(n);
    var mio = ++turno, v = document.createElement('video'), viejo = actual, hecho = false;
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.playsInline = true; v.loop = !varios; v.preload = 'auto';
    v.addEventListener('playing', function () {
      if (hecho) return; hecho = true;
      if (mio !== turno) { quitar(v); return; }
      v.className = 'listo'; actual = v;
      if (viejo) setTimeout(function () { quitar(viejo); }, 700);
    });
    /* Un poco antes de terminar, entra el siguiente (el que acaba se queda quieto en su último cuadro mientras se funden) */
    if (varios) {
      var otro = function () { if (seguido || mio !== turno) return; seguido = true; cual++; clip(que); };
      v.addEventListener('timeupdate', function () { if (v.duration && v.currentTime > 1) { if (v.duration - v.currentTime < 0.7) otro(); else bajar(nombre(que, cual + 1)); } }); v.addEventListener('ended', otro);
    }
    v.src = clips[n]; caja.appendChild(v); andar(v);
  }
  /* Si el equipo lo pausa (ahorro de energía, cambio de app), vuelve a andar */
  function reintentar() { if (!caja || oculto || document.hidden) return; var v = actual || caja.querySelector('video'); if (v && v.paused && !v.ended) andar(v); }
  document.addEventListener('visibilitychange', reintentar); document.addEventListener('touchend', reintentar); setInterval(reintentar, 3000);
  return {
    iniciar: function (el) { caja = el; quiere = 'espera'; this.medir(); window.addEventListener('resize', this.medir); },
    /* Elige el video según la forma de la pantalla (también cuando se gira a mano) */
    medir: function () {
      if (!caja || oculto || !caja.clientHeight) return;
      var a = caja.clientWidth > caja.clientHeight; if (a === ancha) return;
      ancha = a; caja.classList.toggle('ancha', a); clip(quiere); ['escucha', 'piensa', 'habla'].forEach(function (q) { bajar(nombre(q, 0)); });
    },
    /* En modo TV la tablet es solo el control: se apaga el video */
    mostrar: function (si) {
      if (!caja || oculto === !si) return;
      oculto = !si; caja.hidden = !si;
      if (si) { ancha = null; this.medir(); return; }
      turno++; caja.classList.remove('ancha'); actual = null;
      [].slice.call(caja.querySelectorAll('video')).forEach(quitar);
    },
    poner: function (que) { if (!caja || que === quiere) return; quiere = que; if (!oculto) clip(que); }
  };
})();
