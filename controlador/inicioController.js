// Controlador del inicio: pide los productos a la API y se los entrega a la vista.
import { productosRecientes, productosConStockBajo, resumenInventario } from '../modelo/repositorio.js?v=20261130-2';
import { PRODUCTOS_RECIENTES } from '../modelo/datos.js';
import { moneda } from '../vista/comun/utilidades.js';
import { iniciarMenuMovil } from '../vista/componentes.js';
import { perfilListo } from '../js/pages/sesion.page.js?v=20261130-2';
import { listarProductos } from '../js/services/productos.service.js?v=20261130-2';
import {
  renderEncabezado,
  renderIndicadores,
  renderRecientes,
  renderStockBajo,
  renderCargando,
  renderError,
} from '../vista/inicio-ui.js?v=20261130-2';

iniciarMenuMovil();

function construirIndicadores(resumen) {
  return [
    { etiqueta: 'Total de productos',       valor: resumen.total,               nota: 'Registrados en el inventario', icono: 'fa-boxes-stacked' },
    { etiqueta: 'Productos con poco stock', valor: resumen.stockBajo,           nota: 'Requieren atención',           icono: 'fa-triangle-exclamation', alerta: resumen.stockBajo > 0 },
    { etiqueta: 'Valor del inventario',     valor: moneda(resumen.valor),       nota: 'Precio por stock',             icono: 'fa-sack-dollar' },
    { etiqueta: 'Categorías',               valor: resumen.categorias,          nota: 'En uso',                       icono: 'fa-tags' },
  ];
}

async function iniciar() {
  renderCargando();

  const [usuario, productos] = await Promise.all([
    perfilListo,
    listarProductos().catch(error => ({ error })),
  ]);

  renderEncabezado(usuario);

  if (!Array.isArray(productos)) {
    renderError(productos?.error?.message || 'No se pudieron cargar los productos.');
    return;
  }

  const resumen = resumenInventario(productos);
  renderIndicadores(construirIndicadores(resumen));
  renderRecientes(productosRecientes(productos, PRODUCTOS_RECIENTES));
  renderStockBajo(productosConStockBajo(productos));
}

iniciar();
