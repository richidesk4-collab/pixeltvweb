# v37 – Bajar lecturas de Firestore
- index.html `syncAdmin`: lee settings/data_versions (1 lectura) y solo baja una colección si cambió su versión o pasaron 12 h; si no, usa IndexedDB. Antes: 8 colecciones completas en CADA carga.
- admin.html: cada setDoc/deleteDoc sobre movies, series, custom_live_channels, content_images, hidden_*, *_overrides, announcements anota la versión en settings/data_versions (agrupado, 1 escritura por colección).
- admin.html: el chequeo de alertas (que leía users, contacts, resellers, broken_reports, crash_reports y content_requests ENTEROS) pasa de cada 5 min a cada 60 min.
- LOGIN web (`userOk`): si Firestore falla (cuota/red) usa la última ficha de usuario guardada en el equipo; los vencimientos se siguen controlando.
- Historial: se leen solo los últimos 60 (antes todos).
- Presencia: escritura cada 3 min (antes 60 s) y umbral "en línea" 7 min. Sesión de dispositivo: cada 30 min (antes 10).
- Calendario de eventos: usa el mismo sistema de versiones (IndexedDB) que el catálogo.
- firestore.rules: `isAdmin()` (que cuesta 1 lectura extra por consulta) pasa al final de los `||`. HAY QUE DESPLEGAR: `firebase deploy --only firestore:rules`.
