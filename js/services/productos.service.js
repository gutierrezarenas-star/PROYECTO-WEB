// Operaciones del CRUD de productos contra la API.
// El token se añade automáticamente a las peticiones protegidas.
import { solicitarAPI } from "./api.service.js?v=20261130-2";
import { obtenerToken } from "../sesion.js";

function conToken() {
  return { token: obtenerToken() };
}

export function listarProductos() {
  return solicitarAPI("/productos");
}

export function obtenerProducto(id) {
  return solicitarAPI(`/productos/${id}`);
}

export function crearProducto(producto) {
  return solicitarAPI("/productos", {
    ...conToken(),
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
}

export function actualizarProducto(id, producto) {
  return solicitarAPI(`/productos/${id}`, {
    ...conToken(),
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
}

export function eliminarProducto(id) {
  return solicitarAPI(`/productos/${id}`, {
    ...conToken(),
    method: "DELETE",
  });
}
