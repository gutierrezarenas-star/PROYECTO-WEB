// Protege las páginas de la tienda y conecta el botón de cerrar sesión.
import { borrarToken, haySesion, obtenerToken } from "../sesion.js";
import { obtenerPerfil } from "../services/auth.service.js?v=20261130-2";

// Versiones anteriores guardaban productos en localStorage; ahora los
// productos vienen de la API y en el navegador sólo queda el token.
localStorage.removeItem("storemanager.productos");

// El perfil se consulta una sola vez y las demás páginas pueden esperar
// esta promesa para conocer el rol real del usuario.
let usuarioActual = null;
let resolverPerfil;
export const perfilListo = new Promise((resolver) => {
  resolverPerfil = resolver;
});

if (!haySesion()) {
  borrarToken();
  resolverPerfil(null);
  window.location.replace("login.html?v=20261130-2");
} else {
  // El body empieza oculto con la clase "protegida" para que no se vea
  // la tienda ni un instante antes de comprobar la sesión.
  document.body.classList.remove("protegida");

  document.getElementById("cerrarSesion")?.addEventListener("click", () => {
    borrarToken();
    window.location.replace("login.html?v=20261130-2");
  });

  actualizarPerfil();
}

async function actualizarPerfil() {
  try {
    const { usuario } = await obtenerPerfil(obtenerToken());
    usuarioActual = usuario;
    document.body.dataset.rol = usuario.rol;

    const nombre = document.querySelector(".perfil-nombre");
    const rol = document.querySelector(".perfil-rol");

    if (nombre) nombre.textContent = usuario.nombre;
    if (rol) rol.textContent = usuario.rol === "admin" ? "Administrador" : "Usuario";
  } catch (error) {
    // Si el token ya no sirve, se cierra la sesión.
    if (error.estado === 401) {
      borrarToken();
      window.location.replace("login.html?v=20261130-2");
    }
    // Si la API está apagada, la página muestra el error al cargar los datos.
  } finally {
    resolverPerfil(usuarioActual);
  }
}

export function obtenerUsuarioActual() {
  return usuarioActual;
}
