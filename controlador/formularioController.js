// Controlador del formulario: agregar o editar un producto
// (el <body> trae data-modo="editar" cuando se edita).
import { $, primeraMayuscula } from '../vista/comun/utilidades.js';
import { CATEGORIAS } from '../modelo/datos.js';
import { codigoSugerido } from '../modelo/repositorio.js?v=20261130-2';
import { validarProducto } from '../modelo/validaciones.js?v=20261130-2';
import {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
} from '../js/services/productos.service.js?v=20261130-2';
import { borrarToken } from '../js/sesion.js';
import { iniciarMenuMovil, conectarImagen } from '../vista/componentes.js';
import { mostrarError, llenarCategorias, leerDatos, formatearPrecio, pintarProducto, mostrarErrorGeneral, ocultarErrorGeneral, mostrarExitoGeneral, ocultarExitoGeneral } from '../vista/formulario-ui.js?v=20261130-2';

iniciarMenuMovil();

const esEditar = document.body.dataset.modo === 'editar';
const form = $('formulario');
const f = form.elements;
const CAMPOS = ['codigo', 'nombre', 'categoria', 'precio', 'cantidad'];
const botonGuardar = form.querySelector('button[type="submit"]');
const textoBoton = botonGuardar.innerHTML;

// La API usa los nombres reales de la base de datos; el formulario usa
// "cantidad" para el stock. Este mapa traduce los errores de la API.
const CAMPOS_API = {
  codigo: 'codigo',
  nombre: 'nombre',
  categoria: 'categoria',
  precio: 'precio',
  stock: 'cantidad',
  imagen: 'imagen',
};

let producto = null;       // producto que se edita (sólo en modo editar)
let productos = [];        // lista de la API para categorías y código sugerido
let imagen = '';           // ruta o data URL de la imagen
let guardando = false;
let formularioListo = !esEditar;

// ---------- Imagen ----------
conectarImagen({
  botonId: 'btnImagen',
  entradaId: 'archivo',
  vistaPreviaId: 'vistaPrevia',
  onCambio: enlace => { imagen = enlace; },
  onError: mensaje => mostrarError('imagen', mensaje),
});

// Quita el error de un campo apenas la persona lo vuelve a editar
form.addEventListener('input', evento => {
  if (evento.target.name) mostrarError(evento.target.name, '');
  ocultarErrorGeneral();
  ocultarExitoGeneral();
});
form.addEventListener('change', evento => {
  if (evento.target.name) mostrarError(evento.target.name, '');
  ocultarExitoGeneral();
});

f.precio.addEventListener('blur', formatearPrecio);

// ---------- Botón de guardar ----------
function actualizarBoton() {
  botonGuardar.disabled = guardando || !formularioListo;
}

function ponerGuardando(valor) {
  guardando = valor;
  botonGuardar.innerHTML = valor ? 'Guardando...' : textoBoton;
  actualizarBoton();
}

// ---------- Errores de la API ----------
function mostrarErroresAPI(errores = {}) {
  let camposMarcados = 0;

  for (const [campoAPI, mensaje] of Object.entries(errores)) {
    if (!mensaje) continue;

    const campo = CAMPOS_API[campoAPI];

    if (campo) {
      mostrarError(campo, mensaje);
      camposMarcados++;
    } else {
      mostrarErrorGeneral(mensaje);
    }
  }

  return camposMarcados;
}

