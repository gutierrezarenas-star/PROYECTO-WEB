// Peticiones relacionadas con registro, login y perfil.
import { solicitarAPI } from "./api.service.js?v=20261130-2";

export { ErrorAPI } from "./api.service.js?v=20261130-2";

export function iniciarSesion({ email, password }) {
  return solicitarAPI("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function registrarUsuario({ nombre, email, password }) {
  return solicitarAPI("/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, password }),
  });
}

export function obtenerPerfil(token) {
  return solicitarAPI("/auth/perfil", { token });
}
