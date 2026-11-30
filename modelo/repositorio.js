// Reglas de datos de los productos. Ya no lee localStorage: recibe la
// lista que viene de la API y devuelve los cálculos que necesita la vista.
import { UMBRAL_STOCK_BAJO } from './datos.js';

// ---------- Reglas del dominio ----------
export function esStockBajo(producto) {
  return producto.stock <= UMBRAL_STOCK_BAJO;
}

export function productosConStockBajo(productos) {
  return productos.filter(esStockBajo);
}

// Los más nuevos primero (el id crece con cada producto agregado).
export function productosRecientes(productos, cantidad) {
  return [...productos].sort((a, b) => b.id - a.id).slice(0, cantidad);
}

// Cifras del inventario para el tablero de inicio.
export function resumenInventario(productos) {
  return {
    total: productos.length,
    stockBajo: productos.filter(esStockBajo).length,
    valor: productos.reduce((suma, producto) => suma + producto.precio * producto.stock, 0),
    categorias: new Set(productos.map(producto => producto.categoria)).size,
  };
}

// Devuelve true si algún otro producto ya usa ese código.
export function existeCodigo(productos, codigo, idExcluido) {
  return productos.some(producto =>
    producto.id !== idExcluido && producto.codigo.toLowerCase() === codigo.toLowerCase());
}

// Ejemplo: "PROD-007" para el siguiente producto.
export function codigoSugerido(productos = []) {
  const numeros = productos
    .map(producto => Number((producto.codigo.match(/(\d+)$/) || [])[1]))
    .filter(Number.isFinite);
  return 'PROD-' + String(Math.max(0, ...numeros) + 1).padStart(3, '0');
}
