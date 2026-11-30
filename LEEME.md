# Pixel TV Web

## 1. Publicar la página (Firebase Hosting, gratis, mismo proyecto que la app)
    npm i -g firebase-tools
    firebase login
    firebase use pixel-tv-9ee76
    firebase deploy --only hosting
Queda en https://pixel-tv-9ee76.web.app  (esa es la dirección que abrís en iPhone / Smart TV).

## 2. Proxy (necesario si tu lista usa http://)
1. Entrá a dash.cloudflare.com → Workers → Create → pegá `proxy/worker.js`.
2. Cambiá `ALLOWED` por tus dominios de Firebase Hosting.
3. En `public/index.html` poné `const PROXY="https://TU-WORKER.workers.dev/?u="` y volvé a hacer `firebase deploy`.

## 3. Firebase Console
- Authentication → Settings → Authorized domains: agregá `pixel-tv-9ee76.web.app`.
- Si el login falla con "api-key not valid": Google Cloud Console → Credenciales → la clave → quitar restricción "Android apps" (o agregar "Sitios web").

## 4. Botón "Descargar" y PWA (iPhone)
- El botón 3D de descarga está en la barra superior y en la pantalla de login. iPhone → guía para instalar como PWA; Android y Smart TV → APK (`const APK` dentro de `index.html`); PC → "Muy pronto".
- Para que iPhone pueda instalarla, subí TODOS estos archivos juntos, en la misma carpeta que `index.html`: `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`.
- La PWA solo se instala si la página se sirve por **https** (Netlify / Firebase Hosting ya lo hacen).

## 5. Cambios nuevos
- **iPhone:** al tocar "iPhone" (o el botón Descargar desde un iPhone) abre directo la guía animada para agregar a la pantalla de inicio. Apple no permite instalar con un solo toque sin que la persona use Compartir → "Agregar a pantalla de inicio".
- **Reproductor:** controles propios (play, ±10 s, barra, volumen, velocidad, ajuste, PiP, pantalla completa, doble toque ±10 s). En iPhone prueba HLS nativo y, si falla, hls.js.
- **Cartel de Netlify:** `NETLIFY_BANNER` (en `index.html`) reserva ese espacio abajo. Poné 0 si lo quitás (reclamando el sitio) o si usás Firebase Hosting.
- Agregá tu dominio de Netlify/Firebase en `ALLOWED` de `worker.js`.

## 6. Sesión y estado (nuevo)
- **Sin parpadeo de login:** al abrir, se muestra el logo de carga hasta que Firebase confirma la sesión; el login solo aparece si de verdad no hay sesión.
- **Recuerda dónde estabas:** categoría, posición del scroll, serie abierta y canal/película/episodio en reproducción se guardan en el dispositivo (12 h) y se restauran al volver a abrir la página.
- **Botón Atrás del celular/navegador:** cierra el reproductor, la serie o "Ver más" en vez de sacarte de la página.
- **Catálogo en caché (IndexedDB):** entra al instante con lo último descargado y se actualiza por detrás.
- Al cerrar sesión se borra todo lo guardado.

## 7. Varias listas + panel nuevo
- **Admin → «Listas y servidor»:** la lista principal queda igual y debajo podés agregar todas las listas adicionales que quieras (Xtream o M3U), con nombre, activar/pausar, «Probar conexión» y eliminar. Se guardan dentro de `settings/server` (campo `extraLists`), así que **no hace falta tocar las reglas de Firestore**.
- **Web (index.html):** mezcla la principal con las adicionales activas. Cada lista usa sus propias credenciales para canales, películas, series y guía. Si una lista falla, el resto sigue funcionando y aparece un aviso.
- Si dos listas tienen una categoría con el mismo nombre, la de la lista adicional se muestra como «Nombre · Lista».
- **Admin → Categorías:** ahora muestra las categorías de todas las listas para ocultar / renombrar / poner imagen.
- La app **Android** sigue leyendo solo la lista principal (hay que agregarle lo mismo aparte).
- Panel rediseñado: menú lateral (arriba en el celular), tarjetas, estadísticas y avisos nuevos.

