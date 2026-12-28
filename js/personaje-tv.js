/* El contador virtual en la TV, como imagen animada (WebP) y no como video:
   los navegadores de TV (p. ej. BrowseHere) ofrecen "pantalla completa" cada vez que aparece un <video>. Mismas funciones que personaje.js */
window.PERSONAJE = (function () {
  var caja, img = {}, quiere = 'espera';
  function ver() { for (var n in img) img[n].className = n === quiere && img[n].lista ? 'listo' : ''; }
  return {
    iniciar: function (el) {
      caja = el;
      ['espera', 'habla'].forEach(function (n) {
        var i = document.createElement('img'); i.alt = ''; img[n] = i;
        i.onload = function () { i.lista = true; ver(); }; i.src = 'anim/' + n + '.webp?v=1.1'; caja.appendChild(i);
      });
      this.medir(); window.addEventListener('resize', this.medir);
    },
    medir: function () { if (caja && caja.clientHeight) caja.classList.toggle('ancha', caja.clientWidth > caja.clientHeight); },
    poner: function (que) { if (que === quiere) return; quiere = que; if (img[que] && !img[que].lista) return; ver(); }
  };
})();
