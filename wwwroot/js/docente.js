const API_DOCENTE_URL = "/api/Docente";

const formulario = document.getElementById("formDocente");
const tabla = document.getElementById("tablaDocentes");
const mensaje = document.getElementById("mensaje");

const buscarDocente = document.getElementById("buscarDocente");
const btnLimpiarBusqueda = document.getElementById("btnLimpiarBusqueda");
const resultadoBusqueda = document.getElementById("resultadoBusqueda");

let temporizadorBusqueda = null;

// =============================================
// MODAL PERSONALIZADO
// =============================================
function prepararModal() {
    let contenedor = document.getElementById("gh-modal-container");

    if (contenedor) return contenedor;

    contenedor = document.createElement("div");
    contenedor.id = "gh-modal-container";

    contenedor.innerHTML = `
        <div class="gh-modal-overlay">
            <section class="gh-modal" role="dialog" aria-modal="true"
                aria-labelledby="gh-modal-title"
                aria-describedby="gh-modal-message">

                <div id="gh-modal-icon"
                    class="gh-modal-icon gh-modal-icon--info">i</div>

                <h2 id="gh-modal-title" class="gh-modal-title"></h2>

                <p id="gh-modal-message" class="gh-modal-message"></p>

                <div id="gh-modal-actions" class="gh-modal-actions"></div>
            </section>
        </div>
    `;

    document.body.appendChild(contenedor);
    return contenedor;
}

function mostrarModal({ titulo, texto, tipo = "info", botones = [] }) {
    const contenedor = prepararModal();

    const icono = contenedor.querySelector("#gh-modal-icon");
    const tituloElemento = contenedor.querySelector("#gh-modal-title");
    const mensajeElemento = contenedor.querySelector("#gh-modal-message");
    const acciones = contenedor.querySelector("#gh-modal-actions");

    const configuracion = {
        success: {
            icono: "✓",
            clase: "gh-modal-icon--success"
        },
        error: {
            icono: "×",
            clase: "gh-modal-icon--error"
        },
        warning: {
            icono: "!",
            clase: "gh-modal-icon--warning"
        },
        info: {
            icono: "i",
            clase: "gh-modal-icon--info"
        }
    };

    const estilo = configuracion[tipo] || configuracion.info;

    icono.textContent = estilo.icono;
    icono.className = `gh-modal-icon ${estilo.clase}`;

    tituloElemento.textContent = titulo;
    mensajeElemento.textContent = texto;

    acciones.innerHTML = "";

    botones.forEach(boton => {
        const elemento = document.createElement("button");

        elemento.type = "button";
        elemento.className = `gh-modal-button ${boton.clase}`;
        elemento.textContent = boton.texto;

        elemento.addEventListener("click", () => {
            cerrarModal();

            if (boton.accion) {
                boton.accion();
            }
        });

        acciones.appendChild(elemento);
    });

    contenedor.classList.add("gh-modal-visible");
}

function cerrarModal() {
    const contenedor = document.getElementById("gh-modal-container");

    if (contenedor) {
        contenedor.classList.remove("gh-modal-visible");
    }
}

function mostrarMensaje(texto, error = false) {
    if (mensaje) {
        mensaje.textContent = "";
    }

    mostrarModal({
        titulo: error ? "Ocurrió un problema" : "Operación completada",
        texto: texto,
        tipo: error ? "error" : "success",
        botones: [
            {
                texto: "Aceptar",
                clase: "gh-modal-button--primary"
            }
        ]
    });
}

function confirmarEliminacion(accion) {
    mostrarModal({
        titulo: "¿Eliminar docente?",
        texto: "Esta acción eliminará el registro del docente. ¿Deseas continuar?",
        tipo: "warning",
        botones: [
            {
                texto: "Cancelar",
                clase: "gh-modal-button--secondary"
            },
            {
                texto: "Sí, eliminar",
                clase: "gh-modal-button--danger",
                accion: accion
            }
        ]
    });
}