## 8. Novedades de esta versión
- **Ficha 3D con efecto glass:** al tocar una película (o serie) ya no arranca directo: primero se ve la ficha con póster que se inclina con el mouse, fondo difuminado animado, puntaje en anillo, año / duración / género, sinopsis, reparto, director, tráiler, «Continuar donde quedé» y «Más de esta categoría». La info sale del servidor Xtream (`get_vod_info`); en listas M3U solo se ve el nombre y la categoría porque ese formato no trae sinopsis.
- **Juntada:** el botón 🎉 ahora explica qué es y cómo se usa en 3 pasos, crea la sala, muestra el código en fichas 3D, lo manda por WhatsApp / copia / comparte, cuenta cuántos hay en la sala y tiene «Terminar juntada». Para unirse: ⚙ Ajustes → «Juntada» (también en Mi perfil).
- **Admin:** menú con nombres más claros, cada pantalla explica para qué sirve, «Resumen» muestra las listas conectadas, y «Listas de canales» tiene «Buscar en Firebase» (detecta listas de la app) y «Agregar varias de una vez».
- Subí todo junto (index.html, admin.html, sw.js): el `sw.js` cambió de versión para que se actualice la caché.

## 9. Juntada por link, amigos y en línea (necesita 2 ajustes en Firebase)
1. **Firebase → Authentication → Sign-in method → Anónimo → Habilitar.** Sin esto, los invitados sin cuenta no pueden entrar.
2. **Firestore → Reglas**: agregá esto (además de lo que ya tenés):
```
match /presence/{uid} { allow read: if request.auth != null; allow write: if request.auth != null && request.auth.uid == uid; }
match /watch_parties/{code} { allow read, write: if request.auth != null;
  match /messages/{m} { allow read, write: if request.auth != null; } }
match /user_data/{uid}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == uid; }
```
- **Cómo funciona:** el anfitrión manda el link `https://tu-sitio/?j=CODIGO`. Quien lo abre: sin cuenta → pone su nombre y ve **solo esa película**; con cuenta **habilitada** → entra con su usuario y ve todo el catálogo; con cuenta vencida/desactivada → solo esa película.
- **Importante:** el invitado recibe el link de reproducción de esa película, que incluye tu usuario/clave del servidor IPTV. Una persona técnica podría copiarlo. Mandá links solo a gente de confianza.
- **Amigos:** se agregan por usuario (⚙ → Juntada → Mis amigos). Es de un solo lado: vos ves cuándo está en línea quien agregaste. Si un amigo organiza una juntada con «Avisar a mis amigos», te aparece «Unirme a su juntada».
- **Charlas guardadas:** ⚙ → Juntada → Mis juntadas → «Ver charla».


## 10. Novedades de esta versión (v6)

### A) Canales / películas / series que no andaban en la página
Lo que se corrigió en `index.html` y `worker.js`:
- **Proxy más paciente:** antes esperaba 4 s y, si el servidor tardaba, abría otra conexión con otra "identificación". Las cuentas IPTV suelen permitir 1 o 2 conexiones, así que ese reintento dejaba la cuenta ocupada y fallaba aunque el canal anduviera. Ahora espera hasta 25 s (como la app) y solo prueba otra identificación si el servidor *rechaza* (401/403/406/458).
- **Servidores https sin CORS:** si hls.js / mpegts.js fallan directo, la página reintenta el mismo canal **por el proxy**.
- **Listas M3U con direcciones sin extensión:** además de TS, ahora prueba HLS.
- **Dominios del proxy:** `ALLOWED` ahora incluye Netlify, `pixel-tv-9ee76.web.app` y `pixel-tv-9ee76.firebaseapp.com`. **Si publicás en otro dominio, agregalo.**
- **Mensajes de error** indican si el intento fue directo o por proxy `[proxy]`.
- **Botón «Abrir en la app / VLC»** cuando algo no se puede reproducir en el navegador (típico: películas .mkv o con audio AC3/DTS/HEVC, que el navegador no decodifica pero la app sí). En iPhone abre VLC, en Android el reproductor de video que tengas, en PC copia el enlace.

**Hay que volver a pegar `worker.js` en Cloudflare (Workers → tu worker → Edit code → Deploy).** Sin eso los cambios del proxy no se aplican.

Límites que no se pueden arreglar desde la página: algunos proveedores bloquean las IP de Cloudflare (la app entra desde tu IP, el proxy desde la de Cloudflare); y el plan gratis de Cloudflare permite 100.000 pedidos por día (cada trozo de video de un canal HLS cuenta).

