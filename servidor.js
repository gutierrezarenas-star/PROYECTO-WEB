// Servidor local del frontend.
// Envía los archivos sin caché para que, al cambiar el código, el navegador
// no siga usando versiones viejas de los controladores o las vistas.
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { URL } = require('node:url');

const PUERTO = Number(process.env.PORT || 3000);
const RAIZ = __dirname;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

const CABECERAS_SIN_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
  'X-Content-Type-Options': 'nosniff',
};

function responderTexto(respuesta, estado, mensaje) {
  respuesta.writeHead(estado, {
    ...CABECERAS_SIN_CACHE,
    'Content-Type': 'text/plain; charset=utf-8',
  });
  respuesta.end(mensaje);
}

const servidor = http.createServer(async (peticion, respuesta) => {
  if (peticion.method !== 'GET' && peticion.method !== 'HEAD') {
    respuesta.setHeader('Allow', 'GET, HEAD');
    responderTexto(respuesta, 405, 'Método no permitido.');
    return;
  }

  try {
    const direccion = new URL(peticion.url, `http://${peticion.headers.host || 'localhost'}`);
    let ruta = decodeURIComponent(direccion.pathname);

    if (ruta === '/' || ruta === '') ruta = '/index.html';

    const archivo = path.resolve(RAIZ, `.${ruta}`);
    const dentroDelProyecto = archivo === RAIZ || archivo.startsWith(RAIZ + path.sep);

    if (!dentroDelProyecto) {
      responderTexto(respuesta, 403, 'Acceso denegado.');
      return;
    }

    let informacion;
    try {
      informacion = await fsp.stat(archivo);
    } catch {
      responderTexto(respuesta, 404, 'Archivo no encontrado.');
      return;
    }

    if (informacion.isDirectory()) {
      const indice = path.join(archivo, 'index.html');
      try {
        informacion = await fsp.stat(indice);
        respuesta.writeHead(301, {
          ...CABECERAS_SIN_CACHE,
          Location: `${direccion.pathname.replace(/\/?$/, '/')}index.html`,
        });
        respuesta.end();
        return;
      } catch {
        responderTexto(respuesta, 404, 'Archivo no encontrado.');
        return;
      }
    }

    const extension = path.extname(archivo).toLowerCase();
    respuesta.writeHead(200, {
      ...CABECERAS_SIN_CACHE,
      'Content-Type': TIPOS[extension] || 'application/octet-stream',
      'Content-Length': informacion.size,
    });

    if (peticion.method === 'HEAD') {
      respuesta.end();
      return;
    }

    fs.createReadStream(archivo)
      .on('error', () => {
        if (!respuesta.headersSent) responderTexto(respuesta, 500, 'No se pudo leer el archivo.');
        else respuesta.destroy();
      })
      .pipe(respuesta);
  } catch (error) {
    console.error('Error atendiendo la petición:', error);
    if (!respuesta.headersSent) responderTexto(respuesta, 500, 'Error interno del servidor.');
    else respuesta.destroy();
  }
});

servidor.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${PUERTO} ya está ocupado. Cierra el otro servidor o usa: $env:PORT=3002; node servidor.js`);
  } else {
    console.error('No se pudo iniciar el servidor:', error);
  }
  process.exit(1);
});

servidor.listen(PUERTO, () => {
  console.log(`Frontend de StoreManager en http://localhost:${PUERTO}`);
  console.log('Archivos sin caché: los cambios se verán al recargar.');
});
