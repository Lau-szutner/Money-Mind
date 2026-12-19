# MoneyMind — plan interno para finalizar el MVP

Este documento concentra el diagnóstico técnico y el plan de trabajo. El alcance acordado para el MVP es **Wallet, Comunidad, Educación y gestión de perfil**, con autenticación. No incluye por ahora gastos compartidos, cartera de acciones/CEDEARs, chat en tiempo real ni cobros de cursos.

## Definición de “funcional”

El MVP se considera listo cuando:

- Un usuario puede registrarse, iniciar sesión, mantener su sesión y gestionar sus datos básicos de perfil.
- Puede registrar y consultar ingresos y gastos, gestionar presupuestos y metas, y ver balances coherentes.
- Puede encontrar comunidades, unirse, participar con publicaciones, votos y comentarios, y los permisos de espacios privados funcionan.
- Puede explorar cursos estructurados, inscribirse a cursos gratuitos y guardar progreso.
- Las operaciones críticas tienen validación de servidor, autorización por usuario y pruebas automatizadas.
- Migraciones, configuración y comandos son reproducibles; lint, typecheck, pruebas y build pasan; los flujos principales funcionan en un ambiente de staging.

“100% funcional” se usa aquí como **cumplimiento de todos los flujos acordados y sus criterios de aceptación**, no como una garantía de ausencia absoluta de defectos.

## Diagnóstico de partida

El diagnóstico se basa en los modelos, migraciones, rutas, controladores y pantallas presentes en el repositorio, más las observaciones del responsable del proyecto.

| Área | Estado y evidencia | Trabajo requerido |
| --- | --- | --- |
| Wallet | Es el módulo más avanzado según el responsable. Hay transacciones, consulta mensual, gráficos y metas con aportes. | Probar los flujos existentes; implementar presupuestos; completar categorías y edición de metas; validar cálculos y límites. |
| Comunidad | Está a mitad de camino. Hay comunidades, membresías, feed, publicaciones de texto/enlace, upvotes y comentarios anidados. | Cerrar aprobaciones de membresías privadas, permisos de moderación, downvote si se mantiene la interacción tipo foro y estados de UI. El chat es estático y multimedia está marcada en desarrollo; ambos quedan fuera del MVP actual. |
| Educación | El responsable la considera aún no iniciada como experiencia educativa. El repositorio sí contiene catálogo/detalle y CRUD base de cursos, pero no el recorrido del estudiante. | Diseñar cursos estructurados con lecciones, inscripción gratuita y seguimiento de progreso. Corregir la exposición de cursos borrador en endpoints públicos. |
| Perfil y autenticación | Registro, login, JWT y consulta de `/auth/me` existen; no hay una pantalla de perfil para gestionar la cuenta. | Corregir el error que convierte credenciales inválidas en HTTP 500; agregar edición de datos y cambio de contraseña con validación y autorización. |

### Hallazgos transversales que condicionan el trabajo

- El modelo de categorías y `Transaction_categories` convive con una categoría de texto dentro de cada transacción; definir una única fuente de verdad antes de construir presupuestos.
- El frontend solicita `GET /communities/:id`, pero esa ruta no está registrada en Express.
- `NEXT_PUBLIC_API_URL` se concatena de formas distintas; fijar un contrato/base URL y validarlo al iniciar.
- `backend/config/database.js` exige TLS en MySQL y desactiva la verificación del certificado. Hay que hacer esta configuración explícita y segura antes de staging.
- `DoLogin` lanza mensajes con punto final que `users.controller.js` compara sin punto; el error no se traduce a 401 y la interfaz no reconoce el resultado.
- Swagger no cubre todas las rutas actuales y varios contratos deben sincronizarse con el frontend.
- Categorías, favoritos, conversaciones y parte de la experiencia de cursos tienen componentes de muestra o placeholders.
- Los scripts de pruebas no son fiables todavía: el script raíz no tiene suite; el del backend pasa un directorio de forma inválida; el descubrimiento automático detecta `backend/seeders/test.js`, que intenta conectarse a una base externa.
- En la última revisión, 11 pruebas unitarias seleccionadas pasaron y el typecheck de frontend pasó. El build compiló, pero el lint reportó que falta `eslint-plugin-react-hooks`. No se verificaron flujos integrados contra MySQL.

