# MoneyMind

**MoneyMind** es una plataforma web de educación financiera desarrollada como proyecto de tesis universitaria. Su propósito es reunir herramientas para organizar las finanzas personales, aprender sobre el manejo del dinero y compartir experiencias con una comunidad.

## Visión del proyecto

La plataforma se organiza en tres pilares:

### Wallet — Finanzas personales

Permite registrar ingresos y gastos, consultar movimientos por período, visualizar balances y gráficos, y definir metas de ahorro con aportes y seguimiento de progreso. La planificación mediante presupuestos forma parte del alcance del módulo.

### Comunidad — Aprendizaje compartido

Ofrece comunidades temáticas donde las personas pueden publicar avances o consultas, participar en conversaciones mediante comentarios y responder a otras publicaciones.

### Educación y cursos

Propone organizar contenidos de educación financiera en cursos estructurados, con información sobre temas, autores y recursos de aprendizaje. El repositorio incluye una base de catálogo y administración de cursos sobre la que se desarrolla esta experiencia educativa.

## Tecnologías

- **Frontend:** Next.js 15 con App Router, React 19, TypeScript y JavaScript, Tailwind CSS 4.
- **Backend:** Node.js y Express 4.
- **Persistencia:** MySQL mediante Sequelize 6 y `mysql2`.
- **Autenticación:** JWT y bcrypt.
- **Documentación de API:** OpenAPI/Swagger.

El proyecto utiliza npm workspaces: el frontend y el backend se encuentran en paquetes separados y pueden iniciarse juntos desde la raíz.

## Arquitectura y estructura

```text
.
├── backend/
│   ├── config/        # Conexión a MySQL, autenticación y configuración
│   ├── controllers/   # Lógica de los endpoints
│   ├── docs/          # Especificación OpenAPI
│   ├── middlewares/   # Autenticación y controles de acceso
│   ├── migrations/    # Evolución del esquema de base de datos
│   ├── models/        # Modelos Sequelize y relaciones
│   ├── routes/        # Rutas REST por módulo
│   ├── seeders/       # Datos de ejemplo para desarrollo
│   └── test/          # Pruebas del backend
├── frontend/
│   └── src/
│       ├── app/       # Páginas y componentes por módulo
│       └── context/   # Estado compartido de autenticación
├── diagrams/          # Diagramas de datos
├── docs/              # Documentación y planificación del proyecto
└── package.json       # Workspaces y scripts de desarrollo
```

El backend separa rutas, controladores, modelos, middleware y utilidades. El frontend consume la API REST desde páginas y servicios organizados por funcionalidad.

## Requisitos

- Node.js 20.6 o posterior y npm.
- MySQL accesible desde el backend.

La configuración de base de datos utiliza TLS. Asegúrate de que la instancia MySQL permita conexiones TLS.

## Puesta en marcha local

1. Instala las dependencias desde la raíz:

   ```bash
   npm install
   ```

2. Crea los archivos de configuración locales a partir de la plantilla:

   ```bash
   cp .env.example backend/.env
   cp .env.example frontend/.env.local
   ```

3. En `backend/.env`, configura `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD` para tu instancia de MySQL. Crea la base de datos indicada.

   Genera `JWT_SECRET_KEY` con `openssl rand -base64 32` y guárdala únicamente en el archivo local. No compartas ni publiques secretos.

4. En `frontend/.env.local`, configura `NEXT_PUBLIC_API_URL` con la URL del backend. Para el entorno local, utiliza `http://localhost:4000/`, incluida la barra final.

5. Ejecuta las migraciones:

   ```bash
   cd backend
   npm run db:migrate
   cd ..
   ```

6. Inicia el frontend y el backend desde la raíz:

   ```bash
   npm run dev
   ```

   El frontend estará disponible en `http://localhost:3000` y la API en `http://localhost:4000`.

### Variables de entorno

La plantilla `.env.example` contiene las variables utilizadas por los paquetes:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto del backend; por defecto, `4000`. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Parámetros de conexión a MySQL. |
| `JWT_SECRET_KEY` | Secreto para firmar y verificar los JWT; debe tener al menos 32 bytes. |
| `FRONTEND_URL` | Origen adicional autorizado por CORS en el backend. |
| `NEXT_PUBLIC_API_URL` | URL base de la API consumida por el frontend. |
| `RENDER_EXTERNAL_URL` | Variable opcional para mostrar la URL del backend en el mensaje de inicio. |

### Correo de recuperación de contraseña (Resend)

El backend envía los mensajes por SMTP mediante Nodemailer. Para habilitar envíos reales:

1. Crea una cuenta en [Resend](https://resend.com/) y agrega un dominio o subdominio que controles. Resend requiere verificarlo antes de permitir envíos.
2. Publica los registros DNS que Resend indique y espera a que el dominio figure como verificado.
3. Crea una API key en Resend. En `backend/.env`, configura `SMTP_PASSWORD` con esa clave y `MAIL_FROM` con una dirección del dominio verificado, por ejemplo `Money Mind <no-reply@auth.tudominio.com>`.
4. Conserva los valores SMTP de Resend de `.env.example` (`smtp.resend.com`, puerto `465`, usuario `resend`, TLS habilitado). En producción, configura esas variables como secretos/variables de entorno del servicio backend y reinícialo.

No publiques la API key ni la guardes en el repositorio. Sin SMTP configurado, el entorno local solo imprime el enlace de recuperación en la terminal del backend; eso no envía un correo.

### Datos de ejemplo

Los seeders son opcionales y están destinados a desarrollo. Para ejecutarlos, crea también `backend/.env.local` (por ejemplo, con `cp .env.example backend/.env.local`) y, desde `backend/`, ejecuta `npm run seed:local` para cargar datos de ejemplo o `npm run seed:realistic` para agregar transacciones de demostración. Utiliza una base de datos de desarrollo.

## API

La API está organizada por módulos:

- `/auth`: registro, inicio de sesión y consulta del usuario autenticado.
- `/transactions` y `/wallet`: transacciones y metas de ahorro.
- `/categories`: consulta de categorías.
- `/communities` y `/posts`: comunidades, publicaciones, votos y comentarios.
- `/courses`: catálogo y administración de cursos.

La documentación interactiva de Swagger está disponible en `http://localhost:4000/api-docs`.

## Ejecución para producción

Configura las variables de entorno del servidor y una URL pública del backend en `NEXT_PUBLIC_API_URL`. Aplica las migraciones antes de iniciar la API:

```bash
cd backend
npm run db:migrate
npm start
```

En el frontend, compila y ejecuta la aplicación:

```bash
cd frontend
npm run build
npm start
```