### B) Amigos en la Juntada
Antes solo encontraba a quien había abierto **la página** al menos una vez (la app Android no escribe ese dato). Ahora:
- Cada usuario queda en un directorio (`directory/{usuario}`) al entrar a la página.
- Si el amigo no está, igual se le deja una **solicitud** (`friend_requests`) que le aparece cuando entre, con «Aceptar».
- Los errores ya no dicen siempre "faltan las reglas": muestran la causa real.
- Se redujo el gasto de Firestore: el latido de "en línea" pasó de 40 s a 60 s (y solo con la pestaña visible) y la sincronización de la sala de 2 s a eventos + 10 s. Esto ayuda con el error **"quota exceeded"**.

**Reglas de Firestore a agregar** (además de las de la sección 9):
```
match /directory/{u} { allow read: if request.auth != null;
  allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
  allow update: if request.auth != null && resource.data.uid == request.auth.uid; }
match /friend_requests/{id} { allow read, create, update, delete: if request.auth != null; }
```

### C) Link de invitación
`https://tu-sitio/?j=CODIGO` ahora abre una pantalla que pregunta:
1. **¿En la página o en la aplicación?** (en PC va directo a la página)
2. Si elige **aplicación** (Android): **¿ya la tenés instalada?**
   - **Sí** → abre la app con `pixeltv://j/CODIGO`. Si no la encuentra, vuelve a la página y ofrece descargarla.
   - **No** → descarga el APK, muestra los 3 pasos y copia el link. **Al volver a la página después de instalar, intenta abrir la app sola** (hasta 3 veces); también hay un botón manual.
3. Si elige **página** (iPhone / PC): pide solo el **nombre** y entra.

**Pase de 5 horas:** el invitado ve películas y series (no TV en vivo), con reloj visible. Puede **elegir otra** (botón 🎬 en el reproductor), pausar, avanzar, cambiar volumen, velocidad, etc. Al terminar las 5 horas se cierra solo. Si el anfitrión termina la sala, el invitado puede seguir eligiendo qué ver hasta que se acabe su pase.

**Control compartido:** ahora **todos** en la sala pueden pausar, avanzar y cambiar de película o serie; lo que hace uno lo ven todos (antes mandaba solo el anfitrión).

**Importante (seguridad):** para que el invitado pueda elegir otra película, la sala guarda los datos de acceso del servidor IPTV mientras dura (el link de una película ya los tenía dentro). Se borran cuando el anfitrión termina la juntada. Mandá links solo a gente de confianza.

### D) La parte Android
La página ya hace todo lo suyo, pero **la app Android tiene que entender el link y el modo invitado**. Eso está explicado en `ANDROID_INTEGRACION.md`. Subí el proyecto Android y lo integro directamente.

### E) Correcciones (v6.1)
- **Las preguntas ahora aparecen siempre** al abrir un link `?j=CODIGO`, incluso si ya tenés sesión iniciada o quedó una sesión de invitado guardada en ese navegador (antes entraba directo).
- **Elegir otra película ya no "vuelve" a la del link.** Si Firestore rechaza el cambio, la página lo avisa en pantalla en vez de volver a la película anterior. Si ves el aviso de permisos, en Firebase → Firestore → Reglas, `watch_parties/{code}` tiene que permitir **update a cualquier usuario autenticado** (mirá la sección 9), no solo al anfitrión.
- Para probar el link: abrilo en una ventana privada o en otro dispositivo, o cerrá sesión antes.


## 11. Correcciones (v6.2)

### A) Amigos y «elegir otra película» no andaban: eran las reglas de Firestore
Las reglas que tenías tenían **dos errores**:
1. Las reglas de `presence`, `watch_parties`, `directory` y `friend_requests` quedaron **pegadas adentro del bloque `analytics_daily`**, así que se aplicaban a rutas que no existen y las colecciones reales no tenían permiso (por eso «agregar amigo» no funcionaba).
2. `watch_parties` solo dejaba actualizar al **anfitrión** y solo 5 campos (sin `by`, `byName`, `contentUrl`…). Por eso el invitado, al elegir otra película, no podía guardar el cambio y la sala lo devolvía a la película del link; tampoco se sincronizaba pausa/avance de nadie.

