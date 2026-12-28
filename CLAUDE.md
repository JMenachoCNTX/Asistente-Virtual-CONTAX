# Asistente Virtual CONTAX

## Para qué sirve
Terminal de consultas por voz: la persona toca el micrófono en la tablet (iPad Air 2, iPadOS 15.8), habla y la IA responde en voz alta en la tablet o en la TV Android. Solo consultas generales; no ve datos de clientes.

## Archivos
- `index.html` — tablet; si detecta una TV (Android/Linux sin pantalla táctil) pasa sola a `tv.html`. `?tablet` lo evita. `estilo.css` — colores comunes.
- `config.js` — versión, Firebase, clave de sitio reCAPTCHA y modelos de IA.
- `conocimiento.js` — lo que sabe el asistente (información pública de contaxbolivia.com). Aquí se le enseña.
- `js/microfono.js` (graba y corta con el silencio), `js/voz.js` (lee en voz alta).
- `js/personaje.js` y `video/` — el contador en video: `espera` (se levanta y se acerca, en bucle continuo) y `habla` (de pie, mientras responde). A pantalla completa; controles pequeños abajo. Salen de un solo video de 5 s hecho por Jhonny con la app Vibes. Al cambiarlos, subir el `?v=` dentro de `personaje.js`.
- Los videos `-h` son la versión ancha (1664×768, el contador entero a la izquierda, sobre fondo azul con bordes difuminados) para pantallas horizontales; ahí el texto y los controles van a la derecha (`.ancha~…`); `personaje.js` elige según la forma de la pantalla. En la tablet, el botón de orientación cambia entre automática, horizontal y vertical.
- **Modo TV:** la tablet queda solo como control (micrófono grande, Inicio, Atrás, Repetir y preguntas rápidas; sin video) y todo se ve en la TV. En modo Tablet, todo en la tablet. La TV usa `js/personaje-tv.js` con imágenes animadas de `anim/` (no `<video>`, porque el navegador de la TV muestra un aviso de pantalla completa). Si cambia el video, regenerar `video/*-h.mp4` y `anim/*.webp`.
- **Voz de la TV:** el navegador de la TV Kenwood no tiene voz, así que `js/voz-tv.js` usa una propia (`src/voz-espeak.js` → `js/voz-espeak.js`, motor meSpeak, GPL, es-la). En modo TV la tablet NUNCA suena. La TTS de Gemini se descartó por ahora: la gratis permite unas 10 al día.
- `js/orbe.js` — esfera animada del modo TV (en lugar del micrófono). **Candado con PIN** en la tablet: esconde modo, orientación y versión; se abre dejando presionado el logo 2 s. Los indicadores de conexión deben ser mínimos: son para el equipo, no para el cliente. No mostrar textos de "buscando".
- `js/enlace.js` — íconos de conexión (TV✓tablet, sin internet, sonido) y recarga si el navegador guardó una versión vieja. La TV deja su informe en `salas/{código}/tv/diag` para saber por qué no suena.
- `src/nube.js` — Firebase (IA y enlace con la TV). Se compila a `js/nube.js` con `npm install` y `npm run compilar`. No editar `js/nube.js`.
- `reglas-base-de-datos.json` — copia de las reglas de Realtime Database.

## Servicios
- Firebase `asistente-virtual-contax` (cuenta info@contaxbolivia.com), plan gratis Spark. IA: Firebase AI Logic (Gemini Developer API), protegida con App Check.
- Realtime Database: `salas/{código de 6 números}/mensaje` y `/tv`. Guarda solo el último mensaje.
- Se publica con GitHub Pages, rama `main`, en `asistente.contaxbolivia.com` (archivo `CNAME`, no borrar; DNS en Squarespace; dominio autorizado en la clave reCAPTCHA).
- La TV se gira a mano (botón «Pantalla» en la pantalla del código; OK en el control la vuelve a abrir). En `tv.html` las medidas usan `--a` y `--b` en vez de `vw` y `vh`.
- El micrófono se pide una sola vez por sesión: `microfono.js` guarda el flujo en silencio.

## Cuidados
- **Repositorio PÚBLICO:** nunca subir claves privadas ni datos de clientes.
- La versión gratis de Gemini puede usar lo que se consulta para mejorar los servicios de Google. No conectar datos de clientes así.
- Al cambiar algo: subir `version` en `config.js` y el `?v=` de `index.html` y `tv.html`.
- Compatibilidad: Safari 15 y navegadores viejos de TV. `src/compatibilidad.js` agrega lo que les falta (p. ej. `AbortSignal.any`). Al actualizar Firebase, probar borrando esas funciones: en una computadora moderna el error no se ve.
