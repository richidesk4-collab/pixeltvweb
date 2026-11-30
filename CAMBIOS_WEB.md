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

## 23. Versión 32: 13 funciones nuevas (nuevo)
**Subí `index.html`, `admin.html` y `sw.js` juntos (`sw.js` pasó a `pixeltv-v32`) y publicá `firestore.rules`: hay 4 bloques nuevos (`calendar_events`, `content_votes`, `contacts`, `admin_data`).** Sin las reglas, esas funciones simplemente no guardan (la página sigue andando).

**En la página**
1. **Miniatura en la barra de tiempo** — al pasar el mouse (o arrastrar) por la barra se ve el cuadro de ese minuto con la hora. Solo películas y episodios (no en vivo). Abre una segunda conexión liviana al mismo video; se apaga con «Ahorro de datos». Si el video es de un formato que el navegador no abre (algunos MKV), se ve solo la hora.
2. **Repetir los últimos 30 s** — en canales en vivo, botón «⏪ 30 s» (o la tecla R). Aparece «⏩ Al vivo» para volver. Depende de que el canal permita retroceder (HLS sí; TS crudo no): si no, avisa. En los primeros segundos de un canal todavía no hay nada para repetir.
3. **Calendario de partidos y eventos** — botón 📅 arriba (con la cantidad de eventos de hoy) y en el menú. Hoy / Mañana / Próximos 7 días, «EN VIVO» si ya empezó, «▶ Ver ahora» (busca el canal por nombre; si hay varios parecidos abre el buscador) y «🔔 Avisame» (10 minutos antes, con la página abierta: cartel, sonido y aviso del navegador si lo permitió). Lo carga el admin en **Panel admin → Calendario**.
4. **«Porque viste X» y «Parecidas»** — ahora puntúan por saga (mismo nombre base), género, elenco, director, año y categoría. El género y el elenco salen de la ficha de cada título: la página los va aprendiendo en segundo plano (hasta 60 por sesión, 2 a la vez) y los guarda en el navegador; por eso mejora con el uso. Con listas M3U sin información de fichas funciona por saga y categoría.
5. **Reseñas y votos** — en la ficha de películas y series: 👍 / 👎, opinión escrita (280 caracteres) y porcentaje. Un voto por cliente y título. Se moderan en **Admin → Reseñas**.
6. **Canales por país o idioma** — en «TV en Vivo» aparece una barra con banderas y cantidad (Argentina, México, USA…) y filtros por idioma. Detecta el país por el nombre de la categoría (`AR | DEPORTES`, `[MX]`, `ARGENTINA`, `US: NEWS`, etc.) y, si no, por el nombre del canal. Si la lista no trae esa información, la barra no aparece. Se recuerda la elección.
7. **Mis datos: WhatsApp y fecha de nacimiento** — el cliente los carga en «Mi perfil → 📇 Mis datos (WhatsApp y cumpleaños)» o en el último paso de la bienvenida (los dos son opcionales). El teléfono se acepta como lo escriba (`3865740218`, `0 3865 15 740218`, `+54 9 3865 740218`) y se guarda normalizado (`5493865740218`). Con la fecha de nacimiento, ese día ve un cartel con confeti, una vez por año. El texto y un botón opcional de regalo se editan en **Admin → Precios**. Lo ve solo el admin (y el propio cliente).
8. **Centro de ayuda** — menú ⚙ → «Ayuda»: 10 preguntas de fábrica con buscador, botón de WhatsApp con los datos del cliente ya escritos (usuario, vencimiento, dispositivo, versión) y «Copiar datos para soporte». Las preguntas se cambian en **Admin → Ayuda** (sin tocar código).
9. **Dispositivos conectados** — «Mi perfil → 📱 Mis dispositivos»: dónde tiene sesión abierta el cliente (navegador y sistema, último uso) y «Cerrar sesión ahí» para cerrar a distancia (el otro equipo se desconecta en el momento si está abierto, o al abrir). Muestra el límite de su plan pero **no lo bloquea**. Solo ve los dispositivos que entraron por la página (la app Android no se registra acá).
10. **Modo ahorro de datos** — menú ⚙ → «Ahorro de datos»: Automático (se activa con datos móviles, «ahorro de datos» del sistema o conexión lenta), Sí o No. Limita la calidad a 480p cuando el video tiene varias calidades (HLS), apaga las miniaturas y el relleno en segundo plano y deja la interfaz liviana. Un video de una sola calidad (MP4/MKV) no se puede reducir desde la página.
11. **Pantalla de bienvenida** — 5 pasos (buscar, favoritos y perfiles, ver en la tele, cumpleaños y ayuda), una sola vez. Solo la ven cuentas nuevas (creadas hace menos de 14 días o sin historial ni favoritos). Se puede volver a ver desde «Ayuda».

