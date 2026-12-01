
const API_DOCENTE_URL = "/api/Docente";
const API_USUARIO_URL = "/api/Usuario";

const formulario = document.getElementById("formUsuario");
const rol = document.getElementById("rol");
const contenedorDocente = document.getElementById("contenedorDocente");
const contenedorNombre = document.getElementById("contenedorNombre");

const selectorDocente = document.getElementById("idDocente");
const nombre = document.getElementById("nombreCompleto");
const correo = document.getElementById("correo");
const password = document.getElementById("password");
const confirmarPassword = document.getElementById("confirmarPassword");

const mensaje = document.getElementById("mensajeUsuario");
const btnGuardar = document.getElementById("btnGuardar");
const tablaUsuarios = document.getElementById("tablaUsuarios");
const btnActualizar = document.getElementById("btnActualizarUsuarios");

let docentes = [];

// Inicializar módulo
document.addEventListener("DOMContentLoaded", async () => {
    await cargarDocentes();
    await cargarUsuarios();
});

// Mostrar mensajes de la API
function mostrarMensaje(texto, error = false, numeroError = null) {
    mensaje.textContent = numeroError !== null
        ? `Número de error: ${numeroError} | ${texto}`
        : texto;

    mensaje.style.color = error ? "red" : "green";
}

// Cargar padrón docente
async function cargarDocentes() {
    try {
        const respuesta = await fetch(`${API_DOCENTE_URL}/Lista`);

        if (!respuesta.ok) {
            throw new Error("No se pudo consultar el padrón docente.");
        }

        docentes = await respuesta.json();

        selectorDocente.innerHTML =
            '<option value="">Selecciona un docente</option>';

        docentes.forEach(docente => {
            const opcion = document.createElement("option");
            opcion.value = docente.idDocente;
            opcion.textContent =
                `${docente.nombreCompleto} (${docente.correo})`;

            selectorDocente.appendChild(opcion);
        });

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

// Mostrar campos según el rol
function actualizarFormularioPorRol() {
    const esDocente = rol.value === "Docente";

    contenedorDocente.hidden = !esDocente;
    contenedorNombre.hidden = esDocente;

    selectorDocente.required = esDocente;
    nombre.required = !esDocente;

    correo.readOnly = esDocente;

    if (!esDocente) {
        selectorDocente.value = "";
        correo.value = "";
    }
}

rol.addEventListener("change", actualizarFormularioPorRol);

// Seleccionar docente y completar correo
selectorDocente.addEventListener("change", () => {
    const docente = docentes.find(
        d => String(d.idDocente) === selectorDocente.value
    );

    if (!docente) {
        correo.value = "";
        return;
    }

    nombre.value = docente.nombreCompleto;
    correo.value = docente.correo;
});

// Consultar cuentas registradas
async function cargarUsuarios() {
    try {
        tablaUsuarios.innerHTML = `
            <tr><td colspan="5">Cargando cuentas...</td></tr>
        `;

        const respuesta = await fetch(`${API_USUARIO_URL}/Lista`);

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.respuesta || "No se pudieron consultar las cuentas."
            );
        }

        tablaUsuarios.innerHTML = "";

        if (!Array.isArray(resultado) || resultado.length === 0) {
            tablaUsuarios.innerHTML = `
                <tr><td colspan="5">No hay cuentas registradas.</td></tr>
            `;
            return;
        }

        resultado.forEach(usuario => {
            const fila = document.createElement("tr");

            const valores = [
                usuario.idUsuario,
                usuario.nombreCompleto,
                usuario.correo,
                usuario.rol,
                usuario.activo ? "Activo" : "Inactivo"
            ];

            valores.forEach((valor, indice) => {
                const celda = document.createElement("td");
                celda.textContent = valor ?? "-";

                if (indice === 4) {
                    celda.style.fontWeight = "600";
                    celda.style.color = usuario.activo ? "green" : "red";
                }

                fila.appendChild(celda);
            });

            tablaUsuarios.appendChild(fila);
        });

    } catch (error) {
        tablaUsuarios.innerHTML = `
            <tr><td colspan="5">Error al cargar las cuentas.</td></tr>
        `;

        mostrarMensaje(error.message, true);
    }
}

// Registrar cuenta
formulario.addEventListener("submit", async evento => {
    evento.preventDefault();

    const esDocente = rol.value === "Docente";

    if (!rol.value || !correo.value.trim() ||
        !password.value || !confirmarPassword.value) {
        mostrarMensaje("Completa todos los campos obligatorios.", true);
        return;
    }

    if (password.value.length < 8 || password.value.length > 128) {
        mostrarMensaje("La contraseña debe tener entre 8 y 128 caracteres.", true);
        return;
    }

    if (password.value !== confirmarPassword.value) {
        mostrarMensaje("Las contraseñas no coinciden.", true);
        confirmarPassword.focus();
        return;
    }

    if (esDocente && !selectorDocente.value) {
        mostrarMensaje("Selecciona un docente del padrón.", true);
        return;
    }

    if (!esDocente && !nombre.value.trim()) {
        mostrarMensaje("Ingresa el nombre completo.", true);
        nombre.focus();
        return;
    }

    const datos = {
        nombreCompleto: nombre.value.trim(),
        correo: correo.value.trim(),
        password: password.value,
        rol: rol.value,
        idDocente: esDocente ? Number(selectorDocente.value) : null
    };

    btnGuardar.disabled = true;
    btnGuardar.textContent = "Creando cuenta...";

    try {
        const respuesta = await fetch(API_USUARIO_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.isSuccess) {
            mostrarMensaje(
                resultado.respuesta || "No se pudo crear la cuenta.",
                true,
                resultado.numeroError ?? respuesta.status
            );
            return;
        }

        mostrarMensaje(
            resultado.respuesta || "Cuenta creada correctamente.",
            false,
            resultado.numeroError ?? 0
        );

        formulario.reset();
        actualizarFormularioPorRol();

        // Actualizar la tabla sin recargar la página
        await cargarUsuarios();

    } catch (error) {
        mostrarMensaje(
            "No se pudo conectar con la API: " + error.message,
            true
        );
    } finally {
        btnGuardar.disabled = false;
        btnGuardar.textContent = "Crear cuenta";
    }
});

// Limpiar formulario manualmente
formulario.addEventListener("reset", () => {
    setTimeout(actualizarFormularioPorRol, 0);
});

// Actualizar tabla manualmente
btnActualizar.addEventListener("click", cargarUsuarios);