// ---------- Guardar ----------
async function guardar(campos) {
  ponerGuardando(true);

  try {
    if (esEditar) {
      const guardado = await actualizarProducto(producto.id, campos);

      if (!guardado) {
        mostrarErrorGeneral('No se pudo confirmar la actualización. Recarga la página e intenta de nuevo.');
        return;
      }

      producto = guardado;
      imagen = guardado.imagen || '';
      pintarProducto(guardado);
      ocultarErrorGeneral();
      mostrarExitoGeneral('Producto actualizado correctamente.');

      // Deja ver la confirmación y vuelve al inventario, que muestra el aviso
      // de éxito. Así no hay que pulsar "Cancelar" para cerrar el formulario.
      formularioListo = false;
      window.setTimeout(() => {
        window.location.replace('inventario.html?ok=actualizado&v=20261130-2');
      }, 800);
      return;
    }

    await crearProducto(campos);
    window.location.href = 'inventario.html?ok=creado&v=20261130-2';
  } catch (error) {
    if (error.estado === 401) {
      borrarToken();
      window.location.replace('login.html?v=20261130-2');
      return;
    }

    const camposMarcados = mostrarErroresAPI(error.errores);

    if (camposMarcados === 0) {
      mostrarErrorGeneral(error.message || 'No se pudo guardar el producto. Intenta de nuevo.');
    } else {
      const primero = CAMPOS.find(campo => form.querySelector(`[data-campo="${campo}"].con-error`));
      if (primero) f[primero].focus();
    }
  } finally {
    ponerGuardando(false);
  }
}

form.addEventListener('submit', async evento => {
  evento.preventDefault();

  if (guardando || (esEditar && !producto)) return;

  // Limpia los errores anteriores antes de volver a validar.
  CAMPOS.forEach(campo => mostrarError(campo, ''));
  mostrarError('imagen', '');
  ocultarErrorGeneral();
  ocultarExitoGeneral();

  const datos = leerDatos();
  const errores = validarProducto(datos, producto ? producto.id : null, productos);

  // Marca en rojo los campos vacíos o inválidos.
  CAMPOS.forEach(campo => mostrarError(campo, errores[campo]));
  const primero = CAMPOS.find(campo => errores[campo]);
  if (primero) {
    f[primero].focus();
    return;
  }

  datos.categoria = normalizarCategoria(datos.categoria);

  const campos = {
    codigo: datos.codigo,
    nombre: datos.nombre,
    categoria: datos.categoria,
    precio: datos.precio,
    stock: Number(datos.cantidadTexto),
    descripcion: datos.descripcion,
    imagen,
  };

  await guardar(campos);
});

// ---------- Inicio de la página ----------
// Sugerencias del datalist: las fijas + las que ya usan los productos.
function categoriasDisponibles(actual) {
  return [...new Set([...CATEGORIAS, ...productos.map(producto => producto.categoria), actual].filter(Boolean))];
}

// Reutiliza la categoría existente aunque cambien mayúsculas
// ("granos" -> "Granos") y deja la primera letra en mayúscula.
function normalizarCategoria(nombre) {
  const existente = categoriasDisponibles().find(categoria => categoria.toLowerCase() === nombre.toLowerCase());
  return existente || primeraMayuscula(nombre);
}

async function iniciar() {
  if (!esEditar) {
    try {
      productos = await listarProductos();
    } catch {
      productos = [];
    }

    llenarCategorias(categoriasDisponibles());
    f.codigo.placeholder = 'Ej. ' + codigoSugerido(productos);
    formularioListo = true;
    actualizarBoton();
    return;
  }

  const id = Number(new URLSearchParams(location.search).get('producto'));

  if (!Number.isInteger(id) || id <= 0) {
    mostrarErrorGeneral('No se indicó un producto válido. Vuelve al inventario.');
    return;
  }

  try {
    productos = await listarProductos();
  } catch {
    productos = [];
  }

  try {
    producto = await obtenerProducto(id);
  } catch (error) {
    if (error.estado === 401) {
      borrarToken();
      window.location.replace('login.html?v=20261130-2');
      return;
    }

    if (error.estado === 404) {
      mostrarErrorGeneral('El producto ya no existe. Puede que se haya eliminado.');
      return;
    }

    mostrarErrorGeneral(error.message || 'No se pudo cargar el producto.');
    return;
  }

  llenarCategorias(categoriasDisponibles(producto.categoria), producto.categoria);
  imagen = producto.imagen || '';
  pintarProducto(producto);
  formularioListo = true;
  actualizarBoton();
}

actualizarBoton();
iniciar();
