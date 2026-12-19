# Plan para terminar Comunidad esta semana

**Objetivo:** dejar una experiencia social de finanzas utilizable, inspirada en Reddit, para el domingo 20 de diciembre de 2026. El alcance prioriza comunidades, publicaciones y participación; chat en tiempo real, imágenes/video y pagos quedan fuera.

## Sprint 1 — Membresías y acceso privado (14 de diciembre)

- [x] El propietario no puede abandonar su comunidad y conserva acceso aunque falte su fila de membresía.
- [x] Panel exclusivo del propietario para listar solicitudes y aceptar o rechazar.
- [x] Al aceptar, la solicitud pasa a miembro activo; al rechazar, se elimina y la persona puede volver a solicitar acceso.
- [x] Probar con dos cuentas y MySQL que un miembro no pueda consultar ni resolver solicitudes de otra comunidad.
- [x] Notificar al solicitante cuando el propietario aprueba o rechaza; permitir abrir la comunidad al aprobar.
- [x] Notificar al autor cuando otra persona comenta una de sus publicaciones; no generar aviso por comentarios propios.

**Criterio de aceptación:** una persona solicita acceso a una comunidad privada, el propietario resuelve la solicitud, y solo una aprobación habilita publicaciones y lectura de contenido privado.

## Sprint 2 — Moderación y permisos (15–16 de diciembre)

- [x] Definir permisos por rol (`owner`, `admin`, `moderator`, `member`) y exigir membresía activa en cada operación privilegiada.
- [x] Permitir que el propietario administre administradores y moderadores.
- [x] Implementar expulsar, suspender y restaurar miembros; evitar que el propietario se suspenda o expulse a sí mismo.
- [x] Permitir a moderadores revisar publicaciones y comentarios, con historial básico de acciones.
- [x] Añadir reportes de contenido y una cola de revisión para spam, estafas o consejos financieros engañosos.
- [x] Aplicar la migración y validar estos flujos con varias cuentas en MySQL.

**Criterio de aceptación:** ninguna operación de moderación depende solo de controles visuales; la API verifica rol, estado activo y comunidad en cada solicitud.

## Sprint 3 — Publicaciones y participación (17–18 de diciembre)

- [x] Completar validación de servidor para título, cuerpo, tipo de publicación y URL; desactivar opciones de imagen/video hasta que exista almacenamiento.
- [x] Añadir paginación y orden por recientes y populares; evitar ordenar únicamente el lote más reciente en el cliente.
- [x] Completar edición/eliminación de comentarios y respuestas; permitir moderación de contenido denunciado.
- [x] Revisar votos, contadores y conteo de comentarios para que no diverjan con operaciones repetidas o concurrentes.
- [x] Agregar estados de carga, error, vacío y reintento en feed, posts y comentarios.

**Criterio de aceptación:** los miembros pueden publicar, votar y conversar; el contenido persiste al recargar y los errores no se presentan como feeds vacíos.

## Sprint 4 — Descubrimiento, privacidad y salida (19–20 de diciembre)

- [x] Mostrar en el aside únicamente las comunidades con membresía activa; agregar un acceso separado al directorio.
- [x] Crear un directorio con búsqueda, filtro por tópicos, conteo de miembros/publicaciones y orden por popularidad, actividad o fecha.
- [x] Mantener las comunidades privadas fuera del directorio y permitir solicitudes mediante enlace directo con una vista previa mínima, sin contenido ni metadatos adicionales.
- [x] Limitar `GET /communities` a metadatos públicos y retirar el servicio/controlador `GET /communities/:id` sin uso, que exponía asociaciones de usuarios.
- [x] Hacer pruebas de integración con MySQL para crear comunidad, solicitar/aceptar/rechazar, salir, volver a solicitar y transferir propiedad.
- [x] Probar autorización de propietario, moderador, miembro activo, solicitud pendiente, usuario expulsado y usuario ajeno.
- [x] Verificar responsive, teclado, confirmaciones para acciones destructivas y errores de red.
- [x] Marcar como demostración el panel de conversaciones estático, hasta que exista chat real.

**Criterio de aceptación:** el recorrido privado y público funciona de punta a punta con varias cuentas; las pruebas cubren permisos y los datos privados no se filtran desde endpoints públicos.

## Alcance y riesgos

- La comunidad actual ya tiene creación/edición, membresías, feed, votos y comentarios; el flujo de solicitudes privadas estaba incompleto.
- El rechazo actual borra la solicitud, por lo que la persona puede volver a solicitar. Si se necesita historial de rechazos, habrá que agregar un estado persistente y una migración.
- No prometer chat, multimedia ni compra de cursos dentro de esta semana: requieren infraestructura adicional.
- Para una comunidad de finanzas, priorizar reglas visibles, reportes y respuesta a estafas o recomendaciones engañosas antes de abrirla a gran escala.
