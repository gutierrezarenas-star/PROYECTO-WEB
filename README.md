# StoreManager - Frontend

Página web del proyecto **StoreManager**. Consume una API REST hecha con
Node.js, Express y MySQL.

- **Repositorio del back-end / API:** https://github.com/gutierrezarenas-star/PROYECTO-API
- **Frontend local:** esta carpeta.

## Requisitos

- Un navegador moderno.
- La API del back-end encendida.
- Un servidor local para abrir los archivos (no sirve abrir el HTML con doble clic,
  porque los módulos de JavaScript y `fetch` necesitan `http://`).

Puedes usar Python o la extensión Live Server de VS Code.

## Cómo ejecutarlo

1. Primero enciende la API. En la carpeta del back-end:

   ```bash
   cd PROYECTO-API
   npm install
   npm run dev
   ```

   La API queda en `http://localhost:3001`.

2. Después enciende el frontend. En esta carpeta:

   ```bash
   cd PROYECTO-WEB
   python -m http.server 5500
   ```

3. Abre en el navegador:

   ```text
   http://localhost:5500/login.html
   ```

## Usuario de prueba

- **Correo:** `admin@storemanager.com`
- **Contraseña:** `Admin123*`

También se pueden crear usuarios con el endpoint `POST /auth/registro` de la API.

## Configuración de la API

La URL está en `js/config.js`:

```js
export const API_URL = "http://localhost:3001";
```

Si cambias el puerto del back-end, cambia también esa constante.

## Estado actual

Ya está conectado:

- Inicio de sesión contra la API.
- Token JWT guardado con `js/sesion.js`.
- Errores por campo mostrados debajo de cada input.
- Redirección al inicio después de iniciar sesión.

Pendiente para terminar el proyecto:

- Formulario de registro en la página.
- Cerrar sesión y proteger las páginas.
- CRUD de productos contra la API (hoy el inventario todavía usa localStorage).
- Enviar el token en las peticiones protegidas.

## Estructura

```text
PROYECTO-WEB/
├── index.html
├── inventario.html
├── login.html
├── agregar-producto.html
├── editar-producto.html
├── css/
├── controlador/
├── modelo/
├── vista/
└── js/
    ├── config.js
    ├── sesion.js
    ├── pages/
    │   └── login.page.js
    └── services/
        └── auth.service.js
```

## Notas

- No se sube `node_modules/` ni el archivo `.env`.
- Las claves de la base de datos y el secreto JWT viven en el back-end, nunca
  en el frontend.
