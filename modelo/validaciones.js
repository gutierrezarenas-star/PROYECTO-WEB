// Reglas de negocio para validar los datos de un producto.
import { existeCodigo } from './repositorio.js?v=20261130-2';

// datos: { codigo, nombre, categoria, precio, cantidadTexto, cantidadInvalida }
// productos: lista actual de la API, para avisar de códigos repetidos antes
// de enviar la petición. La API vuelve a comprobarlo de todas formas.
// Devuelve { campo: mensaje } con los errores encontrados.
export function validarProducto(datos, idActual = null, productos = []) {
  const errores = {};

  if (!datos.codigo) errores.codigo = 'El código es obligatorio.';
  else if (datos.codigo.length > 50) errores.codigo = 'El código no puede superar los 50 caracteres.';
  else if (existeCodigo(productos, datos.codigo, idActual))
    errores.codigo = 'Ya existe un producto con ese código.';

  if (!datos.nombre) errores.nombre = 'El nombre es obligatorio.';
  else if (datos.nombre.length > 150) errores.nombre = 'El nombre no puede superar los 150 caracteres.';

  if (!datos.categoria) errores.categoria = 'Escribe o selecciona una categoría.';
  else if (datos.categoria.length > 80) errores.categoria = 'La categoría no puede superar los 80 caracteres.';

  if (!(datos.precio > 0)) errores.precio = 'El precio debe ser mayor que 0.';

  if (datos.cantidadTexto === '')
    errores.cantidad = datos.cantidadInvalida ? 'La cantidad debe ser un número entero.' : 'La cantidad es obligatoria.';
  else if (Number(datos.cantidadTexto) < 0) errores.cantidad = 'La cantidad no puede ser negativa.';
  else if (!Number.isInteger(Number(datos.cantidadTexto))) errores.cantidad = 'La cantidad debe ser un número entero.';

  return errores;
}
