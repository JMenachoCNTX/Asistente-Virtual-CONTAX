/* ASISTENTE VIRTUAL CONTAX · Configuración
   Estos datos de Firebase son públicos por diseño (identifican el proyecto, no son contraseñas).
   NUNCA poner aquí claves de DeepSeek, Gemini ni datos de clientes: el repositorio es público. */
window.CONFIG = {
  version: '1.5',
  firebase: {
    apiKey: 'AIzaSyBpM9KykHm7H0zeMGCD7ub50bw9irpo-eA',
    authDomain: 'asistente-virtual-contax.firebaseapp.com',
    databaseURL: 'https://asistente-virtual-contax-default-rtdb.firebaseio.com',
    projectId: 'asistente-virtual-contax',
    storageBucket: 'asistente-virtual-contax.firebasestorage.app',
    messagingSenderId: '404207460179',
    appId: '1:404207460179:web:8718d13b992632af7c8ba6'
  },
  recaptcha: '6LcUblIuAAAAAHJKNyvn-oJGSQXfjZ9estY_DNrx',                       // clave de sitio (pública) de App Check
  modelos: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'],  // si falla uno, usa el siguiente
  vozNube: 'https://voz-contax.jhonnymenacho04.workers.dev',   // voz natural (ElevenLabs). Si falla, solo se muestra el texto
  maxGrabacion: 25,                    // segundos máximos de grabación
  silencio: 1.8,                       // segundos de silencio para terminar solo
  quitarRespuestas: [],                // códigos (g…) de audios.html que la tablet debe olvidar
  reiniciarPin: '1',                   // si alguien olvida el PIN: cambiar este número y subir la versión; borra el PIN de las tablets
  olvidar: 90                          // segundos sin uso para borrar la charla anterior
};
