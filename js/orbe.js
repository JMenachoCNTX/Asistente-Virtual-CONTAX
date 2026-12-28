/* Esfera animada del modo TV (reemplaza al micrófono): ondas en los azules de CONTAX.
   Estados: espera, escuchando (se mueve con la voz), pensando (gira), respondiendo */
window.ORBE = (function () {
  var cv, c, activo = false, est = 'espera', niv = 0, amp = 0.2, giro = 0, vel = 0, t = 0, antes = 0, brillo = 0;
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ONDAS = [['47,107,255', 1.5, 0, 1], ['111,208,255', 2.1, 1.7, 0.82], ['120,140,255', 1.2, 3.1, 0.92], ['255,255,255', 2.6, 4.4, 0.5], ['5,55,160', 1.8, 5.2, 1.1]];
  function dibujar() {
    var L = cv.width, m = L / 2, R = L * 0.492, i, x, k, g;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, L, L);
    c.save(); c.beginPath(); c.arc(m, m, R, 0, 6.2832); c.clip();
    g = c.createRadialGradient(m, m * 0.8, R * 0.05, m, m, R);
    g.addColorStop(0, 'rgb(' + Math.round(20 + brillo * 30) + ',' + Math.round(66 + brillo * 50) + ',170)'); g.addColorStop(0.55, '#0a2a66'); g.addColorStop(1, '#030f28');
    c.fillStyle = g; c.fillRect(0, 0, L, L);
    c.globalCompositeOperation = 'lighter'; c.translate(m, m); c.rotate(giro);
    for (i = 0; i < ONDAS.length; i++) {
      var o = ONDAS[i], A = R * amp * o[3], N = 36, arr = [];
      for (k = 0; k <= N; k++) { x = k / N * 2 - 1; var e = 1 - x * x; arr.push([x * R, A * e * e * Math.sin(x * 3.1 * o[1] + t * (1.1 + i * 0.23) + o[2])]); }
      c.beginPath(); c.moveTo(arr[0][0], arr[0][1]);
      for (k = 1; k <= N; k++) c.lineTo(arr[k][0], arr[k][1]);
      for (k = N; k >= 0; k--) c.lineTo(arr[k][0], -arr[k][1] * 0.72);
      c.closePath(); c.fillStyle = 'rgba(' + o[0] + ',' + (o[0] === '255,255,255' ? 0.3 : 0.42) + ')'; c.fill();
    }
    c.restore();
    /* borde de vidrio */
    g = c.createLinearGradient(0, m - R, 0, m + R); g.addColorStop(0, 'rgba(200,225,255,.75)'); g.addColorStop(0.45, 'rgba(90,140,230,.18)'); g.addColorStop(1, 'rgba(111,208,255,.45)');
    c.beginPath(); c.arc(m, m, R, 0, 6.2832); c.strokeStyle = g; c.lineWidth = L * 0.008; c.stroke();
    g = c.createRadialGradient(m, m - R * 0.72, 0, m, m - R * 0.72, R * 0.62); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.save(); c.beginPath(); c.arc(m, m, R, 0, 6.2832); c.clip(); c.fillStyle = g; c.fillRect(0, 0, L, L); c.restore();
  }
  function cuadro(a) {
    if (!activo) return; requestAnimationFrame(cuadro);
    var d = a - antes; if (d < 24) return; antes = a; d = Math.min(d, 60) / 1000;
    var meta = est === 'escuchando' ? 0.16 + niv * 0.8 : est === 'pensando' ? 0.34 : est === 'respondiendo' ? 0.36 + 0.16 * Math.sin(a / 170) * Math.sin(a / 410) : 0.2 + 0.05 * Math.sin(a / 1300);
    var mv = est === 'pensando' ? 3.4 : 0, r = quieto ? 0.25 : 1;
    amp += (Math.min(meta, 0.85) * (quieto ? 0.6 : 1) - amp) * 0.22; vel += (mv * r - vel) * (est === 'pensando' ? 0.08 : 0.2); niv *= 0.86;
    brillo += ((est === 'espera' ? 0 : 1) - brillo) * 0.08;
    t += d * (est === 'espera' ? 1 : 2.6) * r; giro += vel * d;
    if (!vel || (est !== 'pensando' && vel < 0.05)) { giro += (Math.round(giro / Math.PI) * Math.PI - giro) * 0.16; }
    dibujar();
  }
  return {
    mostrar: function (el, si) { cv = el; c = c || cv.getContext('2d'); if (si === activo) return; activo = si; if (si) requestAnimationFrame(cuadro); },
    estado: function (e) { est = e === 'permiso' ? 'espera' : e; },
    nivel: function (n) { niv = Math.max(niv, n); }
  };
})();
