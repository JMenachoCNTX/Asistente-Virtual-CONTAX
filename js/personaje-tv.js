/* El contador virtual en la TV: el MISMO video de la tablet (video/*.mp4, sin cambiar color ni calidad), dibujado en un lienzo.
   No se usa <video> porque el navegador de la TV ofrece "pantalla completa" cada vez que aparece uno.
   video/*.json dice dónde está cada cuadro (se hacen con src/indice-video.py). Si la TV no puede, usa las imágenes animadas de anim/. */
window.PERSONAJE = (function () {
  /* espera: tres videos que se turnan · escucha: con la tablet · piensa: con la computadora · habla: responde */
  var TURNOS = { espera: ['espera', 'camina', 'cafe'], escucha: ['lee'], piensa: ['trabaja'], habla: ['habla'] }, cual = 0;
  var V = '?v=1.4', caja, quiere = '', ancha = null, datos = {}, actual = null, vivos = [], turno = 0, plan = window.VideoDecoder && window.EncodedVideoChunk && window.fetch ? 'video' : 'imagen', img = {}, falla = '';
  function traer(n) {
    return datos[n] || (datos[n] = Promise.all([
      fetch('video/' + n + '.json' + V).then(function (r) { if (!r.ok) throw Error('indice'); return r.json(); }),
      fetch('video/' + n + '.mp4' + V).then(function (r) { if (!r.ok) throw Error('video'); return r.arrayBuffer(); })
    ]).then(function (x) { x[0].bytes = new Uint8Array(x[1]); x[0].d = Uint8Array.from(atob(x[0].desc), function (c) { return c.charCodeAt(0); }); return x[0]; }));
  }
  /* Un clip en su propio lienzo: se repite sin fin o, si hay alAcabar, avisa un poco antes del final y se queda en el último cuadro */
  function clip(x, alEmpezar, alFallar, alAcabar) {
    var cv = document.createElement('canvas'), c, cola = [], i = 0, vuelta = 0, ini = 0, avisado = false, vivo = true, dec, pintado = false, reloj = setTimeout(function () { if (!pintado) mal('sin cuadros'); }, 6000);
    cv.width = x.ancho; cv.height = x.alto; c = cv.getContext('2d', { alpha: false });
    function parar() { if (!vivo) return; vivo = false; clearTimeout(reloj); cola.forEach(function (f) { f.close(); }); cola = []; try { dec.close(); } catch (e) {} if (cv.parentNode) cv.parentNode.removeChild(cv); }
    function mal(m) { if (!vivo) return; parar(); alFallar(m); }
    function dar() {
      while (vivo && cola.length + dec.decodeQueueSize < 8 && !(alAcabar && vuelta)) {
        var q = x.cuadros[i];
        dec.decode(new EncodedVideoChunk({ type: q[3] ? 'key' : 'delta', timestamp: q[2] + vuelta * x.dur, data: x.bytes.subarray(q[0], q[0] + q[1]) }));
        if (++i >= x.cuadros.length) { i = 0; vuelta++; if (alAcabar) dec.flush().catch(function () {}); }
      }
    }
    function cuadro(a) {
      if (!vivo) return; requestAnimationFrame(cuadro);
      try { dar(); } catch (e) { return mal(e.message); }
      if (!cola.length) return;
      if (!ini || a - ini - cola[0].timestamp / 1000 > 400) ini = a - cola[0].timestamp / 1000;       /* si se atrasó, sigue desde aquí */
      var t = (a - ini) * 1000, f = null;
      if (alAcabar && !avisado && t > x.dur - 7e5) { avisado = true; alAcabar(); }
      while (cola.length && cola[0].timestamp <= t + 4000) { if (f) f.close(); f = cola.shift(); }
      if (!f) return;
      c.drawImage(f, 0, 0, cv.width, cv.height); f.close();
      if (!pintado) { pintado = true; clearTimeout(reloj); alEmpezar(); }
    }
    dec = new VideoDecoder({ output: function (f) { if (vivo) cola.push(f); else f.close(); }, error: function (e) { mal(e.message); } });
    try { dec.configure({ codec: x.codec, codedWidth: x.ancho, codedHeight: x.alto, description: x.d }); requestAnimationFrame(cuadro); } catch (e) { setTimeout(function () { mal(e.message); }, 0); }
    return { lienzo: cv, parar: parar };
  }
  function nombre(que, k) { var l = TURNOS[que]; return l[k % l.length] + (ancha ? '-h' : ''); }
  function mostrar() {
    if (plan === 'imagen') return imagenes();
    var mio = ++turno, l = TURNOS[quiere], varios = l.length > 1, n = nombre(quiere, varios ? cual : 0);
    if (varios) traer(nombre(quiere, cual + 1)).catch(function () {});
    traer(n).then(function (x) {
      if (mio !== turno) return;
      var k = clip(x, function () {
        k.lienzo.className = 'listo'; var antes = vivos.slice(0, vivos.indexOf(k)); vivos = vivos.slice(vivos.indexOf(k)); setTimeout(function () { antes.forEach(function (c) { c.parar(); }); }, 700);
      }, respaldo, varios ? function () { if (mio === turno) { cual++; mostrar(); } } : null);
      actual = k; vivos.push(k); caja.appendChild(k.lienzo);
    }).catch(function (e) { delete datos[n]; respaldo(e.message); });
  }
  function respaldo(m) {
    if (plan === 'imagen') return; falla = m; console.warn('personaje', m); plan = 'imagen'; turno++;
    vivos.forEach(function (c) { c.parar(); }); vivos = []; actual = null; [].slice.call(caja.querySelectorAll('canvas')).forEach(function (l) { caja.removeChild(l); }); imagenes();
  }
  function imagenes() {
    var que = quiere === 'habla' ? 'habla' : 'espera';
    ['espera', 'habla'].forEach(function (n) {
      if (!img[n]) { var i = img[n] = document.createElement('img'); i.alt = ''; i.onload = function () { i.lista = true; imagenes(); }; i.src = 'anim/' + n + '.webp' + V; caja.appendChild(i); }
      if (img[que] && img[que].lista) img[n].className = n === que ? 'listo' : '';
    });
  }
  function medir() {
    if (!caja || !caja.clientHeight) return; var a = caja.clientWidth > caja.clientHeight; if (a === ancha) return;
    ancha = a; caja.classList.toggle('ancha', a); mostrar();
    if (plan === 'video') ['escucha', 'piensa', 'habla'].forEach(function (q) { traer(nombre(q, 0)).catch(function () {}); });
  }
  return {
    iniciar: function (el) { caja = el; quiere = 'espera'; medir(); window.addEventListener('resize', medir); },
    medir: medir,
    poner: function (que) { if (!caja || que === quiere) return; quiere = que; mostrar(); },
    como: function () { return plan + (falla ? ' (' + falla + ')' : ''); }
  };
})();
