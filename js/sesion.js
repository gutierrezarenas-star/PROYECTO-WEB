// Único lugar que guarda, valida y borra el token.
// El token no se mezcla con los datos de la aplicación.

const CLAVE_TOKEN = "storemanager.token";

// Si "recordar" está activo, el token queda en localStorage (sobrevive al
// cerrar el navegador). Si no, queda en sessionStorage (se borra al cerrar).
export function guardarToken(token, recordar = true) {
  borrarToken();
  const almacen = recordar ? localStorage : sessionStorage;
  almacen.setItem(CLAVE_TOKEN, token);
}

export function obtenerToken() {
  return sessionStorage.getItem(CLAVE_TOKEN) || localStorage.getItem(CLAVE_TOKEN);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem(CLAVE_TOKEN);
}

// Lee el contenido del JWT sin validar la firma. Solo se usa para saber
// si ya venció y evitar mostrar las páginas con una sesión vencida.
function leerPayload(token) {
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return null;

    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const relleno = "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(base64 + relleno));
  } catch {
    return null;
  }
}

export function tokenExpirado(token = obtenerToken()) {
  if (!token) return true;

  const payload = leerPayload(token);
  if (!payload) return true;

  return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
}

export function haySesion() {
  const token = obtenerToken();
  return Boolean(token) && !tokenExpirado(token);
}
