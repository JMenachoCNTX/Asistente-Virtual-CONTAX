/* Voz propia para equipos cuyo navegador no sabe leer en voz alta (p. ej. la TV). Corre aparte (Web Worker) para no trabar la imagen.
   Motor: meSpeak / eSpeak (licencia GPL). Se compila a js/voz-espeak.js con: npm run compilar */
import mespeak from 'mespeak';
import config from 'mespeak/src/mespeak_config.json';
import voz from 'mespeak/voices/es-la.json';
mespeak.loadConfig(config); mespeak.loadVoice(voz);
self.onmessage = function (e) {
  var wav = null;
  try { wav = mespeak.speak(e.data.texto, { voice: 'es-la', variant: 'm3', pitch: 38, speed: 148, wordgap: 1, amplitude: 100, rawdata: 'ArrayBuffer' }); } catch (x) { console.error(x); }
  self.postMessage({ n: e.data.n, wav: wav }, wav ? [wav] : []);
};
self.postMessage({ listo: true });
