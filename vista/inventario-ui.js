// Vista del inventario: pinta categorías, tabla, resumen y paginación.
import { $, escapar, moneda } from './comun/utilidades.js';
import { esStockBajo } from '../modelo/repositorio.js?v=20261130-2';

// ---------- Tabla ----------
function filaHTML(producto, puedeEliminar) {
  const bajo = esStockBajo(producto);
  const botonEliminar = puedeEliminar
    ? `<button class="accion eliminar" type="button" data-id="${producto.id}" aria-label="Eliminar ${escapar(producto.nombre)}"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>`
    : '';

  return `
    <div class="fila fila-dato">
      <div class="miniatura" style="background-image:url('${escapar(producto.imagen)}')" role="img" aria-label="${escapar(producto.nombre)}"></div>
      <div class="celda-producto">
        <span class="celda-nombre">${escapar(producto.nombre)}</span>
        <span class="celda-codigo">${escapar(producto.codigo)}</span>
      </div>
      <span class="celda-suave">${escapar(producto.categoria)}</span>
      <span>${moneda(producto.precio)}</span>
      <span>${producto.stock}</span>
      <span><span class="etiqueta-estado${bajo ? ' bajo' : ''}">${bajo ? 'Stock bajo' : 'Disponible'}</span></span>
      <div class="acciones">
        <a class="accion editar" href="editar-producto.html?producto=${producto.id}&v=20261130-2" aria-label="Editar ${escapar(producto.nombre)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></a>
        ${botonEliminar}
      </div>
    </div>`;
}

export function renderTabla(productos, mensajeVacio, puedeEliminar = false) {
  $('filas').innerHTML = productos.length
    ? productos.map(producto => filaHTML(producto, puedeEliminar)).join('')
    : `<div class="tabla-vacia">${escapar(mensajeVacio)}</div>`;
}

// ---------- Filtro de categorías ----------
export function renderCategorias(categorias, seleccionada) {
  $('categoria').innerHTML = '<option value="">Todas las categorías</option>' +
    categorias.map(categoria => `<option value="${escapar(categoria)}">${escapar(categoria)}</option>`).join('');
  $('categoria').value = seleccionada;
}

// ---------- Resumen y paginación ----------
export function renderResumen(inicio, cantidad, total) {
  if (total === null) {
    $('resumen').textContent = 'Cargando...';
    return;
  }

  $('resumen').textContent = total
    ? `Mostrando ${inicio + 1}–${inicio + cantidad} de ${total} productos`
    : 'Sin resultados';
}

export function renderPaginacion(pagina, totalPaginas) {
  if (totalPaginas <= 0) {
    $('paginas').innerHTML = '';
    return;
  }

  let marcado = `<button class="btn-pag" type="button" data-pagina="${pagina - 1}" ${pagina === 1 ? 'disabled' : ''}>Anterior</button>`;
  for (let indicador = 1; indicador <= totalPaginas; indicador++) {
    marcado += `<button class="btn-pag${indicador === pagina ? ' activo' : ''}" type="button" data-pagina="${indicador}">${indicador}</button>`;
  }
  marcado += `<button class="btn-pag" type="button" data-pagina="${pagina + 1}" ${pagina === totalPaginas ? 'disabled' : ''}>Siguiente</button>`;
  $('paginas').innerHTML = marcado;
}