## Dependencias entre sprints

```text
Sprint 0 (base técnica)
        ├── Sprint 1 (Wallet)
        ├── Sprint 2 (Comunidad)
        ├── Sprint 3 (Perfil)
        └── Sprint 4 (Educación)
                  \  |  /
             Sprint 5 (integración y entrega)
```

Los Sprints 1–4 dependen de la base de contratos, autenticación y pruebas del Sprint 0. Se pueden paralelizar si hay más de una persona, manteniendo las migraciones y contratos API coordinados. El Sprint 5 requiere los criterios de aceptación de todos los módulos completados.

## Sprints propuestos

### Sprint 0 — Base técnica y contratos

**Objetivo:** que el repositorio sea predecible para desarrollar y probar los módulos.

- [ ] Corregir el mapeo de errores de login y agregar pruebas para usuario inexistente, contraseña incorrecta, login válido y `/auth/me`.
- [ ] Reparar scripts de tests; excluir seeders del descubrimiento automático y hacer que el comando documentado ejecute solo pruebas.
- [ ] Alinear Next/ESLint, instalar/configurar el plugin faltante y lograr un lint real, no solo compilación.
- [ ] Normalizar la URL base de API, documentar todas las variables y corregir los servicios que usan rutas distintas a las registradas.
- [ ] Revisar contratos y modelos/migraciones; sincronizar OpenAPI y probar migraciones desde una base vacía en una base de test aislada.
- [ ] Configurar TLS de MySQL con validación de certificado habilitada en ambientes desplegados y una configuración local explícita.

**Criterio de aceptación:** registro/login generan respuestas consistentes; pruebas, typecheck, lint y build terminan correctamente; la API documentada coincide con las rutas montadas; las migraciones se ejecutan sin datos de producción.

### Sprint 1 — Wallet: validar y completar el módulo más avanzado

**Objetivo:** preservar el funcionamiento existente y completar el alcance acordado de finanzas personales.

- [ ] Crear pruebas unitarias e integración de transacciones: crear, listar, editar, borrar, filtros mensuales, aislamiento por usuario y errores.
- [ ] Verificar los cálculos de ingresos, gastos, aportes a metas y saldo disponible en límites de mes/año y con montos decimales.
- [ ] Resolver la fuente de verdad de categorías; migrar datos de forma segura si se cambia el esquema.
- [ ] Implementar crear/editar/eliminar categorías y validarlas tanto en frontend como en backend.
- [ ] Diseñar e implementar presupuestos por período y categoría: modelo/migración, API protegida, formulario, resumen de gasto y estado contra presupuesto.
- [ ] Conectar edición de metas y fechas objetivo a la interfaz; probar aportes y progreso acumulado.
- [ ] Mostrar errores de carga/guardado y estados vacíos distintos de un error del servidor.

**Criterio de aceptación:** un usuario puede registrar ingresos/gastos, crear presupuesto, comparar gasto real, administrar categorías y metas; todos los saldos coinciden con datos de prueba conocidos y no son visibles para otras cuentas.

### Sprint 2 — Comunidad: cerrar la experiencia social

**Objetivo:** completar la participación en comunidades públicas y privadas con permisos previsibles.

- [ ] Registrar o retirar la llamada a `GET /communities/:id`; mantener frontend y backend con el mismo contrato.
- [ ] Implementar el ciclo de solicitud privada: pendiente, aprobación/rechazo por administrador, membresía activa y salida/revocación.
- [ ] Aplicar permisos por rol a administración de comunidad, miembros y publicaciones; probar accesos de no miembros y miembros suspendidos.
- [ ] Completar interacciones del MVP: feed, publicaciones de texto/enlace, edición/borrado propio, upvote/downvote y comentarios/respuestas.
- [ ] Sincronizar puntajes y contadores de votos/comentarios bajo concurrencia y añadir pruebas de regresión.
- [ ] Añadir estados de carga, error, vacío y reintento; reemplazar o retirar el panel de conversaciones estático.
- [ ] Mantener imágenes/video y chat fuera del alcance de este MVP, salvo una decisión posterior de alcance.