Se arregló en **`firestore.rules`** (incluido en este zip; es tu archivo con esos cambios):
- `watch_parties`: cualquiera con sesión (invitados incluidos) puede pausar, avanzar y cambiar de película; nadie puede tocar `hostUid` ni `code`; solo el anfitrión cierra la sala; `participantCount` solo sube/baja de a 1.
- `presence`, `directory`, `friend_requests` quedaron al nivel correcto y con validaciones (solo podés crear solicitudes a tu nombre, etc.).
- Se sacó el bloque duplicado de `watch_parties` / `user_data` que estaba dentro de `analytics_daily`.

**Cómo aplicarlas:** Firebase Console → Firestore → Reglas → borrá todo, pegá el contenido de `firestore.rules` → **Publicar**. O por consola: `firebase deploy --only firestore:rules`.
Y confirmá que esté activado **Authentication → Sign-in method → Anónimo** (sin eso los invitados por link no pueden entrar).

### B) Reproductor
- Safari / Firefox / iPhone no leen `.mkv`: ahora prueban primero el mismo contenido como `.m3u8` / `.mp4` y dejan el original al final.
- Las alternativas esperan 12 s (antes 25 s cada una): una película que no se puede reproducir avisa en ~1 minuto menos.
- **PC:** «Abrir en la app / VLC» ahora **baja un archivo `.m3u`** (doble clic → se abre en VLC) y además copia el enlace.
- `sw.js` pasó a `pixeltv-v8` para que se actualice la caché. Subí `index.html`, `sw.js` y `firestore.rules`.

### C) Lo que NO se puede arreglar desde la página
Un navegador no decodifica ciertos formatos que sí abren la app Android o VLC: películas `.mkv` con audio AC3/EAC3/DTS o video HEVC (H.265). El mensaje «El servidor responde bien, pero el formato .mkv no es compatible con este navegador» significa justo eso: el servidor y el proxy andan, pero el archivo no es reproducible por el navegador. Para esos casos la solución real es transcodificar en un servidor (no alcanza con Cloudflare gratis) o usar «Abrir en la app / VLC».

## 12. Novedades (v6.3)
- **Pantalla del link rediseñada:** fondo animado con luces y emojis flotantes, logo que se inclina con el mouse/dedo, botones 3D con brillo y relieve que reaccionan al toque, teléfono 3D giratorio, fichas 3D para el código y pasos animados. Respeta «reducir movimiento» del sistema.
- **«No encontré la app» (aunque esté instalada):** el link `pixeltv://j/CODIGO` solo se abre si la app Android declara ese esquema (ver `ANDROID_INTEGRACION.md`, punto 1). Hasta que la app lo tenga, la página ya no dice que no está instalada: muestra una pantalla con el **código en fichas 3D**, botón «Copiar código» y el paso «abrí Pixel TV → Juntada → pegalo». También ofrece reintentar, verla en la página o descargarla.
  - Si me pasás el nombre del paquete de la app (ej. `com.xxx.pixeltv`) lo pongo en `APP_PACKAGE` (index.html) para que Android abra la app directamente.
- **Película que no se reproduce:** el mensaje de error ahora lee el encabezado del archivo (por el proxy) y dice qué trae: contenedor (MKV/MP4), video (H.264/HEVC/…), audio (AAC/AC3/DTS/…), si este navegador puede con eso, si el servidor acepta `Range` y cuánto tardó en responder.
- `sw.js` → `pixeltv-v9`.


## 13. Correcciones (v6.4)

### A) iPhone: «Ocurrió un problema varias veces en la página»
Safari cierra la página cuando gasta demasiada memoria y, al reabrirla, esta **retomaba sola la reproducción** y volvía a cerrarse (bucle). Ahora:
- **Modo liviano automático en iPhone / equipos con poca memoria:** sin desenfoques ni animaciones infinitas (lo que más memoria gráfica gasta), catálogo cargado de a una lista por vez, sin copia duplicada del catálogo y tarjetas que se cargan de a tandas al bajar (60 en iPhone, 200 en PC).
- **Nunca se reanuda sola la reproducción** en iPhone al reabrir.
- **Modo seguro:** si la página se cierra sola 2 veces seguidas al abrir, la 3ª vez abre limpia (sin restaurar nada) y lo avisa. Para forzar el modo liviano en otro equipo: agregá `?lite=1` al link.
- Buffers de video acotados (hls.js / mpegts.js) para que un canal en vivo largo no vaya acumulando memoria.

