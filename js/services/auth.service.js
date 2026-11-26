// Peticiones relacionadas con registro, login y perfil.
import { API_URL } from "../config.js";

// Error con los datos que mandó la API: código HTTP y errores por campo.
export class ErrorAPI extends Error {
  constructor(mensaje, { estado = 0, errores = {} } = {}) {
    super(mensaje);
    this.name = "ErrorAPI";
    this.estado = estado;
    this.errores = errores;
  }
}

async function solicitar(ruta, opciones = {}) {
  const url = `${API_URL.replace(/\/$/, "")}${ruta}`;
  let respuesta;

  try {
    respuesta = await fetch(url, opciones);
  } catch {
    throw new ErrorAPI(
      "No se pudo conectar con el servidor. Verifica que la API esté encendida."
    );
  }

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

export function iniciarSesion({ email, password }) {
  return solicitar("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function registrarUsuario({ nombre, email, password }) {
  return solicitar("/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, password }),
  });
}

export function obtenerPerfil(token) {
  return solicitar("/auth/perfil", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
