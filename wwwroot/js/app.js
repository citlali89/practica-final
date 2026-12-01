"use strict";

document.addEventListener("DOMContentLoaded", iniciarAplicacion);

function iniciarAplicacion() {

    const $ = (id) => document.getElementById(id);

    // ELEMENTOS DEL HTML
    const formulario = $("formEmpleado");
    const tabla = $("tablaEmpleados");
    const filtro = $("txtFiltro");
    const sinResultados = $("sinResultados");
    const tituloFormulario = $("tituloFormulario");
    const btnGuardar = $("btnGuardar");
    const btnCancelar = $("btnCancelar");
    const btnRecargar = $("btnRecargar");

    // MODAL DE ELIMINACIÓN
    const modalEliminar = $("modalEliminar");
    const nombreEmpleadoEliminar = $("nombreEmpleadoEliminar");
    const btnCancelarEliminar = $("btnCancelarEliminar");
    const btnConfirmarEliminar = $("btnConfirmarEliminar");

    // NOTIFICACIONES
    const notificacion = $("notificacionPersonalizada");
    const iconoNotificacion = $("iconoNotificacion");
    const textoNotificacion = $("textoNotificacion");

    // VALIDAR ELEMENTOS
    const elementos = [
        formulario, tabla, filtro, sinResultados,
        tituloFormulario, btnGuardar, btnCancelar,
        btnRecargar, modalEliminar, nombreEmpleadoEliminar,
        btnCancelarEliminar, btnConfirmarEliminar,
        notificacion, iconoNotificacion, textoNotificacion
    ];

    if (elementos.some(elemento => !elemento)) {
        console.error("Faltan elementos HTML en empleados.html.");
        return;
    }

    if (typeof API_URL === "undefined" || !API_URL) {
        console.error("API_URL no está definida en config.js.");
        return;
    }

    // VARIABLES
    let empleados = [];
    let empleadoPendienteEliminar = null;
    let temporizador = null;

    // EVENTOS
    formulario.addEventListener("submit", guardarEmpleado);
    filtro.addEventListener("input", aplicarFiltro);
    btnCancelar.addEventListener("click", limpiarFormulario);
    btnRecargar.addEventListener("click", obtenerEmpleados);

    btnCancelarEliminar.addEventListener("click", cerrarModalEliminar);
    btnConfirmarEliminar.addEventListener("click", confirmarEliminacion);

    tabla.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-accion]");

        if (!boton) return;

        const id = Number(boton.dataset.id);

        if (!Number.isInteger(id) || id <= 0) return;

        if (boton.dataset.accion === "editar") {
            cargarEmpleado(id);
        }

        if (boton.dataset.accion === "eliminar") {
            abrirModalEliminar(id);
        }
    });

    // CERRAR MODAL AL HACER CLIC FUERA
    modalEliminar.addEventListener("click", evento => {
        if (evento.target === modalEliminar) {
            cerrarModalEliminar();
        }
    });

    // CERRAR MODAL CON ESCAPE
    document.addEventListener("keydown", evento => {
        if (
            evento.key === "Escape" &&
            !modalEliminar.classList.contains("d-none")
        ) {
            cerrarModalEliminar();
        }
    });

    // CARGA INICIAL
    obtenerEmpleados();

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
    // OBTENER EMPLEADOS
    // ==========================================

    async function obtenerEmpleados() {

        cambiarEstadoCarga(true);

        try {
            const datos = await solicitar(API_URL);

            empleados = Array.isArray(datos) ? datos : [];

            aplicarFiltro();

        } catch (error) {
            mostrarMensaje(
                "No fue posible consultar los empleados. Verifica que la API esté ejecutándose.",
                "danger"
            );

            console.error(error);

        } finally {
            cambiarEstadoCarga(false);
        }
    }

    // ==========================================
    // MOSTRAR EMPLEADOS
    // ==========================================

    function mostrarEmpleados(lista) {

        tabla.innerHTML = "";

        sinResultados.classList.toggle(
            "d-none",
            lista.length > 0
        );

        lista.forEach(empleado => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${escaparHtml(empleado.nombreCompleto)}</td>

                <td>${escaparHtml(empleado.correo)}</td>

                <td class="text-end">
                    ${formatearMoneda(empleado.sueldo)}
                </td>

                <td>
                    ${escaparHtml(formatearFecha(empleado.fechaContrato))}
                </td>

                <td class="text-center">
                    <button
                        type="button"
                        class="btn btn-sm btn-outline-primary"
                        data-accion="editar"
                        data-id="${Number(empleado.idEmpleado)}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        data-accion="eliminar"
                        data-id="${Number(empleado.idEmpleado)}">
                        Eliminar
                    </button>
                </td>
            `;

            tabla.appendChild(fila);
        });
    }

    // ==========================================
    // CARGAR EMPLEADO PARA EDITAR
    // ==========================================

    async function cargarEmpleado(id) {

        try {
            const empleado = await solicitar(`${API_URL}/${id}`);

            if (!empleado || !empleado.idEmpleado) {
                throw new Error("No se encontró el empleado.");
            }

            $("idEmpleado").value = empleado.idEmpleado;
            $("nombreCompleto").value = empleado.nombreCompleto ?? "";
            $("correo").value = empleado.correo ?? "";
            $("sueldo").value = empleado.sueldo ?? 0;

            $("fechaContrato").value =
                convertirFechaParaInput(empleado.fechaContrato);

            tituloFormulario.textContent = "Editar empleado";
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
    // GUARDAR O ACTUALIZAR EMPLEADO
    // ==========================================

    async function guardarEmpleado(evento) {

        evento.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.classList.add("was-validated");
            formulario.reportValidity();
            return;
        }

        const empleado = leerFormulario();
        const esNuevo = empleado.idEmpleado === 0;

        try {
            btnGuardar.disabled = true;

            btnGuardar.textContent = esNuevo
                ? "Guardando..."
                : "Actualizando...";

            const resultado = await solicitar(API_URL, {
                method: esNuevo ? "POST" : "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(empleado)
            });

            if (resultado && resultado.isSuccess === false) {
                throw new Error(
                    resultado.respuesta || "No fue posible guardar."
                );
            }

            limpiarFormulario();

            await obtenerEmpleados();

            mostrarMensaje(
                resultado?.respuesta ||
                "Empleado guardado correctamente.",
                "success"
            );

        } catch (error) {
            mostrarMensaje(error.message, "danger");
            console.error(error);

        } finally {
            btnGuardar.disabled = false;

            btnGuardar.textContent =
                Number($("idEmpleado").value) === 0
                    ? "Guardar"
                    : "Actualizar";
        }
    }

    // ==========================================
    // ABRIR MODAL DE ELIMINACIÓN
    // ==========================================

    function abrirModalEliminar(id) {

        const empleado = empleados.find(
            elemento => Number(elemento.idEmpleado) === id
        );

        if (!empleado) {
            mostrarMensaje(
                "No se encontró el empleado seleccionado.",
                "warning"
            );
            return;
        }

        empleadoPendienteEliminar = id;

        nombreEmpleadoEliminar.textContent =
            empleado.nombreCompleto || "Empleado sin nombre";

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

        empleadoPendienteEliminar = null;

        btnConfirmarEliminar.disabled = false;
        btnConfirmarEliminar.textContent = "Sí, eliminar";

        btnCancelarEliminar.disabled = false;
    }

    // ==========================================
    // CONFIRMAR ELIMINACIÓN
    // ==========================================

    async function confirmarEliminacion() {

        if (empleadoPendienteEliminar === null) return;

        const id = empleadoPendienteEliminar;

        btnConfirmarEliminar.disabled = true;
        btnCancelarEliminar.disabled = true;

        btnConfirmarEliminar.textContent = "Eliminando...";

        try {
            const resultado = await solicitar(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            if (resultado && resultado.isSuccess === false) {
                throw new Error(
                    resultado.respuesta || "No fue posible eliminar."
                );
            }

            cerrarModalEliminar();

            // Actualizar la tabla después de eliminar
            await obtenerEmpleados();

            mostrarMensaje(
                resultado?.respuesta ||
                "Empleado eliminado correctamente.",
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
            idEmpleado: Number($("idEmpleado").value),

            nombreCompleto: $("nombreCompleto").value.trim(),

            correo: $("correo").value.trim(),

            sueldo: Number($("sueldo").value),

            fechaContrato: $("fechaContrato").value
        };
    }

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    function limpiarFormulario() {

        formulario.reset();

        formulario.classList.remove("was-validated");

        $("idEmpleado").value = "0";

        tituloFormulario.textContent = "Nuevo empleado";

        btnGuardar.textContent = "Guardar";

        btnCancelar.classList.add("d-none");
    }

    // ==========================================
    // FILTRAR EMPLEADOS
    // ==========================================

    function aplicarFiltro() {

        const texto = filtro.value.trim().toLowerCase();

        const resultados = empleados.filter(empleado => {

            const nombre =
                (empleado.nombreCompleto ?? "").toLowerCase();

            const correo =
                (empleado.correo ?? "").toLowerCase();

            return nombre.includes(texto) || correo.includes(texto);
        });

        mostrarEmpleados(resultados);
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
    // NOTIFICACIONES PERSONALIZADAS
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
    // FORMATO DE FECHAS
    // ==========================================

    function convertirFechaParaInput(fecha) {
        return fecha
            ? String(fecha).substring(0, 10)
            : "";
    }

    function formatearFecha(fecha) {

        if (!fecha) return "";

        const partes = String(fecha)
            .substring(0, 10)
            .split("-");

        if (partes.length !== 3) return fecha;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    // ==========================================
    // FORMATO DE MONEDA
    // ==========================================

    function formatearMoneda(valor) {

        return new Intl.NumberFormat("es-MX", {
            style: "currency",
            currency: "MXN"
        }).format(Number(valor) || 0);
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