### B) Link de invitación: ahora cada equipo ve solo lo que le sirve
- **iPhone:** un solo botón con el **logo de Apple** → «Entrar desde mi iPhone». No aparece nada de aplicación (no existe para iPhone).
- **Android:** «Abrir en la aplicación» (logo de Android, ya la tengo) · «Descargar la aplicación» · «Verla en esta página».
- **PC:** directo a pedir el nombre.
- «Abrir en la aplicación» ya lleva el paquete real (`com.aistudio.streampulse.kmpqtv`). **Para que abra la app de verdad hay que instalar la APK nueva** (proyecto Android incluido): trae el filtro `pixeltv://j/CODIGO` y, al abrirse, busca la sala y entra al reproductor unido a la juntada. Con la APK vieja, Android no encuentra la dirección y la página muestra el código para pegarlo a mano.

### C) Error HTTP 403 al reproducir (canales, películas y series)
El 403 **no lo genera la página**: lo devuelve el servidor IPTV. Ahora la página le pregunta al proxy qué pasa y muestra la causa real en pantalla:
1. **Cuenta en uso** (X de Y conexiones): cerrá el otro dispositivo/app, esperá 30 s y «Reintentar».
2. **Cuenta vencida/desactivada.**
3. **El proveedor bloquea las IP de centros de datos** (la lista de canales carga porque es un pedido liviano, pero los videos se rechazan). La app y VLC entran con *tu* IP, el proxy con la de Cloudflare. Esto NO se arregla con código: opciones reales → pedirle a tu proveedor una dirección **https** o que habilite esa IP, usar «Abrir en la app / VLC», o un segundo proxy en otra red (`PROXY2` en `index.html`).
- **Hay que volver a pegar `worker.js` en Cloudflare** (Workers → tu worker → Edit code → Deploy). Sin eso no existe el diagnóstico.
- Prueba directa desde el navegador (reemplazá la dirección del canal): `https://TU-WORKER.workers.dev/?diag=1&u=http%3A%2F%2Fservidor%3A8080%2Flive%2Fusuario%2Fclave%2F1.ts`
- `sw.js` → `pixeltv-v10`.

## 14. Modo VLC (nuevo, versión 7)
- El navegador **no puede** incluir VLC adentro de una página; lo que hace la página es probar todos los motores que sí puede y, si ninguno anda, pasar a VLC.
- Orden: reproductor del navegador → hls.js → mpegts.js (TS) → por el proxy → versión alternativa que el admin cargó al canal en la app (`backupUrl`) → **VLC**.
- Botón **VLC** fijo en la barra superior del reproductor (abre el contenido en VLC cuando quieras).
- **VLC automático** (en el cartel de error, se recuerda en el dispositivo): en celular / Smart TV con Android o iPhone, si no hay forma de reproducirlo en la página, abre VLC solo a los 4 s (se cancela con Reintentar o Volver). Android va directo a VLC (o a Play Store si no lo tenés); iPhone abre VLC; PC baja un `.m3u`.
- **Sincronización con la app:** las películas y episodios que el admin importó desde una página web en la app (`web::`) ahora se abren en la página (con botón «Abrir página» por si el sitio no deja incrustarse) y la «versión alternativa» de los canales agregados se usa como respaldo.
- `sw.js` subió a `pixeltv-v11`: subí `index.html` y `sw.js` juntos.

## 15. Links de descarga editables (nuevo)
- **Panel admin → «Descargas»:** cambiás los links de **Android (APK)**, **Smart TV**, **iPhone** y **PC**. Vacío = se usa el original (Smart TV usa el de Android; iPhone muestra la guía de instalación; PC dice «Muy pronto»; si ponés link, pasa a descargar).
- La página los toma sola (botón «Descargar», «Toca aquí» y la descarga desde una invitación de Juntada) y los recuerda en el dispositivo. No hace falta tocar el código ni volver a subir `index.html` cada vez que sale un APK nuevo.
- **Un paso en Firebase (una sola vez):** Firestore → Reglas → pegá dentro de `match /databases/{database}/documents`:
```
match /public_links/{d} {
  allow read: if true;
  allow write: if isAdmin();
}
```
  y tocá **Publicar** (ya está en `firestore.rules` de esta carpeta). Sin esa regla el panel te avisa que no pudo guardar.
