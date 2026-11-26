// Único lugar que guarda y borra el token.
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

export function haySesion() {
  return Boolean(obtenerToken());
}
