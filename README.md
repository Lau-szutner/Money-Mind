# Money Mind

Money Mind es una aplicación para la gestión financiera que permite a los usuarios administrar sus ingresos, gastos, presupuestos, logros de ahorro (gastos estimados mensuales) y gastos compartidos con otros usuarios. Además, ofrece la posibilidad de gestionar un portafolio de acciones y CEDEARs.

El proyecto está desarrollado con Next.js para el frontend y Express.js con MySQL para el backend, siguiendo el patrón MVC para una arquitectura organizada y escalable.

---

## Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/Lau-szutner/Money-Mind.git
cd Money-Mind
```

2. Instala las dependencias:

```bash
npm install
```

3. Configura el archivo `.env`:

```env
PORT=4000
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=money_mind_db
JWT_SECRET_KEY=
```

`JWT_SECRET_KEY` es obligatoria para iniciar el backend y debe contener al menos 32 bytes aleatorios. Puedes generarla con `openssl rand -base64 32` y guardar el resultado como secreto de entorno. No uses valores de ejemplo ni compartas esta clave.

4. Crea la base de datos `money_mind_db` en MySQL y verifica que las credenciales del `.env` sean correctas.

5. Aplica las migraciones desde el directorio `backend`:

```bash
cd backend
npm run db:migrate
```

La migración inicial crea las tablas si la base está vacía, adopta un esquema que ya contiene todas las tablas de la aplicación y se detiene si encuentra un esquema parcial. Sequelize registra las migraciones aplicadas en `SequelizeMeta`; los cambios de esquema futuros deben agregarse como nuevas migraciones, no mediante `sequelize.sync()`.

6. Ejecuta el proyecto desde la raíz:

```bash
cd ..
npm run dev
```

En desarrollo, el backend aplica primero las migraciones y después comprueba la conexión a MySQL antes de escuchar. Si la base de datos no está disponible, el proceso termina con error. Para producción, ejecuta `npm run db:migrate` y luego `npm start` desde `backend`.

El servidor correrá en `http://localhost:4000`.
El frontend correrá en `http://localhost:3000`.

---

## Endpoints

### 1. Registro y autenticación

<<<<<<< HEAD
#### 1.1 Registro de Usuario

**POST** `http://localhost:4000/users/`
=======
**POST** `/users/`
>>>>>>> 3d875dd (prueba1)

**Request Body:**

```json
{
<<<<<<< HEAD
  "name": "root",
  "email": "root@example.com",
  "password": "root"
=======
  "name": "Juan Perez",
  "name": "Juan Perez",
  "email": "juan@example.com"
>>>>>>> 3d875dd (prueba1)
}
```

**Response:**

```json
{
  "message": "Usuario registrado",
  "userId": 1
}
```

#### 1.2 Login de Usuario

**POST** `http://localhost:4000/login/`

**Request Body:**

```json
{
  "email": "root@example.com",
  "password": "root"
}
```

**Response:**

```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 2. Gestión de Gastos

#### 2.1 Creación de Gasto

**POST** `http://localhost:4000/spends/`

**Request Body:**

```json
{
  "title": "Nuevo gasto",
  "description": "Compra de libros",
  "category": "Libros",
  "amount": 12312
}
```

**Response:**

```json
{
  "message": "Gasto creado",
  "spendId": 1
}
```

#### 2.2 Obtener Todos los Gastos

**GET** `http://localhost:4000/spends/`

**Response:**

```json
[
  {
    "id": 1,
    "title": "Compra de libros",
    "description": "Libros de programación",
    "category": "Libros",
    "amount": 12312
  }
]
```

#### 2.3 Obtener Gasto por ID

**GET** `http://localhost:4000/spends/:id`

**Response:**

```json
{
  "id": 1,
  "title": "Compra de libros",
  "description": "Libros de programación",
  "category": "Libros",
  "amount": 12312
}
```

#### 2.4 Obtener Gastos por Usuario

**GET** `http://localhost:4000/spends/user/:id`

**Response:**

```json
[
  {
    "id": 1,
    "title": "Cena con amigos",
    "description": "Restaurante italiano",
    "category": "Alimentos",
    "amount": 2000
  }
]
```

#### 2.5 Actualizar Gasto

**PUT** `http://localhost:4000/spends/:id`

**Request Body:**

```json
{
  "title": "Cena con amigos",
  "description": "Cena en restaurante",
  "category": "Comida",
  "amount": 2500
}
```

**Response:**

```json
{
  "id": 1,
  "title": "Cena con amigos",
  "description": "Cena en restaurante",
  "category": "Comida",
  "amount": 2500
}
```

#### 2.6 Eliminar Gasto

**DELETE** `http://localhost:4000/spends/:id`

**Response:**

```json
{
  "message": "Gasto eliminado correctamente"
}
```

---

## Base de Datos

La base de datos `money_mind_db` tiene las siguientes tablas principales:

### **1. users**
Almacena información de los usuarios registrados.

- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR)

### **2. spends**
Registra los gastos de cada usuario.

- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `title` (VARCHAR)
- `description` (TEXT)
- `category` (VARCHAR)
- `amount` (DECIMAL)
- `user_id` (INT, FOREIGN KEY -> users.id)

---

## Autenticación con JWT

- Para acceder a los endpoints de gastos, el usuario debe estar autenticado.
- Debe enviarse un token JWT en el `Authorization Header`.
- Ejemplo de autenticación:

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## Contribución
Si deseas contribuir al proyecto, haz un fork del repositorio y envía un Pull Request con tus mejoras.

---

© 2025 Money Mind

