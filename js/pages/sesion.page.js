// Protege las páginas de la tienda y conecta el botón de cerrar sesión.
import { borrarToken, haySesion, obtenerToken } from "../sesion.js";
import { obtenerPerfil } from "../services/auth.service.js";

if (!haySesion()) {
  borrarToken();
  window.location.replace("login.html");
} else {
  // El body empieza oculto con la clase "protegida" para que no se vea
  // la tienda ni un instante antes de comprobar la sesión.
  document.body.classList.remove("protegida");

  document.getElementById("cerrarSesion")?.addEventListener("click", () => {
    borrarToken();
    window.location.replace("login.html");
  });

  actualizarPerfil();
}

async function actualizarPerfil() {
  try {
    const { usuario } = await obtenerPerfil(obtenerToken());

    const nombre = document.querySelector(".perfil-nombre");
    const rol = document.querySelector(".perfil-rol");

    if (nombre) nombre.textContent = usuario.nombre;
    if (rol) rol.textContent = usuario.rol === "admin" ? "Administrador" : "Usuario";
  } catch (error) {
    // Si el token ya no sirve, se cierra la sesión.
    if (error.estado === 401) {
      borrarToken();
      window.location.replace("login.html");
    }
    // Si la API está apagada, la página sigue funcionando con los datos locales.
  }
}