**Criterio de aceptación:** usuario puede unirse a una comunidad pública, solicitar acceso a una privada, participar cuando se aprueba y ver únicamente contenido permitido; las interacciones persisten después de recargar.

### Sprint 3 — Perfil y gestión de cuenta

**Objetivo:** permitir que cada usuario gestione su identidad desde una sección propia.

- [ ] Definir campos iniciales de perfil: nombre y correo; dejar avatar y otros datos fuera hasta definir almacenamiento y privacidad.
- [ ] Añadir una sección `/user/profile` y un enlace de navegación visible.
- [ ] Crear o ampliar endpoints autenticados para leer y actualizar perfil, con validación y protección de campos de sistema.
- [ ] Implementar cambio de contraseña solicitando la contraseña actual y aplicando política mínima del proyecto.
- [ ] Resolver unicidad del correo/nombre y mostrar conflictos con mensajes accionables.
- [ ] Añadir pruebas API/UI de lectura, actualización, sesión expirada y cambio de contraseña.

**Criterio de aceptación:** el usuario puede consultar/editar sus datos y cambiar contraseña; no puede modificar datos de otra cuenta y los cambios se reflejan al volver a iniciar sesión.

### Sprint 4 — Educación: construir el recorrido de aprendizaje

**Objetivo:** convertir el catálogo actual en cursos estructurados que un estudiante pueda completar.

- [ ] Definir entidades y migraciones para secciones/lecciones y recursos de curso, preservando los cursos existentes.
- [ ] Diseñar la experiencia del autor para crear/ordenar/publicar cursos y lecciones; validar que solo el creador autorizado pueda administrarlos.
- [ ] Filtrar cursos públicos por estado publicado en listado y detalle; mantener borradores disponibles solo para sus autores.
- [ ] Implementar inscripción gratuita y progreso por estudiante/lección; ofrecer continuar desde la última lección.
- [ ] Conectar navegación del curso, contenido y estados de finalización desde Next.js.
- [ ] Resolver Favoritos: persistirlos para el usuario o retirar el enlace del MVP.
- [ ] Mantener precios/cobros fuera del MVP; ocultar o desactivar compra hasta que exista un proveedor y un flujo de pago seguro.

**Criterio de aceptación:** autor puede crear un curso con varias lecciones, publicarlo y verlo en el catálogo; estudiante puede inscribirse gratis, avanzar, guardar progreso y reanudarlo.

### Sprint 5 — Integración, calidad y entrega

**Objetivo:** validar recorridos completos y preparar una entrega reproducible.

- [ ] Añadir pruebas end-to-end para registro/login, perfil, presupuesto/transacción/meta, ciclo comunitario y curso/progreso.
- [ ] Verificar responsive, teclado/lector de pantalla, formularios, confirmaciones para acciones destructivas y estados de carga/error.
- [ ] Eliminar placeholders, imports/código sin uso y enlaces que lleven a pantallas vacías.
- [ ] Ejecutar migración y pruebas en una base aislada; probar reinicio del servicio y manejo de errores de DB.
- [ ] Configurar CI con lint, typecheck, tests, build y revisión de migraciones.
- [ ] Preparar staging: secretos fuera de Git, CORS, TLS validado, logs, health check, backups y procedimiento de rollback.
- [ ] Hacer smoke test de los flujos acordados en staging y corregir cualquier bloqueo antes de la defensa/entrega.
- [ ] Actualizar README público y Swagger para reflejar la experiencia final, no el backlog interno.

**Criterio de aceptación:** pipeline verde, migraciones reproducibles y recorrido completo de cada pilar probado en staging con los criterios anteriores.

## Decisiones fuera del MVP actual

- Gastos compartidos y cartera de acciones/CEDEARs: no están incluidos en el alcance confirmado.
- Chat en tiempo real, archivos multimedia y cobros de cursos: no se implementan en estos sprints.
- Avatar de perfil: queda postergado hasta elegir un proveedor/estrategia de almacenamiento de imágenes.
- Los cursos pagos no deben presentarse como comprables hasta implementar inscripción y pagos.
