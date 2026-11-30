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

Usa el servidor incluido (`servidor.js`) para evitar que el navegador guarde
versiones viejas de los archivos. También puedes usar Python o Live Server,
pero en ese caso tendrás que limpiar la caché cuando cambies el código.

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
   node servidor.js
   ```

   El servidor envía los archivos sin caché. Si el puerto `3000` está ocupado,
   cierra el otro servidor o usa otro puerto:

   ```powershell
   $env:PORT=3002; node servidor.js
   ```

3. Abre en el navegador:

   ```text
   http://localhost:3000/login.html
   ```

   Si el navegador todavía tiene abierta una versión vieja del inventario,
   abre una vez esta dirección para forzar los archivos nuevos:

   ```text
   http://localhost:3000/inventario.html?v=20261130-2
   ```

   Después de eso, los enlaces internos ya llevan la versión nueva.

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
- Registro de usuarios desde la página.
- Cierre de sesión con el botón “Cerrar sesión”.
- Token JWT guardado con `js/sesion.js`.
- Errores por campo mostrados debajo de cada input.
- Páginas de la tienda protegidas: si no hay token, mandan al login.
- El nombre y el rol del usuario se consultan con `/auth/perfil`.
- El botón de eliminar producto solo se muestra cuando el usuario tiene rol
  `admin`. La API también lo comprueba y responde `403` si un usuario normal
  intenta borrar.
- Los iconos usan **Font Awesome 6**, cargado por CDN.
- El inventario y el inicio leen los productos desde MySQL a través de la API.
- El CRUD de productos está conectado: crear, editar y eliminar envían el token
  con `Authorization: Bearer ...`.
- Al guardar una edición se muestra la confirmación y se vuelve automáticamente
  al inventario, sin tener que pulsar "Cancelar".
- En el navegador solo se guarda el token; los productos ya no se guardan en
  `localStorage`.

> Las secciones Tienda, Carrito, Ventas y Configuración siguen siendo enlaces
> visuales; el alcance del proyecto es autenticación y gestión de inventario.

## Estructura

```text
PROYECTO-WEB/
├── index.html
├── inventario.html
├── login.html
├── registro.html
├── agregar-producto.html
├── editar-producto.html
├── servidor.js
├── css/
├── controlador/
├── modelo/
├── vista/
└── js/
    ├── config.js
    ├── sesion.js
    ├── pages/
    │   ├── login.page.js
    │   ├── registro.page.js
    │   └── sesion.page.js
    └── services/
        ├── api.service.js
        ├── auth.service.js
        └── productos.service.js
```

La API debe apuntar a la base correcta en `PROYECTO-API/.env` (`DB_NAME`). Si
los productos aparecen en MySQL pero no en la página, revisa que la API esté
encendida y que `http://localhost:3001/productos` devuelva los mismos datos.

## Notas

- No se sube `node_modules/` ni el archivo `.env`.
- Las claves de la base de datos y el secreto JWT viven en el back-end, nunca
  en el frontend.
- Si actualizas el frontend, reinicia `node servidor.js` (`Ctrl + C` y vuelve a
  ejecutarlo) para que no quede una pestaña con archivos viejos. El servidor ya
  envía `Cache-Control: no-store`, así que un `Ctrl + F5` normal es suficiente
  si usas otro servidor.