// =============================================
// CARGAR DOCENTES AL INICIAR
// =============================================
document.addEventListener("DOMContentLoaded", cargarDocente);

// =============================================
// MOSTRAR DOCENTES EN LA TABLA
// =============================================
function mostrarDocentes(docentes) {
    tabla.innerHTML = "";

    if (!docentes || docentes.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8">No se encontraron docentes.</td>
            </tr>
        `;
        return;
    }

    docentes.forEach(docente => {
        const fila = document.createElement("tr");

        const valores = [
            docente.idDocente,
            docente.nombreCompleto,
            docente.correo,
            docente.tipo,
            docente.horasContratadas ?? "-",
            docente.disponibilidad || "-",
            docente.observaciones || "-"
        ];

        valores.forEach(valor => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        const acciones = document.createElement("td");

        const btnEditar = document.createElement("button");
        btnEditar.textContent = "Editar";
        btnEditar.type = "button";

        btnEditar.addEventListener("click", () =>
            editarDocente(docente.idDocente)
        );

        const btnEliminar = document.createElement("button");
        btnEliminar.textContent = "Eliminar";
        btnEliminar.type = "button";
        btnEliminar.className = "secondary";

        btnEliminar.addEventListener("click", () =>
            eliminarDocente(docente.idDocente)
        );

        acciones.append(btnEditar, btnEliminar);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    });
}

// =============================================
// CONSULTA GENERAL
// =============================================
async function cargarDocente() {
    try {
        const respuesta = await fetch(`${API_DOCENTE_URL}/Lista`);

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los registros.");
        }

        const docentes = await respuesta.json();

        mostrarDocentes(docentes);

        if (resultadoBusqueda) {
            resultadoBusqueda.textContent =
                `Se encontraron ${docentes.length} docentes.`;
        }

    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8">Error al cargar los registros.</td>
            </tr>
        `;

        mostrarMensaje(error.message, true);
    }
}

// =============================================
// FILTRAR DOCENTES
// =============================================
async function filtrarDocentes() {
    const filtro = buscarDocente.value.trim();

    if (!filtro) {
        await cargarDocente();
        return;
    }

    try {
        resultadoBusqueda.textContent = "Buscando...";

        const respuesta = await fetch(
            `${API_DOCENTE_URL}/Filtrar?filtro=${encodeURIComponent(filtro)}`
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.respuesta || "No se pudo realizar la búsqueda."
            );
        }

        mostrarDocentes(resultado);

        resultadoBusqueda.textContent =
            `${resultado.length} resultado(s) para "${filtro}".`;

    } catch (error) {
        mostrarMensaje(error.message, true);
        resultadoBusqueda.textContent = "Error al realizar la búsqueda.";
    }
}

// Buscar mientras se escribe
buscarDocente.addEventListener("input", () => {
    clearTimeout(temporizadorBusqueda);

    temporizadorBusqueda = setTimeout(() => {
        filtrarDocentes();
    }, 350);
});

// Limpiar búsqueda
btnLimpiarBusqueda.addEventListener("click", async () => {
    buscarDocente.value = "";
    clearTimeout(temporizadorBusqueda);

    await cargarDocente();
});

// =============================================
// VALIDAR DATOS DEL DOCENTE
// =============================================
function validarDocente(docente) {
    if (!docente.nombreCompleto || !docente.correo || !docente.tipo) {
        return "Completa el nombre, correo y tipo de docente.";
    }

    if (docente.nombreCompleto.length < 3) {
        return "El nombre debe tener al menos 3 caracteres.";
    }

    if (/\d/.test(docente.nombreCompleto)) {
        return "El nombre no debe contener números.";
    }

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!correoValido.test(docente.correo)) {
        return "Ingresa un correo electrónico válido.";
    }

    if (!["PA", "PTC"].includes(docente.tipo)) {
        return "Selecciona un tipo de docente válido.";
    }

    if (
        docente.horasContratadas !== null &&
        (!Number.isFinite(docente.horasContratadas) ||
            docente.horasContratadas <= 0 ||
            docente.horasContratadas > 40)
    ) {
        return "Las horas deben ser mayores a 0 y no exceder 40.";
    }

    return null;
}