**En el panel admin**
12. **Plantillas de mensajes de WhatsApp** — pestaña «Plantillas» (7 de fábrica: bienvenida, vence, vencido, renovado, cumpleaños, pedido agregado, soporte) con variables `{nombre} {usuario} {vence} {cuando} {precio}`. En **Usuarios** hay un botón «💬 WhatsApp» por cliente y «📞» para cargarle el número (se normaliza a +549…). Al crear un usuario también podés poner su WhatsApp.
13. **Alertas automáticas** — arriba del Resumen: 🔴 caída probable (muchos reportes en una hora o muchos canales distintos en 30 min), 🟠 un título reportado varias veces o errores de la app, 🟡 pedidos sin resolver, ⏳ vencimientos de hoy a 3 días y vencidos recientes (con botón de mensaje), 🎂 cumpleaños de hoy. Los umbrales se ajustan en «Ajustar avisos». Se revisan al abrir el panel y cada 5 minutos con la pestaña abierta (título con contador y aviso del navegador si lo activás). **Con el panel cerrado no llegan avisos** (eso requeriría un servidor aparte).

**Firebase:** publicá `firestore.rules`. Las preguntas de ayuda usan `public_links/faq`, que ya tenía regla.

### Ajuste de la v32: WhatsApp y nacimiento para avisar vencimientos y cumpleaños
- **Dónde se cargan:** el cliente (Mi perfil → «Mis datos») **o vos**: al crear un usuario hay dos campos nuevos (WhatsApp y nacimiento) y en la lista de **Usuarios** hay un botón **📇** por cliente para cargarlos o corregirlos (acepta `dd/mm/aaaa` o solo `dd/mm`). En la lista ves 📞, 🎂 y «sin WhatsApp» en rojo.
- **Aviso de vencimiento por WhatsApp:** en **Resumen → Alertas** aparece **«📨 Avisar a los que vencen (N)»** (vencen en hasta 3 días o vencieron hace menos de 3). Abre una cola: ves el cliente, el mensaje (plantilla «Aviso de vencimiento» o «Cuenta vencida», editable) y tocás **«Abrir WhatsApp y pasar al siguiente»**. Queda marcado **✓ avisado** para no repetirle. Los que no tienen WhatsApp se listan aparte para que se lo cargues.
- **Importante:** WhatsApp no permite mandar mensajes solos desde una página (eso requiere la API de pago de WhatsApp Business). Por eso es **un toque por cliente**: el mensaje sale ya escrito y con su número.
- **Cumpleaños:** la alerta «🎂 Hoy cumple Ana (35 años)» muestra la edad si cargó el año, y el botón «💬 Mensaje» usa la plantilla «Cumpleaños».
- Si ya habías publicado las reglas de la v32, la colección `birthdays` quedó sin uso: ahora todo va en `contacts`. Publicá `firestore.rules` de nuevo.

### Ajuste de la v32: los datos son obligatorios al volver a entrar
- **Pantalla «Completá tus datos»:** apenas un cliente entra (nuevo o que ya tenía cuenta), si le falta el **WhatsApp** o la **fecha de nacimiento (día, mes y año)**, ve una pantalla que **no se puede cerrar** (ni con Esc ni con «Atrás») hasta completarlos. No hay botón para saltearla.
- **Se guarda solo:** al tocar «Guardar» los datos van directo a la base (`contacts`) y vos los ves en **Usuarios** (📞 y 🎂) sin hacer nada. El teléfono se normaliza (`3865740218` o `0 3865 15 740218` → `5493865740218`).
- **Una sola vez:** después de guardar, la página lo recuerda y no se lo vuelve a pedir. En otro dispositivo consulta la base y, si ya están, tampoco lo pide. Si falta solo uno de los datos, pide solo ese y deja puesto lo que ya cargó.
- **Orden:** primero esta pantalla; después aparecen la bienvenida, el aviso de vencimiento y el saludo de cumpleaños.
- **A quién no se le pide:** al administrador y a los invitados de «Juntada».
- **Si no se puede guardar** (sin conexión o sin las reglas de Firestore publicadas) la página no deja a nadie bloqueado: aparece «Seguir sin guardar» y se lo vuelve a pedir en la próxima entrada.
- La bienvenida ya no pide los datos (su último paso ahora es la ayuda). Editarlos después: «Mi perfil → 📇 Mis datos».

## 24. Versión 33: Revendedores con créditos (nuevo)
**Archivos:** subí `reseller.html` (nuevo), `index.html`, `admin.html` y `sw.js` (`pixeltv-v33`) juntos, y **publicá `firestore.rules`** (cambia la regla de `users` y hay bloques nuevos: `resellers`, `credit_ledger`; `contacts` ahora deja leer/cargar al revendedor los datos de sus clientes).

