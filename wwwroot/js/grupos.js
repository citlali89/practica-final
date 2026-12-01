
"use strict";

document.addEventListener("DOMContentLoaded", iniciarGrupos);

function iniciarGrupos() {

    const $ = (id) => document.getElementById(id);

    // API DE GRUPOS
    const API_GRUPOS_URL = "/api/Grupo";

    // ELEMENTOS DEL FORMULARIO
    const formulario = $("formGrupo");
    const tabla = $("tablaGrupos");
    const filtro = $("txtFiltro");
    const sinResultados = $("sinResultados");
    const tituloFormulario = $("tituloFormulario");
    const btnGuardar = $("btnGuardar");
    const btnCancelar = $("btnCancelar");
    const btnRecargar = $("btnRecargar");

    // MODAL DE ELIMINACIÓN
    const modalEliminar = $("modalEliminar");
    const nombreGrupoEliminar = $("nombreGrupoEliminar");
    const btnCancelarEliminar = $("btnCancelarEliminar");
    const btnConfirmarEliminar = $("btnConfirmarEliminar");

    // NOTIFICACIONES
    const notificacion = $("notificacionPersonalizada");
    const iconoNotificacion = $("iconoNotificacion");
    const textoNotificacion = $("textoNotificacion");

    // VALIDAR ELEMENTOS HTML
    const elementos = [
        formulario, tabla, filtro, sinResultados,
        tituloFormulario, btnGuardar, btnCancelar,
        btnRecargar, modalEliminar, nombreGrupoEliminar,
        btnCancelarEliminar, btnConfirmarEliminar,
        notificacion, iconoNotificacion, textoNotificacion
    ];

    if (elementos.some(elemento => !elemento)) {
        console.error("Faltan elementos HTML en grupos.html.");
        return;
    }

    // VARIABLES
    let grupos = [];
    let grupoPendienteEliminar = null;
    let temporizador = null;

    // EVENTOS
    formulario.addEventListener("submit", guardarGrupo);
    filtro.addEventListener("input", aplicarFiltro);
    btnCancelar.addEventListener("click", limpiarFormulario);
    btnRecargar.addEventListener("click", obtenerGrupos);

    btnCancelarEliminar.addEventListener("click", cerrarModalEliminar);
    btnConfirmarEliminar.addEventListener("click", confirmarEliminacion);

    tabla.addEventListener("click", evento => {

        const boton = evento.target.closest("button[data-accion]");

        if (!boton) return;

        const id = Number(boton.dataset.id);

        if (!Number.isInteger(id) || id <= 0) return;

        if (boton.dataset.accion === "editar") {
            cargarGrupo(id);
        }

        if (boton.dataset.accion === "eliminar") {
            abrirModalEliminar(id);
        }
    });

    modalEliminar.addEventListener("click", evento => {
        if (evento.target === modalEliminar) {
            cerrarModalEliminar();
        }
    });

    document.addEventListener("keydown", evento => {

        if (
            evento.key === "Escape" &&
            !modalEliminar.classList.contains("d-none")
        ) {
            cerrarModalEliminar();
        }
    });

    // CARGA INICIAL
    obtenerGrupos();

    // ==========================================
    // SOLICITUDES A LA API
    // ==========================================

    async function solicitar(url, opciones = {}) {

        const respuesta = await fetch(url, opciones);
        const contenido = await respuesta.text();

        let datos = null;

        if (contenido) {
            try {
                datos = JSON.parse(contenido);
            } catch {
                datos = contenido;
            }
        }

        if (!respuesta.ok) {

            const detalle =
                datos?.respuesta ||
                datos?.title ||
                datos?.message ||
                (typeof datos === "string" ? datos : null) ||
                `Error HTTP ${respuesta.status}`;

            throw new Error(detalle);
        }

        return datos;
    }

    // ==========================================
    // OBTENER GRUPOS
    // ==========================================

    async function obtenerGrupos() {

        cambiarEstadoCarga(true);

        try {

            const datos = await solicitar(API_GRUPOS_URL);

            grupos = Array.isArray(datos) ? datos : [];

            aplicarFiltro();

        } catch (error) {

            mostrarMensaje(
                "No fue posible consultar los grupos. Verifica que la API esté ejecutándose.",
                "danger"
            );

            console.error(error);

        } finally {

            cambiarEstadoCarga(false);
        }
    }

    // ==========================================
    // MOSTRAR GRUPOS
    // ==========================================

    function mostrarGrupos(lista) {

        tabla.innerHTML = "";

        sinResultados.classList.toggle(
            "d-none",
            lista.length > 0
        );

        lista.forEach(grupo => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${escaparHtml(grupo.nombreGrupo)}</td>

                <td>${escaparHtml(grupo.carrera)}</td>

                <td class="text-center">
                    ${Number(grupo.cuatrimestre)}.º
                </td>

                <td class="text-center">
                    ${Number(grupo.cantidadAlumnos)}
                </td>

                <td>
                    ${formatearHora(grupo.horaInicioPreferida)}
                    -
                    ${formatearHora(grupo.horaFinPreferida)}
                </td>

                <td class="text-center text-nowrap">

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-primary"
                        data-accion="editar"
                        data-id="${Number(grupo.idGrupo)}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        data-accion="eliminar"
                        data-id="${Number(grupo.idGrupo)}">
                        Eliminar
                    </button>

                </td>
            `;

            tabla.appendChild(fila);
        });
    }

    // ==========================================
    // CARGAR GRUPO PARA EDITAR
    // ==========================================

    async function cargarGrupo(id) {

        try {

            const grupo = await solicitar(`${API_GRUPOS_URL}/${id}`);

            if (!grupo || !grupo.idGrupo) {
                throw new Error("No se encontró el grupo.");
            }

            $("idGrupo").value = grupo.idGrupo;
            $("nombreGrupo").value = grupo.nombreGrupo ?? "";
            $("carrera").value = grupo.carrera ?? "";
            $("cuatrimestre").value = grupo.cuatrimestre ?? "";
            $("cantidadAlumnos").value = grupo.cantidadAlumnos ?? "";

            $("horaInicioPreferida").value =
                formatearHora(grupo.horaInicioPreferida);

            $("horaFinPreferida").value =
                formatearHora(grupo.horaFinPreferida);

            tituloFormulario.textContent = "Editar grupo";

            btnGuardar.textContent = "Actualizar";

            btnCancelar.classList.remove("d-none");

            formulario.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            mostrarMensaje(error.message, "danger");

            console.error(error);
        }
    }

    // ==========================================
    // GUARDAR O ACTUALIZAR GRUPO
    // ==========================================

    async function guardarGrupo(evento) {

        evento.preventDefault();

        if (!formulario.checkValidity()) {

            formulario.classList.add("was-validated");

            formulario.reportValidity();

            return;
        }

        const grupo = leerFormulario();

        if (grupo.horaFinPreferida <= grupo.horaInicioPreferida) {

            mostrarMensaje(
                "La hora de fin debe ser posterior a la hora de inicio.",
                "warning"
            );

            $("horaFinPreferida").focus();

            return;
        }

        const esNuevo = grupo.idGrupo === 0;

        try {

            btnGuardar.disabled = true;

            btnGuardar.textContent = esNuevo
                ? "Guardando..."
                : "Actualizando...";

            const resultado = await solicitar(
                esNuevo ? API_GRUPOS_URL : `${API_GRUPOS_URL}/${grupo.idGrupo}`,
                {
                    method: esNuevo ? "POST" : "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(grupo)
                }
            );

            if (resultado && resultado.isSuccess === false) {

                throw new Error(
                    resultado.respuesta || "No fue posible guardar el grupo."
                );
            }

            limpiarFormulario();

            await obtenerGrupos();

            mostrarMensaje(
                resultado?.respuesta ||
                "Grupo guardado correctamente.",
                "success"
            );

        } catch (error) {

            mostrarMensaje(error.message, "danger");

            console.error(error);

        } finally {

            btnGuardar.disabled = false;

            btnGuardar.textContent =
                Number($("idGrupo").value) === 0
                    ? "Guardar"
                    : "Actualizar";
        }
    }

    // ==========================================
    // ABRIR MODAL DE ELIMINACIÓN
    // ==========================================

    function abrirModalEliminar(id) {

        const grupo = grupos.find(
            elemento => Number(elemento.idGrupo) === id
        );

        if (!grupo) {

            mostrarMensaje(
                "No se encontró el grupo seleccionado.",
                "warning"
            );

            return;
        }

        grupoPendienteEliminar = id;

        nombreGrupoEliminar.textContent =
            grupo.nombreGrupo || "Grupo sin nombre";

        btnConfirmarEliminar.disabled = false;
        btnConfirmarEliminar.textContent = "Sí, eliminar";

        modalEliminar.classList.remove("d-none");

        document.body.classList.add("modal-abierto");

        btnCancelarEliminar.disabled = false;

        btnCancelarEliminar.focus();
    }

    // ==========================================
    // CERRAR MODAL
    // ==========================================

    function cerrarModalEliminar() {

        modalEliminar.classList.add("d-none");

        document.body.classList.remove("modal-abierto");

        grupoPendienteEliminar = null;

        btnConfirmarEliminar.disabled = false;

        btnConfirmarEliminar.textContent = "Sí, eliminar";

        btnCancelarEliminar.disabled = false;
    }

    // ==========================================
    // CONFIRMAR ELIMINACIÓN
    // ==========================================

    async function confirmarEliminacion() {

        if (grupoPendienteEliminar === null) return;

        const id = grupoPendienteEliminar;

        btnConfirmarEliminar.disabled = true;
        btnCancelarEliminar.disabled = true;

        btnConfirmarEliminar.textContent = "Eliminando...";

        try {

            const resultado = await solicitar(
                `${API_GRUPOS_URL}/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (resultado && resultado.isSuccess === false) {

                throw new Error(
                    resultado.respuesta || "No fue posible eliminar el grupo."
                );
            }

            cerrarModalEliminar();

            await obtenerGrupos();

            mostrarMensaje(
                resultado?.respuesta ||
                "Grupo eliminado correctamente.",
                "success"
            );

        } catch (error) {

            cerrarModalEliminar();

            mostrarMensaje(error.message, "danger");

            console.error(error);

        } finally {

            btnConfirmarEliminar.disabled = false;
            btnConfirmarEliminar.textContent = "Sí, eliminar";

            btnCancelarEliminar.disabled = false;
        }
    }

    // ==========================================
    // LEER FORMULARIO
    // ==========================================

    function leerFormulario() {

        return {

            idGrupo: Number($("idGrupo").value),

            nombreGrupo: $("nombreGrupo").value.trim(),

            carrera: $("carrera").value,

            cuatrimestre: Number($("cuatrimestre").value),

            cantidadAlumnos: Number($("cantidadAlumnos").value),

            horaInicioPreferida:
                `${$("horaInicioPreferida").value}:00`,

            horaFinPreferida:
                `${$("horaFinPreferida").value}:00`
        };
    }

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    function limpiarFormulario() {

        formulario.reset();

        formulario.classList.remove("was-validated");

        $("idGrupo").value = "0";

        tituloFormulario.textContent = "Nuevo grupo";

        btnGuardar.textContent = "Guardar";

        btnCancelar.classList.add("d-none");
    }

    // ==========================================
    // FILTRAR GRUPOS
    // ==========================================

    function aplicarFiltro() {

        const texto = filtro.value.trim().toLowerCase();

        const resultados = grupos.filter(grupo => {

            const nombre =
                (grupo.nombreGrupo ?? "").toLowerCase();

            const carrera =
                (grupo.carrera ?? "").toLowerCase();

            const cuatrimestre =
                String(grupo.cuatrimestre ?? "");

            return (
                nombre.includes(texto) ||
                carrera.includes(texto) ||
                cuatrimestre.includes(texto)
            );
        });

        mostrarGrupos(resultados);
    }

    // ==========================================
    // ESTADO DE CARGA
    // ==========================================

    function cambiarEstadoCarga(cargando) {

        btnRecargar.disabled = cargando;

        btnRecargar.textContent = cargando
            ? "Cargando..."
            : "Recargar";
    }

    // ==========================================
    // NOTIFICACIONES
    // ==========================================

    function mostrarMensaje(texto, tipo = "info") {

        const iconos = {
            success: "✓",
            danger: "!",
            warning: "!",
            info: "i"
        };

        notificacion.className =
            `notificacion-personalizada notificacion-${tipo}`;

        iconoNotificacion.textContent =
            iconos[tipo] || "i";

        textoNotificacion.textContent = texto;

        notificacion.classList.remove("d-none");

        clearTimeout(temporizador);

        temporizador = setTimeout(() => {
            notificacion.classList.add("d-none");
        }, 4000);
    }

    // ==========================================
    // FORMATO DE HORA
    // ==========================================

    function formatearHora(hora) {

        if (!hora) return "";

        return String(hora).substring(0, 5);
    }

    // ==========================================
    // PROTECCIÓN DE TEXTO HTML
    // ==========================================

    function escaparHtml(valor) {

        return String(valor ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }
}
