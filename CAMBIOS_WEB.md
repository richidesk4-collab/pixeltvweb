# Página web — modo VLC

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

## 16. Elegir qué cargar de cada lista (nuevo)
- **Panel admin → «Listas de canales»:** la lista principal y cada lista adicional tienen ahora tres casillas, **Canales en vivo / Películas / Series**. Lo que desmarques **no se descarga ni se muestra** (tampoco aparece en «Categorías»). Tiene que quedar al menos una marcada.
- Las listas que ya tenías siguen mostrando todo (si no hay nada guardado, se toma «todo marcado»).
- Se guarda en la lista como `loadLive`, `loadMovies` y `loadSeries`; la app Android usa los mismos nombres.
- Las listas agregadas con «Agregar varias de una vez» o «Sumar a la web» entran con todo marcado: abrí la lista y desmarcá lo que no quieras.
- Subí `index.html`, `admin.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v13`).

## 17. Proxy casero (nuevo)
- `PROXY` (en `index.html` y `admin.html`) apunta ahora al proxy que corre en tu compu, por Tailscale Funnel (dirección fija `https://desktop-n21iq65.taila3f86e.ts.net`, no cambia al reiniciar). Sale con tu IP de casa, para evitar el 403 del servidor IPTV a las IP de Cloudflare.
- `worker.js` queda como respaldo.
- `sw.js` pasó a `pixeltv-v19`: subí `index.html`, `admin.html` y `sw.js` juntos.

## 18. Reproductor y Juntada (nuevo)
- **Cartel "No se pudo reproducir" justo antes de arrancar:** el reloj de espera ahora se renueva mientras lleguen datos (hasta 2 min) y la espera inicial subió a 40 s (en vivo / primer intento) y 20 s (siguientes). Si un canal .ts que ya andaba se corta, reconecta solo hasta 4 veces antes de mostrar error.
- **Juntada:** si el video del invitado todavía no había cargado cuando llegaba el estado de la sala, se perdía y no sincronizaba hasta que alguien pausaba. Ahora, al cargar, pide el estado actual y se pone al día. Margen de sincronía: 1,2 s reproduciendo y 0,4 s en pausa (antes 2,5 s). Latido del anfitrión cada 5 s con invitados (cada 15 s si está solo).
- Precarga de conexión con el proxy para arrancar más rápido. `sw.js` pasó a `pixeltv-v19`.

## 19. Links de películas / series / TV: siempre en TU reproductor (nuevo)
- Al agregar un link de una **página** (película, episodio, canal web), ahora el proxy casero abre la página por vos (`?resolve=1`), sigue los iframes (hasta 3 niveles), lee el JS empaquetado y el base64, prueba que el video responda y devuelve el `.m3u8` / `.mp4` real. Se reproduce en el reproductor de Pixel TV; la página original nunca se muestra.
- El video sacado de una página va **siempre por el proxy**, con esa página como Referer (antes se probaba primero directo y fallaba por hotlink, esperando 40 s).
- Si el proxy es viejo (o es el worker de Cloudflare), la página usa el método anterior como respaldo.
- Hay que actualizar también `server.js` del proxy y reiniciarlo (ver LEEME del proxy).
- Subí `index.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v23`).
