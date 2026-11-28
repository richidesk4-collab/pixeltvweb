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

## 20. Solo admin · categorías «Otros» · sincronía con la app (nuevo)
- **➕ Agregar por link ahora es solo para administradores:** el botón del menú no aparece para los demás, y además `mlOpen`/`mlAdd` lo bloquean. En `firestore.rules`, la colección `user_data/{uid}/my_links` solo se puede **escribir** siendo admin (**publicá las reglas de nuevo** en Firebase → Firestore → Reglas). Lo que un usuario ya hubiera agregado antes sigue viéndose para él; si querés borrarlo, hay que quitarlo desde el panel de ese usuario o eliminar sus `my_links` en Firestore.
- **Categorías «Otros» / «Otros · Lista 2»:** son el contenido que el servidor manda sin categoría. Ahora la web les da un id fijo (`__otros`, con el prefijo de la lista) y el panel **Categorías** muestra una entrada «Otros» por cada lista (y también detecta canales M3U sin `group-title`), así que se pueden **ocultar, renombrar o ponerles imagen** como las demás.
- **Sincronía con la app:** al abrir, la web muestra al instante la copia guardada y actualiza por detrás, pero antes **no volvía a dibujar** la pantalla al terminar: lo que ocultabas o renombrabas en la app recién se veía en la visita siguiente. Ahora se redibuja sola cuando detecta cambios.
- Las **listas adicionales** (Lista 2, 3…) existen solo en la web; la app solo usa la principal. Si querés que la web muestre exactamente lo mismo que la app, desactivá las listas adicionales en Panel → Listas de canales.
- Subí `index.html`, `admin.html`, `sw.js` y `firestore.rules` (`sw.js` pasó a `pixeltv-v28`).

## 21. Pantalla de INICIO nueva (nuevo)
- Nuevo botón **Inicio** (primero en la barra de modos) y la web **arranca ahí**. Tiene: saludo con tu nombre y fecha, **carrusel de destacados** (6 títulos del día que giran solos cada 7 s; con sinopsis y fondo ancho si el servidor es Xtream), **accesos rápidos** (TV en vivo, Películas, Series, Guía, Favoritos, Juntada y **Sorprendeme**), **Seguir viendo** con barra de avance y minutos que faltan, **Tus canales** (últimos vistos + favoritos, con «EN VIVO»), **Top 10 películas / series**, **Porque viste…** y **Recomendado para vos** (según lo que viste y guardaste), **Recién agregado**, **Series para maratonear** y **Explorá por categoría**.
- En el Inicio, la barra lateral lista las secciones para saltar directo a cada una (en el celular queda como barra deslizable arriba).
- Control remoto: todo se enfoca con las flechas; en el carrusel, → en el último botón pasa al siguiente destacado. En el celular se desliza con el dedo.
- Puntajes y «NUEVO»: se toman de los campos `rating` / `added` / `last_modified` que ya manda el servidor Xtream (no hay pedidos extra). Si el servidor no los trae (listas M3U), el Top 10 y los destacados pasan a ser una **selección del día** que cambia cada 24 h.
- La copia guardada del catálogo se refresca sola una vez para traer los puntajes.
- Modo liviano (iPhone / equipos con poca memoria): sin desenfoque ni animación de fondo.
- Subí `index.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v29`). No hay que tocar Firebase.

## 22. Versión 31: 9 funciones nuevas (nuevo)
**Subí `index.html`, `admin.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v31`) y publicá `firestore.rules` (hay un bloque nuevo: `content_requests`).**

1. **Selector de calidad y audio** — botón ⚙ en el reproductor. Lista las calidades (Automática, 1080p, 720p…) cuando el video es HLS con varias calidades, las pistas de **audio** y los **subtítulos** si el video los trae. Recuerda la calidad elegida. Si el canal o película trae una sola calidad, el botón ⚙ no aparece (en episodios aparece igual, para el salto de intro).
2. **Cambio de idioma** — Español / English / Português. En el menú ⚙ → «🌐 Idioma» y en la pantalla de ingreso. Traduce los menús, el Inicio, los botones, el reproductor y los diálogos. Lo que no está en el diccionario (por ejemplo, nombres de canales y películas, o textos largos de Juntada) queda en español. En español no corre ningún código extra.
3. **Pedidos** — menú ⚙ → «🎬 Pedir película o serie» y botón «Pedirlo» cuando el buscador no encuentra nada (llega con el título ya escrito). Cada cliente ve el estado en «Mis pedidos». Hasta 5 pendientes por cuenta. El admin los ve en **Panel admin → Pedidos** y marca «Ya está agregado» / «No disponible» (con motivo).
4. **Buscador global** — la lupa abre una pantalla con filtros (Todo / Canales / Películas / Series), busca por nombre **y por categoría**, sin tildes y con varias palabras, y guarda las **búsquedas recientes** de cada perfil. También abre con `/` o Ctrl+K.
5. **Saltar intro** — en episodios de series aparece «⏭ Saltar intro» durante los primeros minutos (o con la tecla I). La primera vez salta 85 s (se cambia en ⚙: 60 / 75 / 85 / 90 / 120 s) y **aprende dónde termina el intro de esa serie** para los próximos episodios. Si saltó de más y volvés atrás enseguida, lo olvida solo.
6. **Transmitir a TV** — botón 📺 en el reproductor. Chromecast desde Chrome / Edge; AirPlay desde Safari / iPhone. Mientras transmite, el celular o la PC pasan a ser el control (pausa, ±10 s, dejar de transmitir). Si cambiás de canal o episodio, sigue transmitiendo lo nuevo. Los links http, HLS y de páginas se mandan **por tu proxy** (la TV necesita https y CORS). Limitación: un canal en TS crudo sin versión .m3u8 puede no abrirse en el Chromecast.
7. **Aviso de vencimiento** — desde 7 días antes aparece en la barra «⏳ Vence en N días»; desde 3 días antes aparece además un cartel (una vez por día, no interrumpe si estás mirando algo). Con cuenta ya vencida, la pantalla de ingreso muestra «💬 Renovar mi plan por WhatsApp».
8. **Crear cuenta / renovar desde la página** — botones en el ingreso, en el menú ⚙ y en «Mi perfil». El cliente elige meses (1, 2, 3, 6, 12), ve el **total, el ahorro y el precio por mes**, elige cómo paga y se abre WhatsApp con el mensaje ya armado. **Panel admin → Precios:** precio por mes, descuentos (`meses:porcentaje`), formas de pago y número de WhatsApp. Valores de fábrica: $ 7.000 por mes, 5 % con 2 meses, 10 % con 3, 15 % con 6, 20 % con 12, y WhatsApp 54 9 3865 740218.
9. **Perfiles por usuario** — hasta 5 por cuenta, con nombre y avatar. «¿Quién está viendo?» aparece al abrir la página (si la cuenta tiene más de un perfil; al recargar no vuelve a preguntar). Se cambia desde el avatar de la barra o el menú. Cada perfil tiene **sus propios favoritos, su «Seguir viendo» y sus búsquedas recientes**. El perfil «Principal» usa los mismos datos que la app; los demás se guardan aparte (`favorites__ID`, `history__ID`), así que la app Android no se mezcla ni se rompe. No hace falta tocar reglas para esto.

**Firebase:** publicá `firestore.rules` (bloque `content_requests` nuevo). Los precios usan `public_links`, que ya tenía regla.
