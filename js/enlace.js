/* Íconos de conexión (sin texto): TV + tablet unidas ✓, separadas ✕, sin internet, con o sin sonido */
window.ENLACE = (function () {
  var P = {
    tv: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    tablet: '<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M11 18.5h2"/>',
    red: '<path d="M2 8.5a15 15 0 0 1 5-3M12 5c3.800 0 7.300 1.300 10 3.500M5.500 12.500a10 10 0 0 1 4-2.300M15 10.400a10 10 0 0 1 3.500 2.100M9 16a4.500 4.500 0 0 1 6 0M12 20h.01M3 2l18 20"/>',
    son: '<path d="M4 9v6h4l5 4V5L8 9H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',
    nosn: '<path d="M4 9v6h4l5 4V5L8 9H4zM17 9.500l5 5M22 9.500l-5 5"/>',
    si: '<path d="M6 12.500l4 4 8-9"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>'
  };
  function s(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  return {
    /* e: { otro ('tablet' o 'tv': muestra solo ese equipo y el check), internet, unidas (true/false/null = no aplica), sonido (true/false/null) } */
    pintar: function (el, e) {
      var h = '', t = [];
      if (!e.internet) { h = '<span class="en mal">' + s('red') + '</span>'; t.push('Sin internet'); }
      else {
        if (e.unidas !== null) {
          h += '<span class="en ' + (e.unidas ? 'bien' : 'mal') + '">' + (e.otro ? s(e.otro) : s('tv')) + '<b>' + s(e.unidas ? 'si' : 'no') + '</b>' + (e.otro ? '' : s('tablet')) + '</span>';
          t.push(e.unidas ? 'TV y tablet conectadas' : 'TV y tablet sin conectar');
        }
        if (e.sonido !== null) { h += '<span class="en ' + (e.sonido ? '' : 'mal') + '">' + s(e.sonido ? 'son' : 'nosn') + '</span>'; t.push(e.sonido ? 'Con sonido' : 'Sin sonido'); }
      }
      if (el.getAttribute('data-h') === h) return;
      el.setAttribute('data-h', h); el.innerHTML = h; el.setAttribute('role', 'img'); el.setAttribute('aria-label', t.join('. '));
    }
  };
})();
/* Siempre la última versión: si el navegador guardó una vieja, recarga una vez */
(function () {
  if (!window.fetch || /[?&]u=/.test(location.search)) return;
  fetch('config.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
    var v = (/version: '([^']+)'/.exec(t) || [])[1];
    if (v && v !== window.CONFIG.version) location.replace(location.pathname + '?u=' + v + (/[?&]tablet/.test(location.search) ? '&tablet' : ''));
  }).catch(function () {});
})();
