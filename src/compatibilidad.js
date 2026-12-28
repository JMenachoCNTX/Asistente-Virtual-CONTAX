/* Funciones que les faltan a los navegadores antiguos y que usa el SDK de Firebase.
   AbortSignal.any no existe antes de Safari 17.4 / Chrome 116: sin esto, en el iPad (iPadOS 15.8) falla TODA consulta a la IA. */
if (typeof AbortSignal !== 'undefined' && !AbortSignal.any) {
  AbortSignal.any = function (senales) {
    const c = new AbortController(), lista = Array.from(senales);
    const cortar = s => { if (!c.signal.aborted) c.abort(s.reason); };
    for (const s of lista) {
      if (s.aborted) { cortar(s); break; }
      s.addEventListener('abort', () => cortar(s), { once: true });
    }
    return c.signal;
  };
}
if (typeof crypto !== 'undefined' && !crypto.randomUUID) {
  crypto.randomUUID = () => '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
}