- Subí `index.html`, `admin.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v12`).

## 19. Reportar, siguiente episodio y «Agregar por link» (nuevo)
- **⚠ Reportar:** botón en la barra del reproductor (y en el cartel de error). Elegís qué pasa (no carga, se corta, sin audio, idioma, capítulo equivocado, otro) y un detalle opcional. Llega al panel admin → **Reportes → «Contenido que no funciona»** con título, episodio, usuario, motivo, error técnico y link; «✔ Resuelto» lo borra. Usa la colección `broken_reports`, que **ya estaba en `firestore.rules`** (publicá las reglas si todavía no lo hiciste).
- **⏭ Siguiente episodio automático:** en series, a falta de ~25 s aparece «Ver ahora», y al terminar hay una cuenta regresiva de 8 s y pasa solo al próximo episodio (cambia de temporada si hace falta). Botón **Auto: SÍ/NO** en la barra (se recuerda). No actúa dentro de una Juntada ni en páginas incrustadas.
- **➕ Agregar por link** (⚙ Ajustes → «Agregar por link»): elegís **Canal / Película / Serie**, ponés nombre y link.
  - Links **directos** (.m3u8, .mp4, .mkv, .ts…) y de **YouTube** se reproducen en el reproductor de Pixel TV, sin anuncios de ninguna página.
  - Si pegás una **página web**, se abre adentro con las ventanas emergentes bloqueadas (`sandbox`); los anuncios propios de esa página no se pueden quitar → conviene el link directo.
  - **Series:** pegá un episodio por línea (`link` o `Título | link`), con temporada y número inicial; si repetís el nombre, se suman a la misma serie.
  - Aparecen en «Mis canales», «Mis películas» y «Mis series». Se guardan por cuenta en `user_data/{uid}/my_links` (las reglas existentes ya lo permiten) y en el dispositivo como respaldo. Desde el mismo panel se pueden quitar.
- `sw.js` → `pixeltv-v22`: subí `index.html`, `admin.html` y `sw.js` juntos.
- **Links de páginas web (actualización):** al pegar una página, Pixel TV baja el HTML (por el proxy), busca el video (.m3u8 / .mp4, también dentro de iframes) y lo reproduce en su propio reproductor, sin mostrar la página. Si no encuentra ninguno, abre la página como antes (sin bloqueo, para que pueda reproducir). No funciona con páginas que ocultan o protegen el video.
- **Páginas (actualización 2):** también las películas/episodios importados en la app con `web::` se resuelven así. Ya **nunca se muestra la página** (salvo YouTube): si no se encuentra el video aparece el cartel del reproductor con Reintentar / Reportar / Abrir la página. El video sacado de una página se pide por el proxy con esa página como *Referer* (parámetro `ref`). **Hay que volver a pegar `worker.js` en Cloudflare** para que `ref` funcione; si usás el proxy casero (Tailscale) tiene que aceptar `&ref=` y mandarlo como Referer/Origin.


## 22. Versión 31
Mirá `CAMBIOS_WEB.md`, sección 22. Resumen: calidad y audio, idioma, pedidos, buscador global, saltar intro, transmitir a TV, aviso de vencimiento, crear cuenta / renovar por WhatsApp y perfiles por usuario. Subí `index.html`, `admin.html` y `sw.js` juntos y publicá `firestore.rules`.


## 23. Versión 32
Mirá `CAMBIOS_WEB.md`, sección 23: miniatura en la barra de tiempo, repetir 30 s, calendario, recomendaciones finas, reseñas, canales por país, cumpleaños, ayuda, dispositivos, ahorro de datos, bienvenida y, en el admin, plantillas de WhatsApp y alertas. Subí `index.html`, `admin.html` y `sw.js` juntos y publicá `firestore.rules`.


## 24. Versión 33
Revendedores con créditos: mirá `CAMBIOS_WEB.md`, sección 24. Archivos: `reseller.html` (nuevo), `index.html`, `admin.html`, `sw.js` y `firestore.rules` (publicarlas ANTES de dárselo a un revendedor).
