/* Micrófono: graba, corta solo al terminar de hablar y devuelve un WAV en base64 (16 kHz, mono) */
window.MICROFONO = (function () {
  var activo = null, flujo = null, ctx = null;
  /* El micrófono se pide UNA sola vez: el flujo queda guardado (en silencio) para que el iPad no pregunte en cada toque */
  function sirve() { return flujo && flujo.getAudioTracks().some(function (t) { return t.readyState === 'live' && !t.muted; }); }
  function silenciar(si) { if (flujo) flujo.getAudioTracks().forEach(function (t) { t.enabled = !si; }); }
  function pedir() {
    if (sirve()) { silenciar(false); return Promise.resolve(flujo); }
    if (flujo) flujo.getTracks().forEach(function (t) { t.stop(); });
    flujo = null;
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (f) { flujo = f; return f; });
  }
  function aWav(trozos, total, hz) {
    var todo = new Float32Array(total), p = 0, i;
    trozos.forEach(function (t) { todo.set(t, p); p += t.length; });
    var paso = hz / 16000, n = Math.floor(total / paso), b = new ArrayBuffer(44 + n * 2), d = new DataView(b);
    function txt(o, x) { for (var k = 0; k < x.length; k++) d.setUint8(o + k, x.charCodeAt(k)); }
    txt(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); txt(36, 'data'); d.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) {
      var a = Math.floor(i * paso), z = Math.max(a + 1, Math.floor((i + 1) * paso)), suma = 0, c = 0;
      for (var j = a; j < z && j < total; j++) { suma += todo[j]; c++; }
      var m = Math.max(-1, Math.min(1, c ? suma / c : 0)); d.setInt16(44 + i * 2, m * 32767, true);
    }
    var u = new Uint8Array(b), s = '';
    for (i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return btoa(s);
  }
  /* op: { nivel(0..1), listo(base64 | null), error(e), max, silencio } */
  function empezar(op) {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !Ctx) return op.error(new Error('sin-microfono'));
    var yo = { cancelado: false }; activo = yo;
    if (!ctx || ctx.state === 'closed') ctx = new Ctx();
    if (ctx.resume) ctx.resume();
    yo.terminar = function () { yo.cancelado = true; };
    yo.cancelar = function () { yo.cancelado = true; };
    pedir().then(function (f) {
      function apagar() { if (activo === yo) { activo = null; silenciar(true); } }
      if (yo.cancelado) { apagar(); return op.listo(null); }
      var src = ctx.createMediaStreamSource(f), nodo = ctx.createScriptProcessor(4096, 1, 1);
      var trozos = [], total = 0, hz = ctx.sampleRate, piso = 0.01, hablo = 0, callado = 0, cerrado = false;
      function cerrar(enviar) {
        if (cerrado) return; cerrado = true; nodo.onaudioprocess = null; nodo.disconnect(); src.disconnect(); apagar();
        op.listo(enviar && total > hz * 0.4 ? aWav(trozos, total, hz) : null);
      }
      yo.terminar = function () { cerrar(true); };
      yo.cancelar = function () { cerrar(false); };
      nodo.onaudioprocess = function (e) {
        var x = e.inputBuffer.getChannelData(0), s = 0, seg = x.length / hz;
        for (var i = 0; i < x.length; i++) s += x[i] * x[i];
        var r = Math.sqrt(s / x.length);
        trozos.push(new Float32Array(x)); total += x.length;
        op.nivel(Math.min(1, r * 9));
        var limite = Math.max(0.012, piso * 2.5);
        if (r > limite) { hablo += seg; callado = 0; } else { callado += seg; piso = piso * 0.9 + r * 0.1; }
        var t = total / hz;
        if (hablo > 0.3 && callado > op.silencio) cerrar(true);
        else if (hablo <= 0.3 && t > 8) cerrar(false);
        else if (t > op.max) cerrar(true);
      };
      src.connect(nodo); nodo.connect(ctx.destination);
      op.grabando();
    }).catch(function (e) { if (activo === yo) activo = null; op.error(e); });
  }
  return {
    empezar: empezar,
    terminar: function () { if (activo) activo.terminar(); },
    cancelar: function () { if (activo) activo.cancelar(); }
  };
})();
