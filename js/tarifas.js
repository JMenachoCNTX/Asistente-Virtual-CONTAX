/* Precios en vivo: los mismos de la Pasarela de pagos del Panel NUMMEROS (acción pública pas_config, sin datos de clientes).
   Si se cambia un precio en el Panel, el asistente lo sabe solo (revisa cada 15 minutos). Guarda la última copia por si no hay respuesta. */
window.TARIFAS = (function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbz5vQn78Hmcw_NwIIg0c33WEsmrXrYRgARwlmrJqOjM_h-yz-whXbAeoaqWCdI_3TqK2A/exec';
  var VAL = { sinMov: 30, enFecha: 50, fueraFecha: 60, premium: 95, fact: 20 }, val = VAL, texto = '', DEF = 'Plan Básico 30 bolivianos. Plan Estándar 50 bolivianos hasta fin de mes o 60 del 1 al 5. Plan Premium 95 bolivianos al mes. Suscripción de facturación 20 bolivianos al mes. Precio del balance: confirmarlo por WhatsApp.';
  try { texto = localStorage.getItem('cx-tarifas') || ''; val = JSON.parse(localStorage.getItem('cx-valores')) || VAL; } catch (e) {}
  function armar(c) {
    var p = c.precios || {}, l = [], b = c.eeff && c.eeff.actual, nuevo = c.eeff && (c.eeff.cupos || []).filter(function (x) { return x.nitDesde && x.libres > 0; })[0];
    if (!(p.sinMov > 0 && p.enFecha > 0 && p.fueraFecha > 0 && p.premium > 0 && p.fact > 0)) return '';
    l.push('- Declaración mensual: Plan Básico ' + p.sinMov + ' bolivianos; Plan Estándar ' + p.enFecha + ' bolivianos hasta fin de mes o ' + p.fueraFecha + ' después; Plan Premium ' + p.premium + ' bolivianos al mes.');
    l.push('- Suscripción de facturación: ' + p.fact + ' bolivianos al mes.');
    if (b && b.precio && !c.eeff.agotado) l.push('- Balance de la gestión ' + c.eeff.gestion + ' habilitado hoy: ' + b.nombre + ', ' + b.precio + ' bolivianos. Es por cupos: cuando se llenan, el precio sube.' + (nuevo && nuevo.n !== b.n ? ' Para NIT abiertos desde ' + fecha(nuevo.nitDesde) + ': ' + nuevo.nombre + ', ' + nuevo.precio + ' bolivianos.' : ''));
    else l.push('- Balance: confirmar el precio por WhatsApp.');
    if (p.eeffOtros) l.push('- Balance para otros rubros (no repartidores): desde ' + p.eeffOtros + ' bolivianos.');
    if (c.ufv && c.ufv.valor) l.push('- UFV de hoy: ' + String(c.ufv.valor).replace('.', ',') + ' bolivianos.');
    return l.join('\n');
  }
  /* Precios sueltos para las respuestas fijas (respuestas.js) */
  function numeros(c) {
    var p = c.precios, e = c.eeff || {}, b = !e.agotado && e.actual, n = (e.cupos || []).filter(function (x) { return x.nitDesde && x.libres > 0; })[0], o = {};
    ['sinMov', 'enFecha', 'fueraFecha', 'premium', 'fact', 'eeffOtros'].forEach(function (k) { if (p[k]) o[k] = p[k]; });
    if (b && b.precio) { o.balPrecio = b.precio; o.balGestion = e.gestion; if (n && n.n !== b.n && /-10-01$/.test(n.nitDesde)) o.balNuevo = n.precio; }
    return o;
  }
  function fecha(f) { return new Date(f + 'T12:00:00').toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function traer() {
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'pas_config' }) })
      .then(function (r) { return r.json(); }).then(function (c) { var t = c && c.ok && armar(c); if (t) { texto = t; val = numeros(c); try { localStorage.setItem('cx-tarifas', t); localStorage.setItem('cx-valores', JSON.stringify(val)); } catch (e) {} } if (window.TARIFAS.alLlegar) window.TARIFAS.alLlegar(); })
      .catch(function (e) { console.warn('tarifas', e); });
  }
  traer(); setInterval(traer, 900000);
  return { valores: function () { return val; }, texto: function () { return texto || DEF; }, armar: armar };
})();
