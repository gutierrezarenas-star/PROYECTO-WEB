// Controlador del inicio: prepara los datos reales y se los entrega a la vista.
import { productosRecientes, productosConStockBajo, resumenInventario } from '../modelo/repositorio.js';
import { PRODUCTOS_RECIENTES } from '../modelo/datos.js';
import { moneda } from '../vista/comun/utilidades.js';
import { iniciarMenuMovil } from '../vista/componentes.js';
import { renderEncabezado, renderIndicadores, renderRecientes, renderStockBajo } from '../vista/inicio-ui.js';

iniciarMenuMovil();

const usuario = { nombre: 'Laura' };

function construirIndicadores() {
  const resumen = resumenInventario();
  return [
    { etiqueta: 'Total de productos',       valor: resumen.total,               nota: 'Registrados en el inventario', icono: 'fa-boxes-stacked' },
    { etiqueta: 'Productos con poco stock', valor: resumen.stockBajo,           nota: 'Requieren atención',           icono: 'fa-triangle-exclamation', alerta: resumen.stockBajo > 0 },
    { etiqueta: 'Valor del inventario',     valor: moneda(resumen.valor),       nota: 'Precio por stock',             icono: 'fa-sack-dollar' },
    { etiqueta: 'Categorías',               valor: resumen.categorias,          nota: 'En uso',                       icono: 'fa-tags' },
  ];
}

renderEncabezado(usuario);
renderIndicadores(construirIndicadores());
renderRecientes(productosRecientes(PRODUCTOS_RECIENTES));
renderStockBajo(productosConStockBajo());
