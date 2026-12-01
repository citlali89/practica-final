
const API_MATERIAS = "/api/Materia";

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("formMateria")
        .addEventListener("submit", guardarMateria);

    document.getElementById("btnActualizar")
        .addEventListener("click", cargarMaterias);

    document.getElementById("btnCancelar")
        .addEventListener("click", cancelarEdicion);

    crearModalConfirmacion();
    cargarMaterias();
});

// ========================================
// MODAL PERSONALIZADO DE CONFIRMACIÓN
// ========================================
function crearModalConfirmacion() {
    if (document.getElementById("modalConfirmarMateria")) return;

    const estilos = document.createElement("style");

    estilos.textContent = `
        .materia-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(15, 29, 64, 0.55);
            backdrop-filter: blur(3px);
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            z-index: 9999;
            opacity: 0;
            visibility: hidden;
            transition: all .2s ease;
        }

        .materia-modal-overlay.activo {
            opacity: 1;
            visibility: visible;
        }

        .materia-modal {
            width: 100%;
            max-width: 430px;
            background: #ffffff;
            border: 1px solid #dbe3ef;
            border-radius: 16px;
            padding: 28px;
            box-shadow: 0 20px 60px rgba(15, 29, 64, .20);
            transform: translateY(12px) scale(.98);
            transition: transform .2s ease;
        }

        .materia-modal-overlay.activo .materia-modal {
            transform: translateY(0) scale(1);
        }

        .materia-modal-icon {
            width: 52px;
            height: 52px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 14px;
            background: #fff1f2;
            color: #dc2626;
            font-size: 25px;
            margin-bottom: 18px;
        }

        .materia-modal h3 {
            color: #172554;
            font-size: 20px;
            font-weight: 700;
            margin: 0 0 10px;
        }

        .materia-modal p {
            color: #64748b;
            font-size: 14px;
            line-height: 1.6;
            margin: 0;
        }

        .materia-modal strong {
            color: #334155;
        }

        .materia-modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 26px;
        }

        .materia-modal-btn {
            border-radius: 8px;
            padding: 10px 17px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: background .2s, transform .2s;
        }

        .materia-modal-cancelar {
            color: #334155;
            background: #ffffff;
            border: 1px solid #dbe3ef;
        }

        .materia-modal-cancelar:hover {
            background: #f1f5f9;
        }

        .materia-modal-eliminar {
            color: #ffffff;
            background: #dc2626;
            border: 1px solid #dc2626;
        }

        .materia-modal-eliminar:hover {
            background: #b91c1c;
        }

        .materia-modal-btn:focus-visible {
            outline: 3px solid rgba(37, 99, 235, .25);
            outline-offset: 2px;
        }

        @media (max-width: 480px) {
            .materia-modal {
                padding: 22px;
            }

            .materia-modal-actions {
                flex-direction: column-reverse;
            }

            .materia-modal-btn {
                width: 100%;
            }
        }
    `;

    document.head.appendChild(estilos);

    const modal = document.createElement("div");

    modal.id = "modalConfirmarMateria";
    modal.className = "materia-modal-overlay";

    modal.innerHTML = `
        <div class="materia-modal"
             role="dialog"
             aria-modal="true"
             aria-labelledby="tituloModalMateria">

            <div class="materia-modal-icon">⚠</div>

            <h3 id="tituloModalMateria">Confirmar eliminación</h3>

            <p id="textoModalMateria">
                ¿Estás seguro de que deseas eliminar esta materia?
            </p>

            <div class="materia-modal-actions">
                <button type="button"
                        id="btnCancelarModalMateria"
                        class="materia-modal-btn materia-modal-cancelar">
                    Cancelar
                </button>

                <button type="button"
                        id="btnConfirmarModalMateria"
                        class="materia-modal-btn materia-modal-eliminar">
                    Eliminar materia
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// ========================================
// MOSTRAR CONFIRMACIÓN PERSONALIZADA
// ========================================
function confirmarEliminacion(nombreMateria) {
    return new Promise(resolve => {
        const modal = document.getElementById("modalConfirmarMateria");
        const texto = document.getElementById("textoModalMateria");
        const btnCancelar = document.getElementById("btnCancelarModalMateria");
        const btnConfirmar = document.getElementById("btnConfirmarModalMateria");

        texto.textContent = `¿Estás seguro de que deseas eliminar la materia "${nombreMateria}"? Esta acción no se puede deshacer.`;

        modal.classList.add("activo");
        btnCancelar.focus();

        function cerrar(resultado) {
            modal.classList.remove("activo");

            btnCancelar.removeEventListener("click", cancelar);
            btnConfirmar.removeEventListener("click", confirmar);
            modal.removeEventListener("click", clickExterior);
            document.removeEventListener("keydown", teclaEscape);

            resolve(resultado);
        }

        function cancelar() {
            cerrar(false);
        }

        function confirmar() {
            cerrar(true);
        }

        function clickExterior(event) {
            if (event.target === modal) {
                cancelar();
            }
        }

        function teclaEscape(event) {
            if (event.key === "Escape") {
                cancelar();
            }
        }

        btnCancelar.addEventListener("click", cancelar);
        btnConfirmar.addEventListener("click", confirmar);
        modal.addEventListener("click", clickExterior);
        document.addEventListener("keydown", teclaEscape);
    });
}

// ========================================
// CONSULTAR MATERIAS
// ========================================
async function cargarMaterias() {
    const tabla = document.getElementById("tablaMaterias");

    tabla.innerHTML = `
        <tr>
            <td colspan="7">Cargando materias...</td>
        </tr>`;

    try {
        const respuesta = await fetch(API_MATERIAS);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const materias = await respuesta.json();

        tabla.innerHTML = "";

        if (!Array.isArray(materias) || materias.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        No hay materias registradas.
                    </td>
                </tr>`;
            return;
        }

        materias.forEach(materia => {
            const fila = document.createElement("tr");

            const valores = [
                materia.idMateria,
                materia.nombreMateria,
                materia.area,
                `${materia.cuatrimestre}.º`,
                materia.horasSemanales,
                materia.requiereLaboratorio ? "Sí" : "No"
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor ?? "";
                fila.appendChild(celda);
            });

            const acciones = document.createElement("td");

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "btn btn-sm btn-outline-primary me-2";
            btnEditar.textContent = "Editar";

            btnEditar.addEventListener("click", () => {
                editarMateria(materia.idMateria);
            });

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "btn btn-sm btn-outline-danger";
            btnEliminar.textContent = "Eliminar";

            btnEliminar.addEventListener("click", () => {
                eliminarMateria(
                    materia.idMateria,
                    materia.nombreMateria
                );
            });

            acciones.append(btnEditar, btnEliminar);
            fila.appendChild(acciones);
            tabla.appendChild(fila);
        });

    } catch (error) {
        console.error("Error al consultar materias:", error);

        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    No se pudieron cargar las materias: ${error.message}
                </td>
            </tr>`;
    }
}

// ========================================
// REGISTRAR O ACTUALIZAR MATERIA
// ========================================
async function guardarMateria(event) {
    event.preventDefault();

    const btnGuardar = document.getElementById("btnGuardar");
    const id = document.getElementById("idMateria").value;
    const editando = Boolean(id);

    const materia = {
        nombreMateria: document.getElementById("nombreMateria").value.trim(),
        area: document.getElementById("area").value,
        cuatrimestre: Number(document.getElementById("cuatrimestre").value),
        horasSemanales: Number(document.getElementById("horasSemanales").value),
        requiereLaboratorio:
            document.getElementById("requiereLaboratorio").value === "true"
    };

    if (
        !materia.nombreMateria ||
        !materia.area ||
        !materia.cuatrimestre ||
        !materia.horasSemanales ||
        document.getElementById("requiereLaboratorio").value === ""
    ) {
        mostrarMensaje("Completa todos los campos.", "danger");
        return;
    }

    if (materia.horasSemanales < 1 || materia.horasSemanales > 40) {
        mostrarMensaje("Las horas semanales deben estar entre 1 y 40.", "danger");
        return;
    }

    btnGuardar.disabled = true;
    btnGuardar.textContent = editando ? "Actualizando..." : "Guardando...";

    try {
        const respuesta = await fetch(
            editando ? `${API_MATERIAS}/${id}` : API_MATERIAS,
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...materia,
                    idMateria: editando ? Number(id) : 0
                })
            }
        );

        const resultado = await respuesta.text();

        if (!respuesta.ok) {
            throw new Error(resultado || `Error HTTP ${respuesta.status}`);
        }

        mostrarMensaje(
            editando
                ? "Materia actualizada correctamente."
                : "Materia registrada correctamente.",
            "success"
        );

        cancelarEdicion();
        await cargarMaterias();

    } catch (error) {
        console.error("Error al guardar materia:", error);
        mostrarMensaje("No se pudo guardar: " + error.message, "danger");

    } finally {
        btnGuardar.disabled = false;
        btnGuardar.textContent = "Guardar materia";
    }
}

// ========================================
// EDITAR MATERIA
// ========================================
async function editarMateria(id) {
    try {
        const respuesta = await fetch(`${API_MATERIAS}/${id}`);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const materia = await respuesta.json();

        document.getElementById("idMateria").value = materia.idMateria;
        document.getElementById("nombreMateria").value = materia.nombreMateria;
        document.getElementById("area").value = materia.area;
        document.getElementById("cuatrimestre").value = materia.cuatrimestre;
        document.getElementById("horasSemanales").value = materia.horasSemanales;

        document.getElementById("requiereLaboratorio").value =
            String(materia.requiereLaboratorio);

        document.getElementById("tituloFormulario").textContent = "Editar materia";
        document.getElementById("btnGuardar").textContent = "Actualizar materia";
        document.getElementById("btnCancelar").hidden = false;

        document.getElementById("formMateria").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("Error al editar materia:", error);
        mostrarMensaje(error.message, "danger");
    }
}

// ========================================
// ELIMINAR MATERIA
// ========================================
async function eliminarMateria(id, nombreMateria) {
    const confirmado = await confirmarEliminacion(nombreMateria);

    if (!confirmado) {
        return;
    }

    try {
        const respuesta = await fetch(`${API_MATERIAS}/${id}`, {
            method: "DELETE"
        });

        if (!respuesta.ok) {
            const resultado = await respuesta.text();
            throw new Error(resultado || `Error HTTP ${respuesta.status}`);
        }

        mostrarMensaje("Materia eliminada correctamente.", "success");
        await cargarMaterias();

    } catch (error) {
        console.error("Error al eliminar materia:", error);
        mostrarMensaje(error.message, "danger");
    }
}

// ========================================
// CANCELAR EDICIÓN
// ========================================
function cancelarEdicion() {
    document.getElementById("formMateria").reset();

    document.getElementById("idMateria").value = "";
    document.getElementById("tituloFormulario").textContent = "Registrar materia";
    document.getElementById("btnGuardar").textContent = "Guardar materia";
    document.getElementById("btnCancelar").hidden = true;
}

// ========================================
// MOSTRAR NOTIFICACIONES
// ========================================
function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById("mensaje");

    mensaje.textContent = texto;
    mensaje.className = `gh-module-message alert alert-${tipo}`;

    setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "gh-module-message";
    }, 4000);
}