**Cómo funciona (1 crédito = 1 mes de 1 cliente, 30 días)**
1. **Vos creás al revendedor:** Panel admin → **Revendedores** → «Nuevo revendedor» (nombre, usuario, contraseña, WhatsApp, créditos iniciales y cuántos dispositivos puede tener cada cliente suyo). Te muestra el link `reseller.html`, el usuario y la contraseña para pasárselos.
2. **Le cargás créditos a mano cuando te paga:** botón «➕ Cargar créditos». Te pregunta cuántos y cuánto te pagó (te sugiere el total según tu lista mayorista) y lo registra para tus reportes. «➖ Descontar» corrige errores (con motivo). «⏸ Pausar» le impide crear y renovar sin perder el saldo.
3. **El revendedor trabaja solo** en `reseller.html`:
   - **＋ Nuevo cliente:** nombre, usuario (sugerido), contraseña (generada), WhatsApp y 1/2/3/6/12 meses. Crea la cuenta al instante, descuenta los créditos y muestra usuario y contraseña con el botón «💬 Mandar los datos por WhatsApp». La contraseña se ve **una sola vez**.
   - **Clientes:** lista con estado (activo, vence pronto, vencido, sin WhatsApp), buscador, **Renovar** (1–12 meses; si estaba vencido cuenta desde hoy, si no, desde su vencimiento), 💬 mensajes con plantillas y 📞 para cargar el número.
   - **Créditos:** saldo, lista de precios mayorista, «Pedir créditos por WhatsApp» (te llega armado con el usuario, la cantidad y el total) y el historial de movimientos.
   - **Avisos:** cola «Avisar a todos» (vencen en 3 días o vencieron hace menos de 3), un toque por cliente, queda ✓ avisado.
4. **Precios para revendedores:** Admin → **Precios** → «Precio mayorista por crédito» y «Descuentos por cantidad de créditos» (ej. `10:5, 25:10, 50:15`). Es lo que ve el revendedor en su panel y lo que te sugiere el panel al cargar.
5. **Lo ves todo en tu panel:** resumen del mes (revendedores activos, clientes de revendedores, créditos usados, cobrado), por revendedor: saldo, clientes, vencimientos, movimientos; en **Usuarios** cada cliente muestra «🏪 de qué revendedor es». Alerta 🏪 cuando a un revendedor le quedan 2 créditos o menos. Los clientes de revendedores **no** aparecen en tus alertas de vencimiento (los avisa el revendedor).
6. **El revendedor puede usar la página como cliente** (en el menú aparece «🏪 Panel de revendedor») y no se le piden WhatsApp ni nacimiento.

**Seguridad (reglas de Firestore) — importante**
Todo se hace desde el navegador, sin servidor, así que el control de créditos está en `firestore.rules`. Cada alta o renovación solo se permite si **en la misma operación atómica** el revendedor descuenta exactamente los créditos de ESE cliente: se bloquea crear cuentas sin descontar, crear varias con un solo descuento, vencimientos mayores a «créditos × 30 días», sumarse créditos, crear admins, tocar clientes de otro revendedor o cualquier otro campo, e inventar cargas en el historial. Los revendedores pausados no pueden descontar.
- **No pude probar las reglas con el emulador de Firebase** (no está disponible en mi entorno). Sí probé la página y las operaciones contra una réplica de esas reglas, con 20 intentos de trampa. Antes de dárselo a un revendedor real, hacé esta prueba de 3 minutos con un revendedor de prueba con 2 créditos: (1) crear un cliente de 1 mes → el saldo baja a 1; (2) renovarlo → baja a 0; (3) intentar crear otro → tiene que decir que no hay créditos. Si algo falla con «el sistema no autorizó la operación», avisame.
- **Cambio en `index.html`:** una cuenta de acceso **sin ficha en «users»** ya no entra a la página. Antes, cualquiera que se registrara por la API pública de Firebase (que tiene que estar habilitada para que crees usuarios desde el panel) entraba sin plan. Esto evita que se salten a los revendedores y a vos. Si tenés alguna cuenta vieja sin ficha, vas a ver que no entra: creale la ficha desde Usuarios.
- Recomendación a futuro: el catálogo se sigue pudiendo leer con cualquier cuenta registrada. Para cerrarlo del todo hay que mover la creación de cuentas a un servidor (tu `worker.js`) y desactivar el registro público.

**Límites que conviene saber**
- El revendedor **no puede cambiar la contraseña** de un cliente (hace falta un servidor); si se la olvida, se le crea un usuario nuevo o lo hacés vos desde la consola de Firebase.
- Los créditos de un cliente que ya existe en tu lista (no creado por un revendedor) no se transfieren solos: sus renovaciones las seguís haciendo vos.
- Si falla el guardado justo después de crear la cuenta de acceso, el panel recuerda esa cuenta y deja reintentar con el mismo usuario y contraseña sin gastar créditos dos veces.
