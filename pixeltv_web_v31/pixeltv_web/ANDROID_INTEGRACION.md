# Qué necesita la app Android para completar el flujo del link

La página (`index.html`) ya muestra «¿página o aplicación?», «¿ya la tenés instalada?», descarga el APK y,
al volver, intenta abrir la app con este enlace:

    pixeltv://j/CODIGO          (CODIGO = 6 letras/números de la sala)

En Android Chrome se manda como `intent://j/CODIGO#Intent;scheme=pixeltv;S.browser_fallback_url=...;end`
(si la app no está, vuelve a la página y ofrece descargarla).

## Ya hecho en el proyecto Android (v6.4)
1. ✅ **AndroidManifest.xml**: `intent-filter` con `pixeltv://j/CODIGO` (VIEW, DEFAULT, BROWSABLE).
2. ✅ **MainActivity.kt**: lee el código, espera a que haya sesión, busca la sala (`watchPartyRepository.getParty`) y abre el reproductor unido a ella.

## Lo que falta (modo invitado sin cuenta)
2b. (Opcional) En el primer arranque tras instalar, leer el portapapeles (la página lo deja copiado) y buscar `?j=XXXXXX`.
3. **Pantalla de invitado**: pedir solo un nombre, iniciar sesión **anónima** con Firebase y guardar un pase de 5 horas.
4. **Unirse a la sala** `watch_parties/{codigo}`: leer `contentUrl`, `contentTitle`, `positionMs`, `isPlaying`.
   Para elegir otra película, usar el campo `cat` de ese documento (datos del servidor; solo existe mientras la sala está activa).
5. **Control compartido**: al pausar / avanzar / cambiar de título, escribir en la sala
   `positionMs`, `isPlaying`, `updatedAt`, `by` (uid propio), `byName` y, si cambia el título,
   `contentUrl`, `contentTitle`, `contentType`, `contentId`, `contentPoster`, `contentSubtitle`, `seriesId`.
   Al recibir un cambio con `by` distinto al propio, aplicarlo (y no reenviarlo).
6. **Sin TV en vivo** para invitados; vencer el pase a las 5 horas.
7. (Opcional) Escribir `directory/{usuario}` = `{uid, username, name}` al iniciar sesión y leer `friend_requests`
   donde `toUsername` sea el propio, para que los usuarios solo-app aparezcan como amigos.

Cuando tengas el proyecto Android a mano, subilo y lo hago ahí mismo (compilás vos en Android Studio para validar).
