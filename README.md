# Proyecto final programación aplicada

API REST para la gestión de reservas de un hotel.

## Caso

Permite registrar huéspedes, gestionar habitaciones por su tipo y estado (libre, ocupada, limpieza)
y crear reservaciones de varias habitaciones a la vez. Los usuarios del sistema (administrador y
operador) ingresan con validaciones y permisos según su rol.

## Integrantes

* Yoseth Alejandro Membreño Hernandez - 20241002654
* José Ernesto Fuentes Montoya - 20212021072
* Kent Said Wood Lerians - 20223030041

## Tecnologías

Node.js, Express 5, MySQL (mysql2), JWT (jsonwebtoken), bcryptjs, express-validator, helmet y cors.

## Estructura

```
reservasHotel-api/
├── src/
│   ├── app.js            # crea la app: helmet, cors, json, rutas, 404, errores
│   ├── server.js         # lee .env y llama a app.listen
│   ├── db.js             # pool de mysql2/promise
│   ├── rutas/            # una ruta por recurso
│   ├── controladores/    # una función async por endpoint
│   ├── middlewares/      # auth y permitir(...roles), validar, errores
│   ├── validaciones/     # reglas por recurso
│   └── utils/            # paginación
├── database/
│   ├── esquema.sql       # DROP/CREATE + datos de catálogo
│   └── semilla.js        # usuarios con bcrypt, huéspedes y reservaciones de ejemplo
├── postman/
│   └── ReservasHotel.postman_collection.json
├── docs/
│   ├── modelo-er.png
│   └── informe.pdf
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Instalación y puesta en marcha

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear el archivo `.env` a partir de `.env.example` y completar los datos de MySQL.
   Para `JWT_SECRET` se puede generar un texto aleatorio con:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
3. Crear la base de datos y las tablas (**borra y recrea las tablas**):
   ```bash
   mysql -u root -p < database/esquema.sql
   ```
4. Cargar los usuarios y los datos de ejemplo:
   ```bash
   npm run semilla
   ```
5. Iniciar el servidor:
   ```bash
   npm start        # producción
   npm run dev      # con recarga automática
   ```

La API queda en `http://localhost:3000`. Prueba rápida: `GET /api/salud`.

## Usuarios de prueba (creados por la semilla)

| Rol      | Correo              | Contraseña     |
|----------|---------------------|----------------|
| admin    | admin@hotel.com     | Admin12345     |
| operador | operador@hotel.com  | Operador12345  |

> Cambia estas contraseñas fuera del entorno de pruebas.

## Autenticación

`POST /api/auth/login` devuelve un token JWT. Los demás endpoints (salvo `/api/salud`) exigen el
encabezado `Authorization: Bearer <token>`.

## Endpoints

| Recurso | Método y ruta | Rol |
|---|---|---|
| Auth | `POST /api/auth/login` | público |
| Auth | `GET /api/auth/yo` | autenticado |
| Usuarios | `GET /api/usuarios`, `POST /api/usuarios`, `PATCH /api/usuarios/:id/desactivar` | admin |
| Tipos de habitación | `GET /api/tipos-habitacion`, `GET /api/tipos-habitacion/:id` | admin, operador |
| Tipos de habitación | `POST`, `PUT /:id`, `DELETE /:id` en `/api/tipos-habitacion` | admin |
| Habitaciones | `GET /api/habitaciones`, `GET /:id`, `PATCH /:id/estado` | admin, operador |
| Habitaciones | `POST`, `PUT /:id`, `DELETE /:id` en `/api/habitaciones` | admin |
| Huéspedes | `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` en `/api/huespedes` | admin, operador |
| Reservaciones | `GET`, `GET /:id`, `POST`, `PATCH /:id/cancelar`, `PATCH /:id/finalizar` en `/api/reservaciones` | admin, operador |
| Reportes | `GET /api/reportes/ocupacion` | admin, operador |
| Reportes | `GET /api/reportes/ingresos`, `GET /api/reportes/huespedes` | admin |
| Salud | `GET /api/salud` | público |

Los listados aceptan `?pagina=` y `?limite=` (máximo 100) y devuelven
`{ datos, paginacion: { pagina, limite, total, paginas } }`.

### Formato único de error

```json
{ "error": { "codigo": "VALIDACION", "mensaje": "Datos inválidos", "detalles": [{ "campo": "dni", "mensaje": "El DNI es obligatorio" }] } }
```

Códigos usados: `VALIDACION`, `NO_AUTENTICADO`, `TOKEN_INVALIDO`, `CREDENCIALES_INVALIDAS`,
`SIN_PERMISO`, `NO_ENCONTRADO`, `RUTA_NO_ENCONTRADA`, `DUPLICADO`, `EN_USO`, `REFERENCIA_INVALIDA`,
`NO_DISPONIBLE`, `ESTADO_INVALIDO`, `NO_PERMITIDO`, `JSON_INVALIDO` y `ERROR_SERVIDOR`.

### Ejemplo: crear una reservación

```http
POST /api/reservaciones
Authorization: Bearer <token>
Content-Type: application/json

{
  "huesped_id": 1,
  "fecha_entrada": "2027-01-10",
  "fecha_salida": "2027-01-13",
  "habitaciones": [3, 4]
}
```

## Reglas de negocio

* La fecha de salida debe ser posterior a la de entrada.
* Una habitación no puede tener dos reservaciones activas con fechas que se cruzan.
* Se verifica siempre si una habitación existe y está disponible en las fechas pedidas antes de reservarla.
* El total de la reservación es la suma de los subtotales (noches × precio por noche) de su detalle.
* Solo el rol admin puede gestionar usuarios y tipos de habitación.
* Una reservación cancelada o finalizada libera la habitación.

## Pruebas con Postman

Importa `postman/ReservasHotel.postman_collection.json`. Ejecuta primero **Auth → Login admin**:
el token se guarda solo y el resto de las peticiones lo usan. La variable `baseUrl` se puede cambiar
si usas otro puerto.

## Documentación

* `docs/modelo-er.png`: modelo entidad-relación.
* `docs/informe.pdf`: informe del proyecto.
