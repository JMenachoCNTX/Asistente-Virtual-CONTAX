# Asistente Virtual CONTAX

## Para qué sirve
Terminal de consultas por voz: la persona toca el micrófono en la tablet (iPad Air 2, iPadOS 15.8), habla y la IA responde en voz alta en la tablet o en la TV Android. Solo consultas generales; no ve datos de clientes.

## Archivos
- `index.html` — tablet; si detecta una TV (Android/Linux sin pantalla táctil) pasa sola a `tv.html`. `?tablet` lo evita. `estilo.css` — colores comunes.
- `config.js` — versión, Firebase, clave de sitio reCAPTCHA y modelos de IA.
- `conocimiento.js` — lo que sabe el asistente. Sale del «Conocimiento IA» del Panel NUMMEROS (Configuración), NO de contaxbolivia.com, que tenía datos viejos. `js/tarifas.js` — precios en vivo desde la Pasarela (`pas_config`, público).
- `js/microfono.js` (graba y corta con el silencio).
- `js/personaje.js` y `video/` — el contador en video. En espera se turnan `espera` → `camina` → `cafe`; `lee` (tablet) mientras escucha, `trabaja` (computadora) mientras piensa y `habla` mientras responde (lista `TURNOS` en `personaje.js` y `personaje-tv.js`). A pantalla completa; controles pequeños abajo. Los hizo Jhonny (Vibes y otros, 9:16). Los nuevos: vertical 960×1280 y `-h` 1950×900, sobre fondo (0,17,45), leyendo el color como bt601. Al cambiarlos, subir el `?v=` dentro de `personaje.js`.
- Los videos `-h` son la versión ancha (1664×768, el contador entero a la izquierda, sobre fondo azul con bordes difuminados) para pantallas horizontales; ahí el texto y los controles van a la derecha (`.ancha~…`); `personaje.js` elige según la forma de la pantalla. En la tablet, el botón de orientación cambia entre automática, horizontal y vertical.
- **Modo TV:** la tablet queda solo como control (micrófono grande, Inicio, Atrás, Repetir y preguntas rápidas; sin video) y todo se ve en la TV. En modo Tablet, todo en la tablet. La TV usa `js/personaje-tv.js`, que dibuja en un lienzo (WebCodecs) los MISMOS `video/*.mp4` de la tablet; no usa `<video>` porque el navegador de la TV muestra un aviso de pantalla completa. Si la TV no puede, usa las imágenes de `anim/` (menor calidad). **No cambiar nunca los colores del video** (Jhonny lo rechazó); el `--fondo` de `tv.html` es `#011129`, igual al fondo del video. Si cambia un video: `python3 src/indice-video.py` y regenerar `anim/`.
- **Voz:** SOLO la natural «Contador Virtual» de ElevenLabs (cuenta info@contaxbolivia.com, plan Starter). `js/voz.js` la pide al servicio `voz-contax` de Cloudflare (código en el repo `PortalNUMMEROS`, carpeta `voz-contax/`; secreto `ELEVENLABS_API_KEY`). La tablet encarga el audio con su pase de App Check y la TV (`window.ES_TV`) lo recoge con la huella (sha256) del mismo texto. En modo TV la tablet NUNCA suena. **Si no hay audio (créditos, internet) no habla nadie: queda el texto.** No volver a poner voces robóticas (Jhonny las rechazó).
- **Respuestas fijas:** `respuestas.js` tiene un texto por tema; la IA solo elige el tema (`tema`) y siempre se dice lo mismo, así el audio se paga una vez. Los precios entran en vivo ({llaves}). Lo que no está ahí lo contesta la IA y la tablet lo recuerda para siempre (`cx-aprendidas`; si nombra precios, hasta que cambien). También se anota en el servicio de voz para revisarlo en `audios.html`; para que la tablet olvide una mala: su código en `quitarRespuestas` de `config.js`. Los audios se guardan para siempre en Cloudflare. `audios.html` — escuchar y descargar los MP3 (TikTok, portales).
- `js/orbe.js` — esfera animada del modo TV (en lugar del micrófono). **Candado con PIN** en la tablet: esconde modo, orientación y versión; se abre dejando presionado el logo 2 s. Usa teclado propio (`js/teclado.js`), porque el del iPad no se abría. Si olvidan el PIN: «Olvidé el PIN» + código de 6 números de la TV; o cambiar `reiniciarPin` en `config.js` y publicar (borra el PIN de todas las tablets). Los indicadores de conexión deben ser mínimos: son para el equipo, no para el cliente. No mostrar textos de "buscando".
- `js/enlace.js` — íconos de conexión (TV✓tablet, sin internet, sonido) y **actualización automática**: TV y tablet revisan `config.js` cada 5 minutos y se recargan solas cuando nadie las usa (`ACTUALIZAR.libre`); la TV vuelve directo al contador sin pedir OK. Por eso `version` SIEMPRE se debe subir al publicar. La TV deja su informe en `salas/{código}/tv/diag` para saber por qué no suena.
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
- Logo: `img/contax-horizontal-negativo.svg`, versión de dos tonos del manual de marca para fondos oscuros. Sin transparencia.
- Botones de la TV: solo íconos, sin texto. La esfera no gira al pensar (pedido de Jhonny).
