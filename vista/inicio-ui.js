// Vista del inicio: pinta el encabezado, los indicadores y las listas resumen.
import { $, escapar, moneda, primeraMayuscula, saludoSegunHora } from './comun/utilidades.js';
import { esStockBajo } from '../modelo/repositorio.js?v=20261130-2';

function fechaCorta(ahora) {
  return ahora.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
}

function fechaLarga(ahora) {
  return primeraMayuscula(ahora.toLocaleDateString('es-CO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }));
}

export function renderEncabezado(usuario) {
  const ahora = new Date();
  const nombre = usuario?.nombre?.trim() || 'Usuario';
  $('saludo').textContent = `¡${saludoSegunHora(ahora.getHours())}, ${nombre}!`;
  $('subtitulo').textContent = `Aquí tienes el resumen de tu tienda para hoy, ${fechaCorta(ahora)}.`;
  $('fecha').textContent = fechaLarga(ahora);
}

export function renderIndicadores(indicadores) {
  $('indicadores').innerHTML = indicadores.map(indicador => `
    <article class="tarjeta indicador${indicador.alerta ? ' alerta' : ''}">
      <div class="indicador-cabecera">
        <span>${indicador.etiqueta}</span>
        <span class="indicador-icono"><i class="fa-solid ${indicador.icono}" aria-hidden="true"></i></span>
      </div>
      <div class="indicador-valor">${indicador.valor}</div>
      <div class="indicador-nota">${indicador.nota}</div>
    </article>`).join('');
}

function filaProducto(producto) {
  const bajo = esStockBajo(producto);
  return `
    <div class="producto">
      <div class="producto-imagen" style="background-image:url('${escapar(producto.imagen)}')" role="img" aria-label="${escapar(producto.nombre)}"></div>
      <div class="producto-info">
        <span class="producto-nombre">${escapar(producto.nombre)}</span>
        <span class="producto-categoria">${escapar(producto.categoria)}</span>
      </div>
      <span class="producto-precio">${moneda(producto.precio)}</span>
      <span class="etiqueta-stock${bajo ? ' bajo' : ''}">${producto.stock} uds.</span>
    </div>`;
}

// Pinta la lista de productos de un panel, o un mensaje si está vacía.
function renderLista(idContenedor, productos, mensajeVacio) {
  $(idContenedor).innerHTML = productos.length
    ? productos.map(filaProducto).join('')
    : `<div class="tabla-vacia">${escapar(mensajeVacio)}</div>`;
}

export function renderCargando() {
  $('recientes').innerHTML = '<div class="tabla-vacia">Cargando productos...</div>';
  $('stockBajo').innerHTML = '<div class="tabla-vacia">Cargando productos...</div>';
}

export function renderError(mensaje) {
  const aviso = `<div class="tabla-vacia">${escapar(mensaje)}</div>`;
  $('recientes').innerHTML = aviso;
  $('stockBajo').innerHTML = aviso;
}

export function renderRecientes(productos) {
  renderLista('recientes', productos, 'Aún no has registrado productos.');
}

export function renderStockBajo(productos) {
  renderLista('stockBajo', productos, 'No hay productos con stock bajo.');
}
