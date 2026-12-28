/* Teclado de números propio: no depende del teclado del iPad (en pantalla completa a veces no se abre).
   TECLADO.poner(input, contenedor): dibuja los botones y escribe en el input. */
window.TECLADO = (function () {
  return {
    poner: function (inp, caja) {
      inp.readOnly = true; inp.setAttribute('inputmode', 'none'); caja.className = 'teclas';
      function tocar(k) { var v = inp.value; inp.value = k === 'borrar' ? v.slice(0, -1) : (v + k).slice(0, inp.maxLength); }
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'borrar'].forEach(function (k) {
        var b = document.createElement(k ? 'button' : 'span');
        if (k) {
          b.type = 'button'; b.setAttribute('aria-label', k === 'borrar' ? 'Borrar' : k);
          if (k === 'borrar') b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5h12a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 19H8l-6-7zM11 9.500l5 5M16 9.500l-5 5"/></svg>'; else b.textContent = k;
          b.onclick = function () { tocar(k); };
        }
        caja.appendChild(b);
      });
      document.addEventListener('keydown', function (e) {           /* también sirve un teclado físico */
        if (!inp.offsetParent) return;
        if (/^\d$/.test(e.key)) tocar(e.key); else if (e.key === 'Backspace') { e.preventDefault(); tocar('borrar'); }
      });
    }
  };
})();