// =============================================
// REGISTRAR O ACTUALIZAR DOCENTE
// =============================================
formulario.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("idDocente").value;

    const docente = {
        nombreCompleto: document.getElementById("nombreCompleto").value.trim(),
        correo: document.getElementById("correo").value.trim(),
        tipo: document.getElementById("tipo").value,

        horasContratadas: document.getElementById("horasContratadas").value
            ? Number(document.getElementById("horasContratadas").value)
            : null,

        disponibilidad:
            document.getElementById("disponibilidad").value.trim() || null,

        observaciones:
            document.getElementById("observaciones").value.trim() || null
    };

    if (id) {
        docente.idDocente = Number(id);
    }

    const errorValidacion = validarDocente(docente);

    if (errorValidacion) {
        mostrarMensaje(errorValidacion, true);
        return;
    }

    try {
        const respuesta = await fetch(API_DOCENTE_URL, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(docente)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.isSuccess) {
            throw new Error(
                resultado.respuesta || "No se pudo guardar el registro."
            );
        }

        mostrarMensaje(resultado.respuesta);

        limpiarFormulario();

        await filtrarOListar();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
});

// =============================================
// CONSULTAR DOCENTE PARA EDITAR
// =============================================
async function editarDocente(id) {
    try {
        const respuesta = await fetch(`${API_DOCENTE_URL}/${id}`);

        if (!respuesta.ok) {
            throw new Error("No se encontró el registro.");
        }

        const docente = await respuesta.json();

        document.getElementById("idDocente").value = docente.idDocente;
        document.getElementById("nombreCompleto").value = docente.nombreCompleto;
        document.getElementById("correo").value = docente.correo;
        document.getElementById("tipo").value = docente.tipo;

        document.getElementById("horasContratadas").value =
            docente.horasContratadas ?? "";

        document.getElementById("disponibilidad").value =
            docente.disponibilidad ?? "";

        document.getElementById("observaciones").value =
            docente.observaciones ?? "";

        document.getElementById("tituloFormulario").textContent =
            "Editar docente";

        document.getElementById("btnGuardar").textContent =
            "Guardar cambios";

        document.getElementById("btnCancelar").hidden = false;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

// =============================================
// ELIMINAR DOCENTE
// =============================================
async function eliminarDocente(id) {
    confirmarEliminacion(async () => {
        try {
            const respuesta = await fetch(`${API_DOCENTE_URL}/${id}`, {
                method: "DELETE"
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.isSuccess) {
                throw new Error(
                    resultado.respuesta || "No se pudo eliminar."
                );
            }

            mostrarMensaje(resultado.respuesta);

            await filtrarOListar();

        } catch (error) {
            mostrarMensaje(error.message, true);
        }
    });
}

// =============================================
// ACTUALIZAR TABLA SEGÚN BÚSQUEDA
// =============================================
async function filtrarOListar() {
    if (buscarDocente.value.trim()) {
        await filtrarDocentes();
    } else {
        await cargarDocente();
    }
}

// =============================================
// LIMPIAR FORMULARIO
// =============================================
function limpiarFormulario() {
    formulario.reset();

    document.getElementById("idDocente").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Registrar docente";

    document.getElementById("btnGuardar").textContent =
        "Guardar docente";

    document.getElementById("btnCancelar").hidden = true;
}

// =============================================
// BOTONES ADICIONALES
// =============================================
document.getElementById("btnCancelar").addEventListener(
    "click",
    limpiarFormulario
);

document.getElementById("btnActualizar").addEventListener(
    "click",
    filtrarOListar
);