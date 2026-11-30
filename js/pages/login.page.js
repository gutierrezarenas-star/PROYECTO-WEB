// Página de login: maneja el DOM, los eventos y los errores por campo.
import { iniciarSesion } from "../services/auth.service.js?v=20261130-2";
import { guardarToken } from "../sesion.js";

const form = document.getElementById("formLogin");
const correo = form.elements.correo;
const clave = form.elements.clave;
const recordar = document.getElementById("recordar");
const boton = form.querySelector('button[type="submit"]');
const textoBoton = boton.innerHTML;

// La API responde con los nombres email/password; el formulario usa
// correo/clave. Este mapa conecta cada error con su campo visual.
const CAMPOS_API = {
  email: "correo",
  password: "clave",
  correo: "correo",
  clave: "clave",
};

function cajaDe(campo) {
  return form.querySelector(`[data-campo="${campo}"]`);
}

function textoErrorDe(campo) {
  return cajaDe(campo)?.querySelector(".campo-error span:last-child");
}

function mostrarError(campo, mensaje) {
  const caja = cajaDe(campo);
  const texto = textoErrorDe(campo);
  const entrada = form.elements[campo];

  if (!caja || !texto) return;

  texto.textContent = mensaje;
  caja.querySelector(".campo-error").hidden = false;
  caja.classList.add("con-error");
  entrada?.setAttribute("aria-invalid", "true");
}

function ocultarError(campo) {
  const caja = cajaDe(campo);
  const texto = textoErrorDe(campo);
  const entrada = form.elements[campo];

  if (!caja || !texto) return;

  texto.textContent = "";
  caja.querySelector(".campo-error").hidden = true;
  caja.classList.remove("con-error");
  entrada?.removeAttribute("aria-invalid");
}

function limpiarErrores() {
  ocultarError("correo");
  ocultarError("clave");
  ocultarErrorGeneral();
  ocultarMensajeExito();
}

function mostrarErrorGeneral(mensaje) {
  const caja = document.getElementById("errorLogin");
  caja.textContent = mensaje;
  caja.hidden = false;
}

function ocultarErrorGeneral() {
  document.getElementById("errorLogin").hidden = true;
}

function mostrarMensajeExito(mensaje) {
  const caja = document.getElementById("mensajeLogin");
  caja.textContent = mensaje;
  caja.hidden = false;
}

function ocultarMensajeExito() {
  document.getElementById("mensajeLogin").hidden = true;
}

// Pinta el objeto { campo: mensaje } que manda la API.
function mostrarErroresDeLaApi(errores = {}) {
  let camposMarcados = 0;

  for (const [campoApi, mensaje] of Object.entries(errores)) {
    if (!mensaje) continue;

    const campo = CAMPOS_API[campoApi];

    if (campo) {
      mostrarError(campo, mensaje);
      camposMarcados++;
    } else {
      mostrarErrorGeneral(mensaje);
    }
  }

  return camposMarcados;
}

function validarFormulario() {
  const errores = {};
  const email = correo.value.trim();

  if (!email) {
    errores.email = "El correo electrónico es obligatorio.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.email = "Escribe un correo electrónico válido.";
  }

  if (!clave.value) {
    errores.password = "La contraseña es obligatoria.";
  }

  return errores;
}

function enfocarPrimerError() {
  form.querySelector(".login-campo.con-error input")?.focus();
}

function ponerCargando(cargando) {
  boton.disabled = cargando;
  boton.innerHTML = cargando
    ? "Ingresando..."
    : textoBoton;
}

// Mostrar / ocultar contraseña.
document.getElementById("verClave").addEventListener("click", (evento) => {
  const botonOjo = evento.currentTarget;
  const visible = clave.type === "password";

  clave.type = visible ? "text" : "password";
  botonOjo.setAttribute("aria-pressed", String(visible));
  botonOjo.setAttribute(
    "aria-label",
    visible ? "Ocultar contraseña" : "Mostrar contraseña"
  );
  botonOjo.querySelector(".ojo-abierto").hidden = visible;
  botonOjo.querySelector(".ojo-cerrado").hidden = !visible;
});

// Al escribir de nuevo, se quita el error de ese campo.
form.addEventListener("input", (evento) => {
  if (evento.target.name === "correo") ocultarError("correo");
  if (evento.target.name === "clave") ocultarError("clave");
  ocultarErrorGeneral();
  ocultarMensajeExito();
});

// Si venimos de crear una cuenta, dejamos el correo escrito y un aviso.
const parametros = new URLSearchParams(window.location.search);
if (parametros.get("registro") === "ok") {
  const email = parametros.get("email");
  if (email) correo.value = email;
  mostrarMensajeExito("Tu cuenta se creó correctamente. Ahora inicia sesión.");
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores();

  const errores = validarFormulario();

  if (Object.keys(errores).length > 0) {
    mostrarErroresDeLaApi(errores);
    enfocarPrimerError();
    return;
  }

  ponerCargando(true);

  try {
    const respuesta = await iniciarSesion({
      email: correo.value.trim().toLowerCase(),
      password: clave.value,
    });

    guardarToken(respuesta.token, recordar.checked);
    window.location.href = "index.html?v=20261130-2";
  } catch (error) {
    const camposMarcados = mostrarErroresDeLaApi(error.errores);

    if (camposMarcados === 0) {
      mostrarErrorGeneral(
        error.message || "No se pudo iniciar sesión. Intenta de nuevo."
      );
    } else {
      enfocarPrimerError();
    }
  } finally {
    ponerCargando(false);
  }
});
