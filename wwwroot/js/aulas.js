
const API_AULAS = "/api/Aula";

const formAula = document.getElementById("formAula");
const idAula = document.getElementById("idAula");
const nombreAula = document.getElementById("nombreAula");
const tipoAula = document.getElementById("tipoAula");
const capacidad = document.getElementById("capacidad");
const ubicacion = document.getElementById("ubicacion");
const disponible = document.getElementById("disponible");

const tablaAulas = document.getElementById("tablaAulas");
const mensaje = document.getElementById("mensaje");
const tituloFormulario = document.getElementById("tituloFormulario");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const btnActualizar = document.getElementById("btnActualizar");

// Cargar aulas al abrir el módulo
document.addEventListener("DOMContentLoaded", cargarAulas);

// Registrar o actualizar aula
formAula.addEventListener("submit", async (e) => {
    e.preventDefault();

    const aula = {
        nombreAula: nombreAula.value.trim(),
        tipoAula: tipoAula.value,
        capacidad: Number(capacidad.value),
        ubicacion: ubicacion.value.trim() || null,
        disponible: disponible.value === "true"
    };

    if (!aula.nombreAula || !aula.tipoAula || aula.capacidad < 1) {
        mostrarMensaje("Completa correctamente los campos obligatorios.", "error");
        return;
    }

    try {
        let respuesta;

        if (idAula.value) {
            respuesta = await fetch(`${API_AULAS}/${idAula.value}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(aula)
            });
        } else {
            respuesta = await fetch(API_AULAS, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(aula)
            });
        }

        if (!respuesta.ok) {
            const error = await respuesta.text();
            throw new Error(error || "No se pudo guardar el aula.");
        }

        mostrarMensaje(
            idAula.value
                ? "Aula actualizada correctamente."
                : "Aula registrada correctamente.",
            "success"
        );

        limpiarFormulario();
        await cargarAulas();

    } catch (error) {
        console.error("Error al guardar aula:", error);
        mostrarMensaje("Error al guardar el aula. Verifica la conexión con el servidor.", "error");
    }
});

// Consultar todas las aulas
async function cargarAulas() {
    try {
        tablaAulas.innerHTML = `
            <tr>
                <td colspan="7">Cargando aulas...</td>
            </tr>
        `;

        const respuesta = await fetch(API_AULAS);

        if (!respuesta.ok) {
            throw new Error("No se pudieron consultar las aulas.");
        }

        const aulas = await respuesta.json();

        tablaAulas.innerHTML = "";

        if (!aulas.length) {
            tablaAulas.innerHTML = `
                <tr>
                    <td colspan="7">No hay aulas registradas.</td>
                </tr>
            `;
            return;
        }

        aulas.forEach(aula => {
            const fila = document.createElement("tr");

            agregarCelda(fila, aula.idAula);
            agregarCelda(fila, aula.nombreAula);
            agregarCelda(fila, aula.tipoAula);
            agregarCelda(fila, aula.capacidad);
            agregarCelda(fila, aula.ubicacion || "Sin ubicación");
            agregarCelda(fila, aula.disponible ? "Disponible" : "No disponible");

            const celdaAcciones = document.createElement("td");

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => editarAula(aula.idAula));

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", () => eliminarAula(aula.idAula));

            celdaAcciones.appendChild(btnEditar);
            celdaAcciones.appendChild(btnEliminar);
            fila.appendChild(celdaAcciones);

            tablaAulas.appendChild(fila);
        });

    } catch (error) {
        console.error("Error al cargar aulas:", error);

        tablaAulas.innerHTML = `
            <tr>
                <td colspan="7">Error al cargar las aulas.</td>
            </tr>
        `;
    }
}

// Agregar una celda de forma segura
function agregarCelda(fila, valor) {
    const celda = document.createElement("td");
    celda.textContent = valor ?? "";
    fila.appendChild(celda);
}

// Obtener aula para editar
async function editarAula(id) {
    try {
        const respuesta = await fetch(`${API_AULAS}/${id}`);

        if (!respuesta.ok) {
            throw new Error("No se pudo obtener el aula.");
        }

        const aula = await respuesta.json();

        idAula.value = aula.idAula;
        nombreAula.value = aula.nombreAula;
        tipoAula.value = aula.tipoAula;
        capacidad.value = aula.capacidad;
        ubicacion.value = aula.ubicacion || "";
        disponible.value = aula.disponible ? "true" : "false";

        tituloFormulario.textContent = "Editar aula";
        btnGuardar.textContent = "Actualizar aula";
        btnCancelar.hidden = false;

        formAula.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("Error al obtener aula:", error);
        mostrarMensaje("No se pudo cargar la información del aula.", "error");
    }
}

// Eliminar aula
async function eliminarAula(id) {
    const confirmar = await confirmarEliminacion();

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_AULAS}/${id}`, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo eliminar el aula.");
        }

        mostrarMensaje("Aula eliminada correctamente.", "success");
        await cargarAulas();

    } catch (error) {
        console.error("Error al eliminar aula:", error);
        mostrarMensaje("No se pudo eliminar el aula.", "error");
    }
}

// Confirmación personalizada
function confirmarEliminacion() {
    return new Promise(resolve => {
        const fondo = document.createElement("div");

        fondo.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.55);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            padding: 20px;
        `;

        const modal = document.createElement("div");

        modal.style.cssText = `
            background: white;
            padding: 28px;
            border-radius: 16px;
            width: 100%;
            max-width: 380px;
            text-align: center;
            box-shadow: 0 20px 50px rgba(0,0,0,.2);
        `;

        modal.innerHTML = `
            <h3 style="margin-top:0;color:#172554;">¿Eliminar aula?</h3>
            <p style="color:#64748b;">
                Esta acción eliminará el registro seleccionado.
            </p>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:24px;">
                <button type="button" id="cancelarEliminar">Cancelar</button>
                <button type="button" id="aceptarEliminar"
                    style="background:#dc2626;color:white;border:0;padding:10px 16px;border-radius:8px;">
                    Eliminar
                </button>
            </div>
        `;

        fondo.appendChild(modal);
        document.body.appendChild(fondo);

        modal.querySelector("#cancelarEliminar").addEventListener("click", () => {
            fondo.remove();
            resolve(false);
        });

        modal.querySelector("#aceptarEliminar").addEventListener("click", () => {
            fondo.remove();
            resolve(true);
        });

        fondo.addEventListener("click", (e) => {
            if (e.target === fondo) {
                fondo.remove();
                resolve(false);
            }
        });
    });
}

// Cancelar edición y limpiar formulario
btnCancelar.addEventListener("click", limpiarFormulario);

function limpiarFormulario() {
    formAula.reset();
    idAula.value = "";

    disponible.value = "true";
    tituloFormulario.textContent = "Registrar aula";
    btnGuardar.textContent = "Guardar aula";
    btnCancelar.hidden = true;
}

// Mostrar mensajes
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.style.color = tipo === "success" ? "#15803d" : "#dc2626";

    setTimeout(() => {
        mensaje.textContent = "";
    }, 4000);
}

// Actualizar listado manualmente
btnActualizar.addEventListener("click", cargarAulas);
