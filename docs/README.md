# Quedamos API

API REST para organizar actividades y conocer gente. Los usuarios publican planes (una ruta de senderismo, una tarde de juegos, un café...) y otras personas se apuntan hasta completar las plazas.

**Tecnologías:** Node.js 22 · Express 5 · MongoDB 8 (Docker) · Mongoose · bcrypt · JWT · Vitest · JSDoc

Autora: Leticia Medina

📄 **Memoria del proyecto:** [docs/MEMORIA.pdf](./docs/MEMORIA.pdf)
---

## Requisitos

- [Node.js](https://nodejs.org/) 22 o superior (se usa `node --watch`)
- [Docker](https://www.docker.com/) con Docker Compose (para MongoDB)

## Instalación

```bash
git clone https://github.com/lmdinforsystem-cmyk/quedamos-api.git
cd quedamos-api
npm install
cp .env.example .env      # y rellena tus valores (ver la tabla de abajo)
```

## Variables de entorno

Todas se cargan y validan en `src/config/env.js`. Si falta una obligatoria, la API no arranca y dice cuál falta.

| Variable | Obligatoria | Ejemplo | Para qué sirve |
|---|---|---|---|
| `PORT` | No (3000) | `3001` | Puerto de la API |
| `MONGO_URI` | **Sí** | `mongodb://127.0.0.1:27017/quedamos` | Conexión a MongoDB |
| `JWT_SECRET` | **Sí** | una clave larga y aleatoria | Firmar los tokens |
| `JWT_EXPIRES_IN` | No (`1d`) | `1d` | Caducidad de los tokens |
| `FRONTEND_URL` | No | `http://localhost:5173` | Origen permitido por CORS |
| `ADMIN_NAME` | No | `Admin` | Nombre del admin (script `seed:admin`) |
| `ADMIN_EMAIL` | Para el seed | `admin@quedamos.com` | Email del admin |
| `ADMIN_PASSWORD` | Para el seed | `Admin1234` | Contraseña del admin (mín. 8 caracteres, letras y números) |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

> Se usa `127.0.0.1` y no `localhost` en `MONGO_URI` porque Node puede resolver `localhost` a la IPv6 `::1`, donde MongoDB no escucha por defecto.

## Arrancar el proyecto

```bash
docker compose up -d      # 1. MongoDB en un contenedor (puerto 27017)
npm run seed:admin        # 2. Crea el usuario admin (solo la primera vez)
npm run dev               # 3. La API en modo desarrollo
```

Si todo va bien, la terminal muestra:

```
MongoDB conectado: quedamos
Servidor escuchando en http://localhost:3001
```

Comprobación rápida: `http://localhost:3001/api/health` → `{ "status": "ok" }`

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca la API y la reinicia al guardar (`node --watch`) |
| `npm start` | Arranca la API (producción) |
| `npm test` | Ejecuta los tests una vez |
| `npm run test:watch` | Ejecuta los tests cada vez que guardas |
| `npm run seed:admin` | Crea el admin con los datos del `.env` (si ya existe, lo convierte en admin) |
| `npm run docs` | Genera la documentación JSDoc en `jsdoc/` |

### MongoDB con Docker

```bash
docker compose up -d      # arrancar
docker compose stop       # parar (sin borrar nada)
docker compose down       # eliminar el contenedor (los datos se conservan en el volumen)
```

> ⚠️ `docker compose down -v` borra también el volumen, es decir, **todos los datos**.

## Tests

```bash
npm test
```

Tests unitarios con **Vitest**. No necesitan base de datos, ni Docker, ni `.env` (sus variables están en `vitest.config.js`).

| Archivo | Qué prueba |
|---|---|
| `tests/isAdmin.test.js` | El middleware de autorización, con `req`, `res` y `next` simulados |
| `tests/isAuthenticated.test.js` | El middleware de autenticación (sin token, token falso, token válido) |
| `tests/permissions.test.js` | La regla "solo el creador o un admin" |
| `tests/activityRules.test.js` | Las 4 reglas para apuntarse a una actividad |
| `tests/filters.test.js` | La construcción del filtro a partir de los query params |
| `tests/validators.test.js` | La validación de la contraseña y de la fecha futura |

## Endpoints

Todas las rutas empiezan por `/api`. Las rutas protegidas necesitan la cabecera `Authorization: Bearer <token>` (el token se obtiene en el login).

| Método | Ruta | Quién | Qué hace | Éxito |
|---|---|---|---|---|
| GET | `/health` | Público | Comprueba que la API funciona | 200 |
| POST | `/auth/register` | Público | Registro (el rol siempre es `user`) | 201 |
| POST | `/auth/login` | Público | Login: devuelve el token y el usuario | 200 |
| GET | `/auth/me` | Logueado | Datos del usuario del token | 200 |
| GET | `/activities` | Público | Lista las actividades (admite filtros) | 200 |
| GET | `/activities/joined` | Logueado | Actividades en las que participo | 200 |
| GET | `/activities/:id` | Público | Una actividad, con creador y participantes | 200 |
| POST | `/activities` | Logueado | Crea una actividad (el creador sale del token) | 201 |
| PATCH | `/activities/:id` | Creador o admin | Modifica una actividad | 200 |
| DELETE | `/activities/:id` | Creador o admin | Borra una actividad | 200 |
| POST | `/activities/:id/join` | Logueado | Apuntarse | 200 |
| DELETE | `/activities/:id/leave` | Logueado | Cancelar la participación | 200 |
| GET | `/admin/users` | **Admin** | Lista los usuarios registrados | 200 |

**Filtros** de `GET /activities` (se pueden combinar):

| Query param | Ejemplo | Resultado |
|---|---|---|
| `city` | `?city=bilbao` | Ciudad exacta, sin distinguir mayúsculas |
| `category` | `?category=cultura` | Una de: `deporte`, `cultura`, `ocio`, `gastronomia`, `juegos`, `citas`, `otros` |
| `available` | `?available=true` | Solo actividades con plazas libres |

**Reglas para apuntarse:** la actividad no ha pasado, no es tuya, no estás ya apuntado y quedan plazas. Se comprueban con una actualización atómica, para que dos personas no puedan ocupar a la vez la última plaza.

**Códigos de error:** todas las respuestas de error tienen la forma `{ "error": "mensaje" }`.

| Código | Cuándo |
|---|---|
| 400 | Datos no válidos, JSON mal escrito, id con formato incorrecto o regla de negocio incumplida |
| 401 | Sin token, o token falso o caducado |
| 403 | Token válido, pero sin permiso (no eres el creador ni admin) |
| 404 | El recurso o la ruta no existen |
| 409 | Email ya registrado |
| 500 | Error inesperado (sin detalles para el cliente; se registra en la consola) |

## Colección de Postman

En la carpeta [`postman/`](./postman) está la colección exportada con todas las peticiones y sus casos de error. Para usarla: en Postman, **Import** → selecciona el archivo.

1. Lanza **Login Ana**, **Login Luis** y **Login Admin**: sus scripts guardan los tokens en las variables `{{token}}`, `{{tokenLuis}}` y `{{tokenAdmin}}`.
2. **Crear actividad** guarda el id de la actividad en `{{activityId}}`.
3. El resto de peticiones usan esas variables automáticamente.

## Modelo de datos

- **`User`** (colección): `name`, `email` (único), `password` (hash de bcrypt, oculto con `select: false`), `role` (`user` | `admin`).
- **`Activity`** (colección): `title`, `description`, `city`, `category`, `date`, `maxParticipants` (2-50), `creator` y `participants`.
  - `creator` está **referenciado** (`ObjectId` → `User`, con `populate`).
  - `participants` está **embebido**: un array de `{ user, joinedAt }` dentro de cada actividad.
  - `availableSpots` es un campo **virtual** (plazas menos participantes).

## Estructura del proyecto

```
src/
├── config/          # env.js (variables validadas), db.js (conexión), constants.js (categorías)
├── models/          # Esquemas de Mongoose: User y Activity
├── routes/          # router.js (índice) y las rutas de auth, activities y admin
├── controllers/     # Leen la petición y responden
├── services/        # Lógica de negocio y acceso a la base de datos
├── middlewares/     # isAuthenticated, isAdmin, notFound y errorHandler
├── utils/           # Funciones puras: permisos, reglas, filtros, validaciones, token, AppError
├── scripts/         # createAdmin.js (npm run seed:admin)
├── app.js           # Configura Express (CORS, JSON, rutas, errores)
└── server.js        # Conecta a MongoDB y arranca el servidor
tests/               # Tests unitarios (Vitest)
postman/             # Colección de Postman
docker-compose.yml   # MongoDB
```

## Documentación del código (JSDoc)

Las utilidades, los middlewares, los servicios y los controladores están documentados con comentarios JSDoc. VS Code los muestra al pasar el ratón por encima, y además se puede generar una web:

```bash
npm run docs      # genera la carpeta jsdoc/ (abre jsdoc/index.html en el navegador)
```

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `EADDRINUSE` o `Cannot GET` inesperados | El puerto está ocupado por otro programa: cambia `PORT` en el `.env` |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB no está arrancado: `docker compose up -d` |
| `Faltan variables de entorno: ...` | Copia `.env.example` a `.env` y rellénalo |
| 401 en rutas que antes funcionaban | El token ha caducado: vuelve a hacer login |
| He convertido un usuario en admin y sigue dando 403 | El rol va dentro del token: vuelve a hacer login |