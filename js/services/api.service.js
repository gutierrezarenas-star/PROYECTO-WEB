// Peticiones HTTP compartidas por todos los servicios del frontend.
// Centraliza la URL de la API y la traducción de errores HTTP.
import { API_URL } from "../config.js";

export class ErrorAPI extends Error {
  constructor(mensaje, { estado = 0, errores = {} } = {}) {
    super(mensaje);
    this.name = "ErrorAPI";
    this.estado = estado;
    this.errores = errores;
  }
}

// ruta: "/productos", "/auth/login", etc.
// opciones: las mismas de fetch, más `token` para Authorization.
export async function solicitarAPI(ruta, { token, ...opciones } = {}) {
  const url = `${API_URL.replace(/\/$/, "")}${ruta}`;
  const headers = new Headers(opciones.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let respuesta;

  try {
    respuesta = await fetch(url, { ...opciones, headers });
  } catch {
    throw new ErrorAPI(
      "No se pudo conectar con el servidor. Verifica que la API esté encendida."
    );
  }

  // DELETE y otras respuestas correctas pueden no traer cuerpo.
  if (respuesta.status === 204) return null;

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    // La respuesta no traía JSON (por ejemplo, un error del servidor).
  }

  if (!respuesta.ok) {
    throw new ErrorAPI(
      datos?.error || "Ocurrió un error inesperado. Intenta de nuevo.",
      {
        estado: respuesta.status,
        errores: datos?.errores || {},
      }
    );
  }

  return datos;
}
