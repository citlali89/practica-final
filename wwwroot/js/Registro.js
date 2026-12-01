
const formRegistro = document.getElementById("formRegistro");
const correo = document.getElementById("correo");
const password = document.getElementById("password");
const confirmarPassword = document.getElementById("confirmarPassword");
const btnRegistro = document.getElementById("btnRegistro");
const mensajeRegistro = document.getElementById("mensajeRegistro");

const confirmacionRegistro = document.getElementById("confirmacionRegistro");
const btnIrLogin = document.getElementById("btnIrLogin");

// Mostrar mensajes
function mostrarMensaje(mensaje, tipo = "danger") {
    mensajeRegistro.textContent = mensaje;

    mensajeRegistro.classList.remove(
        "d-none",
        "alert-danger",
        "alert-success"
    );

    mensajeRegistro.classList.add(`alert-${tipo}`);
}

// Ocultar mensajes
function ocultarMensaje() {
    mensajeRegistro.textContent = "";
    mensajeRegistro.classList.add("d-none");
}

// Mostrar animación de registro exitoso
function mostrarConfirmacion() {
    confirmacionRegistro.classList.add("active");

    // Evitar que el formulario siga siendo utilizado
    formRegistro.querySelectorAll("input, button").forEach(elemento => {
        elemento.disabled = true;
    });
}

// Enviar registro
formRegistro.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    ocultarMensaje();

    const correoIngresado = correo.value.trim();
    const passwordIngresada = password.value;
    const confirmarPasswordIngresada = confirmarPassword.value;

    // Validar correo
    if (!correoIngresado) {
        mostrarMensaje("Ingresa tu correo electrónico institucional.");
        correo.focus();
        return;
    }

    // Validar contraseñas
    if (passwordIngresada !== confirmarPasswordIngresada) {
        mostrarMensaje("Las contraseñas no coinciden.");
        confirmarPassword.focus();
        return;
    }

    if (passwordIngresada.length < 8) {
        mostrarMensaje("La contraseña debe tener al menos 8 caracteres.");
        password.focus();
        return;
    }

    if (passwordIngresada.length > 128) {
        mostrarMensaje("La contraseña no puede superar 128 caracteres.");
        password.focus();
        return;
    }

    // Bloquear botón durante el registro
    btnRegistro.disabled = true;
    btnRegistro.textContent = "Creando cuenta...";

    try {
        const respuesta = await fetch("/api/Auth/registro-docente", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                correo: correoIngresado,
                password: passwordIngresada
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.isSuccess) {
            throw new Error(
                resultado.respuesta ||
                "No fue posible crear la cuenta."
            );
        }

        // Limpiar los campos únicamente cuando el servidor confirma
        formRegistro.reset();

        // Mostrar animación de éxito
        mostrarConfirmacion();

    } catch (error) {
        mostrarMensaje(
            error.message ||
            "Ocurrió un error al conectar con el servidor."
        );

        btnRegistro.disabled = false;
        btnRegistro.textContent = "Crear cuenta";
    }
});

// Ir al inicio de sesión después de crear la cuenta
btnIrLogin.addEventListener("click", () => {
    window.location.replace("login.html");
});
