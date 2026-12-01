"use strict";

document.addEventListener("DOMContentLoaded", iniciarConstructor);

function iniciarConstructor() {

    const cuerpoHorario = document.getElementById("cuerpoHorario");
    const listaMaterias = document.getElementById("listaMaterias");
    const selectorGrupo = document.getElementById("grupoSeleccionado");
    const btnLimpiar = document.getElementById("btnLimpiar");
    const btnGuardar = document.getElementById("btnGuardar");

    const API_GRUPOS = "/api/Grupo";

    const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

    const horaInicio = 7;
    const horaFin = 21;

    let asignaciones = [];
    let materiaArrastrada = null;
    let grupoActual = null;
    let materias = [];

    // =========================================
    // INICIAR
    // =========================================

    generarHorario();
    cargarGrupos();

    selectorGrupo.addEventListener("change", cambiarGrupo);
    btnLimpiar.addEventListener("click", limpiarTablero);
    btnGuardar.addEventListener("click", guardarHorario);

    // =========================================
    // CARGAR GRUPOS
    // =========================================

    async function cargarGrupos() {

        selectorGrupo.innerHTML =
            '<option value="">Cargando grupos...</option>';

        try {

            const respuesta = await fetch(API_GRUPOS);

            if (!respuesta.ok) {
                throw new Error("No se pudieron consultar los grupos.");
            }

            const grupos = await respuesta.json();

            selectorGrupo.innerHTML =
                '<option value="">Selecciona un grupo</option>';

            if (!Array.isArray(grupos) || grupos.length === 0) {

                selectorGrupo.innerHTML =
                    '<option value="">No hay grupos registrados</option>';

                return;
            }

            grupos.forEach(grupo => {

                const opcion = document.createElement("option");

                opcion.value = grupo.idGrupo;

                opcion.textContent =
                    `${grupo.nombreGrupo} - ${grupo.cuatrimestre}° cuatrimestre`;

                selectorGrupo.appendChild(opcion);

            });

        } catch (error) {

            console.error(error);

            selectorGrupo.innerHTML =
                '<option value="">Error al cargar grupos</option>';

            mostrarError(
                error.message,
                "Error al cargar grupos"
            );
        }
    }

    // =========================================
    // CAMBIAR GRUPO
    // =========================================

    function cambiarGrupo() {

        const idGrupo = Number(selectorGrupo.value);

        asignaciones = [];
        materiaArrastrada = null;

        dibujarAsignaciones();

        if (!idGrupo) {

            grupoActual = null;
            materias = [];

            listaMaterias.innerHTML = `
                <p class="hg-vacio">
                    Selecciona un grupo para consultar sus materias.
                </p>
            `;

            return;
        }

        grupoActual = {
            id: idGrupo,
            nombre: selectorGrupo.options[
                selectorGrupo.selectedIndex
            ].textContent
        };

        generarMateriasDemo();
    }

    // =========================================
    // GENERAR TABLERO
    // =========================================

    function generarHorario() {

        cuerpoHorario.innerHTML = "";

        for (let hora = horaInicio; hora < horaFin; hora++) {

            const fila = document.createElement("tr");

            const celdaHora = document.createElement("td");

            celdaHora.textContent =
                `${String(hora).padStart(2, "0")}:00`;

            fila.appendChild(celdaHora);

            dias.forEach(dia => {

                const celda = document.createElement("td");

                celda.classList.add("hg-celda");

                celda.dataset.dia = dia;
                celda.dataset.hora = hora;

                celda.textContent = "+";

                celda.addEventListener("dragover", evento => {

                    evento.preventDefault();

                    if (materiaArrastrada) {
                        celda.classList.add("hg-celda--objetivo");
                    }

                });

                celda.addEventListener("dragleave", () => {

                    celda.classList.remove("hg-celda--objetivo");

                });

                celda.addEventListener("drop", evento => {

                    evento.preventDefault();

                    celda.classList.remove("hg-celda--objetivo");

                    if (!materiaArrastrada || !grupoActual) {
                        return;
                    }

                    colocarMateria(
                        materiaArrastrada,
                        dia,
                        hora
                    );

                    materiaArrastrada = null;

                });

                fila.appendChild(celda);

            });

            cuerpoHorario.appendChild(fila);
        }
    }

    // =========================================
    // MATERIAS DE DEMOSTRACIÓN
    // =========================================

    function generarMateriasDemo() {

        materias = [
            { id: 1, nombre: "Programación", horas: 3 },
            { id: 2, nombre: "Bases de datos", horas: 2 },
            { id: 3, nombre: "Redes", horas: 3 },
            { id: 4, nombre: "Inglés", horas: 2 },
            { id: 5, nombre: "Matemáticas", horas: 2 }
        ];

        listaMaterias.innerHTML = "";

        const aviso = document.createElement("p");

        aviso.classList.add("hg-vacio");

        aviso.textContent =
            "Materias de demostración. La conexión con las materias reales está pendiente.";

        listaMaterias.appendChild(aviso);

        materias.forEach(materia => {

            const pieza = document.createElement("div");

            pieza.classList.add("hg-pieza");
            pieza.draggable = true;

            pieza.dataset.materiaId = materia.id;

            pieza.addEventListener("dragstart", () => {

                materiaArrastrada = materia;

            });

            pieza.addEventListener("dragend", () => {

                materiaArrastrada = null;

            });

            listaMaterias.appendChild(pieza);

        });

        actualizarMaterias();
    }

    // =========================================
    // CONTAR HORAS DE UNA MATERIA
    // =========================================

    function contarHoras(materiaId) {

        return asignaciones.filter(asignacion =>
            Number(asignacion.id) === Number(materiaId)
        ).length;

    }

    // =========================================
    // VALIDAR Y COLOCAR MATERIA
    // =========================================

    function colocarMateria(materia, dia, hora) {

        const limiteHoras = Number(materia.horas);

        const horasAsignadas = contarHoras(materia.id);

        // VALIDACIÓN 1: LÍMITE SEMANAL
        if (horasAsignadas >= limiteHoras) {

            mostrarAviso(
                `La materia "${materia.nombre}" tiene un límite de ${limiteHoras} horas semanales. Ya tiene asignadas ${horasAsignadas} horas.`,
                "Límite de horas alcanzado"
            );

            return false;
        }

        // VALIDACIÓN 2: CASILLA OCUPADA
        const ocupada = asignaciones.some(asignacion =>
            asignacion.dia === dia &&
            Number(asignacion.hora) === Number(hora)
        );

        if (ocupada) {

            mostrarAviso(
                "Esta casilla ya está ocupada. Selecciona otro espacio.",
                "Horario ocupado"
            );

            return false;
        }

        // REGISTRAR ASIGNACIÓN
        asignaciones.push({
            id: materia.id,
            nombre: materia.nombre,
            dia: dia,
            hora: Number(hora)
        });

        dibujarAsignaciones();
        actualizarMaterias();

        return true;
    }

    // =========================================
    // DIBUJAR ASIGNACIONES
    // =========================================

    function dibujarAsignaciones() {

        document.querySelectorAll(".hg-celda").forEach(celda => {

            celda.classList.remove("hg-celda--ocupada");

            celda.innerHTML = "+";

        });

        asignaciones.forEach(asignacion => {

            const celda = document.querySelector(
                `.hg-celda[data-dia="${asignacion.dia}"]` +
                `[data-hora="${asignacion.hora}"]`
            );

            if (!celda) return;

            celda.classList.add("hg-celda--ocupada");

            celda.innerHTML = "";

            const bloque = document.createElement("span");

            bloque.classList.add("hg-materia-colocada");

            bloque.textContent = asignacion.nombre;

            celda.appendChild(bloque);

        });
    }

    // =========================================
    // ACTUALIZAR MATERIAS Y CONTADORES
    // =========================================

    function actualizarMaterias() {

        const aviso = listaMaterias.querySelector(".hg-vacio");

        listaMaterias.innerHTML = "";

        if (aviso) {
            listaMaterias.appendChild(aviso);
        }

        materias.forEach(materia => {

            const asignadas = contarHoras(materia.id);

            const restantes = Number(materia.horas) - asignadas;

            const pieza = document.createElement("div");

            pieza.classList.add("hg-pieza");

            pieza.draggable = restantes > 0;

            pieza.dataset.materiaId = materia.id;

            if (restantes <= 0) {
                pieza.classList.add("hg-pieza--completa");
            }

            const nombre = document.createElement("strong");
            nombre.textContent = materia.nombre;

            const contador = document.createElement("small");

            contador.textContent =
                `${asignadas} / ${materia.horas} horas asignadas`;

            const pendientes = document.createElement("small");

            pendientes.textContent =
                restantes > 0
                    ? `Faltan ${restantes} horas`
                    : "Límite semanal alcanzado";

            pieza.appendChild(nombre);
            pieza.appendChild(contador);
            pieza.appendChild(pendientes);

            pieza.addEventListener("dragstart", evento => {

                if (contarHoras(materia.id) >= Number(materia.horas)) {

                    evento.preventDefault();
                    return;
                }

                materiaArrastrada = materia;

            });

            pieza.addEventListener("dragend", () => {

                materiaArrastrada = null;

            });

            listaMaterias.appendChild(pieza);

        });
    }

    // =========================================
    // LIMPIAR TABLERO
    // =========================================

    function limpiarTablero() {

        if (asignaciones.length === 0) {

            mostrarAviso(
                "El tablero no contiene asignaciones.",
                "Tablero vacío"
            );

            return;
        }

        confirmarAccion(
            "Se eliminarán todas las materias asignadas al horario.",
            () => {

                asignaciones = [];
                materiaArrastrada = null;

                dibujarAsignaciones();
                actualizarMaterias();

                mostrarExito(
                    "Se eliminaron todas las asignaciones correctamente.",
                    "¡Tablero limpio!"
                );

            },
            "¿Limpiar tablero?"
        );
    }

    // =========================================
    // GUARDAR HORARIO
    // =========================================

    function guardarHorario() {

        if (!grupoActual) {

            mostrarAviso(
                "Selecciona un grupo antes de continuar.",
                "Grupo no seleccionado"
            );

            return;
        }

        if (asignaciones.length === 0) {

            mostrarAviso(
                "Agrega al menos una materia al tablero.",
                "Horario vacío"
            );

            return;
        }

        mostrarAviso(
            "La distribución visual está lista. El guardado permanente en SQL Server todavía está pendiente.",
            "Distribución preparada"
        );
    }

    // =========================================
    // MENSAJES Y CONFIRMACIONES PERSONALIZADAS
    // =========================================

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

    function mostrarModal(titulo, texto, tipo = "info", botones = []) {

        const contenedor = prepararModal();

        const icono = contenedor.querySelector("#gh-modal-icon");
        const tituloElemento = contenedor.querySelector("#gh-modal-title");
        const mensajeElemento = contenedor.querySelector("#gh-modal-message");
        const acciones = contenedor.querySelector("#gh-modal-actions");

        const estilos = {
            success: {
                simbolo: "✓",
                clase: "gh-modal-icon--success"
            },
            error: {
                simbolo: "×",
                clase: "gh-modal-icon--error"
            },
            warning: {
                simbolo: "!",
                clase: "gh-modal-icon--warning"
            },
            info: {
                simbolo: "i",
                clase: "gh-modal-icon--info"
            }
        };

        const estilo = estilos[tipo] || estilos.info;

        icono.textContent = estilo.simbolo;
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

                if (typeof boton.accion === "function") {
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

    function mostrarAviso(texto, titulo = "Atención") {

        mostrarModal(titulo, texto, "warning", [
            {
                texto: "Entendido",
                clase: "gh-modal-button--primary"
            }
        ]);
    }

    function mostrarExito(texto, titulo = "Operación completada") {

        mostrarModal(titulo, texto, "success", [
            {
                texto: "Aceptar",
                clase: "gh-modal-button--primary"
            }
        ]);
    }

    function mostrarError(texto, titulo = "Ocurrió un problema") {

        mostrarModal(titulo, texto, "error", [
            {
                texto: "Aceptar",
                clase: "gh-modal-button--primary"
            }
        ]);
    }

    function confirmarAccion(texto, accion, titulo = "¿Deseas continuar?") {

        mostrarModal(titulo, texto, "warning", [
            {
                texto: "Cancelar",
                clase: "gh-modal-button--secondary"
            },
            {
                texto: "Sí, continuar",
                clase: "gh-modal-button--danger",
                accion: accion
            }
        ]);
    }

}