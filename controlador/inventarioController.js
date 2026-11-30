// Controlador del inventario: escucha los eventos de la página y
// coordina el servicio de productos (API) con la vista.
import { $ } from '../vista/comun/utilidades.js';
import { listarProductos, eliminarProducto } from '../js/services/productos.service.js?v=20261130-2';
import { borrarToken } from '../js/sesion.js';
import { iniciarMenuMovil, iniciarConfirmar, mostrarConfirmar } from '../vista/componentes.js';
import { perfilListo } from '../js/pages/sesion.page.js?v=20261130-2';
import * as vista from '../vista/inventario-ui.js?v=20261130-2';

iniciarMenuMovil();
iniciarConfirmar();

const POR_PAGINA = 6;
let productos = [];
let pagina = 1;
let puedeEliminar = false;
let cargando = true;
let errorCarga = '';
const filtro = { texto: '', categoria: '' };

// ---------- Datos de la página ----------
function filtrados() {
  const texto = filtro.texto.trim().toLowerCase();
  return productos.filter(producto =>
    (!filtro.categoria || producto.categoria === filtro.categoria) &&
    (!texto || producto.nombre.toLowerCase().includes(texto) || producto.codigo.toLowerCase().includes(texto))
  );
}

function categoriasDisponibles() {
  return [...new Set(productos.map(producto => producto.categoria))]
    .sort((a, b) => a.localeCompare(b, 'es'));
}

// ---------- Avisos ----------
function mostrarAviso(mensaje, tipo = 'error') {
  const aviso = $('aviso');
  if (!aviso) return;
  aviso.textContent = mensaje;
  aviso.classList.toggle('exito', Boolean(mensaje) && tipo === 'exito');
  aviso.hidden = !mensaje;
}

// ---------- Pintado ----------
function renderCategorias() {
  const categorias = categoriasDisponibles();
  if (!categorias.includes(filtro.categoria)) filtro.categoria = '';
  vista.renderCategorias(categorias, filtro.categoria);
}

function render() {
  if (cargando) {
    vista.renderTabla([], 'Cargando productos...', false);
    vista.renderResumen(0, 0, null);
    vista.renderPaginacion(0, 0);
    return;
  }

  if (errorCarga) {
    vista.renderTabla([], errorCarga, false);
    vista.renderResumen(0, 0, 0);
    vista.renderPaginacion(0, 0);
    return;
  }

  const lista = filtrados();
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  if (pagina > totalPaginas) pagina = totalPaginas;

  const inicio = (pagina - 1) * POR_PAGINA;
  const deLaPagina = lista.slice(inicio, inicio + POR_PAGINA);

  vista.renderTabla(deLaPagina, productos.length
    ? 'No se encontraron productos.'
    : 'Aún no hay productos. Usa "Agregar producto" para registrar el primero.', puedeEliminar);
  vista.renderResumen(inicio, deLaPagina.length, total);
  vista.renderPaginacion(pagina, totalPaginas);
}

async function cargar() {
  cargando = true;
  errorCarga = '';
  render();

  try {
    productos = await listarProductos();
  } catch (error) {
    if (error.estado === 401) {
      borrarToken();
      window.location.replace('login.html?v=20261130-2');
      return;
    }
    errorCarga = error.message || 'No se pudieron cargar los productos.';
  } finally {
    cargando = false;
    renderCategorias();
    render();
  }
}

// ---------- Eventos ----------
$('buscador').addEventListener('input', evento => { filtro.texto = evento.target.value; pagina = 1; render(); });
$('categoria').addEventListener('change', evento => { filtro.categoria = evento.target.value; pagina = 1; render(); });

$('paginas').addEventListener('click', evento => {
  const boton = evento.target.closest('[data-pagina]');
  if (!boton || boton.disabled) return;
  pagina = Number(boton.dataset.pagina);
  render();
});

// Eliminar con confirmación. La API comprueba de nuevo que sea admin.
$('filas').addEventListener('click', evento => {
  const boton = evento.target.closest('.eliminar');
  if (!boton || !puedeEliminar) return;
  const id = Number(boton.dataset.id);

  mostrarConfirmar(async () => {
    try {
      await eliminarProducto(id);
      mostrarAviso('');
      await cargar();
      if (!errorCarga) {
        mostrarAviso('Producto eliminado correctamente.', 'exito');
      }
    } catch (error) {
      if (error.estado === 401) {
        borrarToken();
        window.location.replace('login.html?v=20261130-2');
        return;
      }

      if (error.estado === 403) puedeEliminar = false;

      mostrarAviso(error.message || 'No se pudo eliminar el producto.');
      render();

      if (error.estado === 404) await cargar();
    }
  });
});

// Aviso de éxito cuando el formulario vuelve después de crear un producto.
const parametros = new URLSearchParams(window.location.search);
const resultado = parametros.get('ok');
if (resultado) {
  parametros.delete('ok');
  const resto = parametros.toString();
  history.replaceState(null, '', window.location.pathname + (resto ? `?${resto}` : ''));
}

renderCategorias();
render();
cargar().then(() => {
  if (errorCarga) return;
  if (resultado === 'creado') mostrarAviso('Producto creado correctamente.', 'exito');
  if (resultado === 'actualizado') mostrarAviso('Producto actualizado correctamente.', 'exito');
});

// El botón de borrar solo se pinta cuando el perfil confirma rol admin.
perfilListo.then(usuario => {
  puedeEliminar = usuario?.rol === 'admin';
  render();
});
