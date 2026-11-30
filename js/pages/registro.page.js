// Página de registro: valida el formulario, crea el usuario y lo deja
// con la sesión iniciada para entrar directo a la tienda.
import { iniciarSesion, registrarUsuario } from "../services/auth.service.js?v=20261130-2";
import { guardarToken } from "../sesion.js";

const form = document.getElementById("formRegistro");
const nombre = form.elements.nombre;
const correo = form.elements.correo;
const clave = form.elements.clave;
const confirmar = form.elements.confirmar;
const boton = form.querySelector('button[type="submit"]');
const textoBoton = boton.innerHTML;

const CAMPOS_API = {
  nombre: "nombre",
  email: "correo",
  password: "clave",
  confirmar: "confirmar",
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
  ["nombre", "correo", "clave", "confirmar"].forEach(ocultarError);
  ocultarErrorGeneral();
}

function mostrarErrorGeneral(mensaje) {
  const caja = document.getElementById("errorRegistro");
  caja.textContent = mensaje;
  caja.hidden = false;
}

function ocultarErrorGeneral() {
  document.getElementById("errorRegistro").hidden = true;
}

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
  const nombreTexto = nombre.value.trim();
  const email = correo.value.trim();

  if (!nombreTexto) {
    errores.nombre = "El nombre es obligatorio.";
  } else if (nombreTexto.length > 100) {
    errores.nombre = "El nombre no puede superar los 100 caracteres.";
  }

  if (!email) {
    errores.email = "El correo electrónico es obligatorio.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.email = "Escribe un correo electrónico válido.";
  }

  if (!clave.value) {
    errores.password = "La contraseña es obligatoria.";
  } else if (clave.value.length < 6) {
    errores.password = "La contraseña debe tener al menos 6 caracteres.";
  } else if (clave.value.length > 72) {
    errores.password = "La contraseña no puede superar los 72 caracteres.";
  }

  if (!confirmar.value) {
    errores.confirmar = "Confirma tu contraseña.";
  } else if (confirmar.value !== clave.value) {
    errores.confirmar = "Las contraseñas no coinciden.";
  }

  return errores;
}

function enfocarPrimerError() {
  form.querySelector(".login-campo.con-error input")?.focus();
}

function ponerCargando(cargando) {
  boton.disabled = cargando;
  boton.innerHTML = cargando ? "Creando cuenta..." : textoBoton;
}

function conectarOjo(idBoton, entrada) {
  document.getElementById(idBoton).addEventListener("click", (evento) => {
    const botonOjo = evento.currentTarget;
    const visible = entrada.type === "password";

    entrada.type = visible ? "text" : "password";
    botonOjo.setAttribute("aria-pressed", String(visible));
    botonOjo.setAttribute(
      "aria-label",
      visible ? "Ocultar contraseña" : "Mostrar contraseña"
    );
    botonOjo.querySelector(".ojo-abierto").hidden = visible;
    botonOjo.querySelector(".ojo-cerrado").hidden = !visible;
  });
}

conectarOjo("verClave", clave);
conectarOjo("verConfirmar", confirmar);

form.addEventListener("input", (evento) => {
  if (evento.target.name) ocultarError(evento.target.name);
  ocultarErrorGeneral();
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores();

  const errores = validarFormulario();

  if (Object.keys(errores).length > 0) {
    mostrarErroresDeLaApi(errores);
    enfocarPrimerError();
    return;
  }

  const datos = {
    nombre: nombre.value.trim(),
    email: correo.value.trim().toLowerCase(),
    password: clave.value,
  };

  ponerCargando(true);

  try {
    await registrarUsuario(datos);

    // Después de registrarse, se inicia sesión automáticamente.
    try {
      const sesion = await iniciarSesion({
        email: datos.email,
        password: datos.password,
      });

      guardarToken(sesion.token, true);
      window.location.href = "index.html?v=20261130-2";
    } catch {
      // La cuenta sí se creó; si el login automático falla, se manda al login.
      const email = encodeURIComponent(datos.email);
      window.location.href = `login.html?registro=ok&email=${email}&v=20261130-2`;
    }
  } catch (error) {
    const camposMarcados = mostrarErroresDeLaApi(error.errores);

    if (camposMarcados === 0) {
      mostrarErrorGeneral(
        error.message || "No se pudo crear la cuenta. Intenta de nuevo."
      );
    } else {
      enfocarPrimerError();
    }
  } finally {
    ponerCargando(false);
  }
});
