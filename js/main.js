/**
 * main.js — Lógica de Interfaz y Manipulación Segura del DOM
 */

document.addEventListener("DOMContentLoaded", () => {
  // Referencias a elementos clave del DOM
  const gridContenedor = document.getElementById("cards");
  const estadoContenedor = document.getElementById("estado-api");
  const buscadorInput = document.getElementById("search");

  // Almacenamiento local en memoria de la colección obtenida
  let coleccionAves = [];

  // ==========================================================================
  // 1. GESTIÓN DE LOS 4 ESTADOS DE LA INTERFAZ
  // ==========================================================================
  function mostrarEstado(estado, mensajePersonalizado = "") {
    estadoContenedor.className = "estado-container";

    switch (estado) {
      case "cargando":
        estadoContenedor.textContent = "⌛ Cargando catálogo de aves de Chile...";
        estadoContenedor.classList.add("estado-cargando");
        estadoContenedor.style.display = "block";
        break;

      case "vacio":
        estadoContenedor.textContent = mensajePersonalizado || "🔍 No se encontraron aves que coincidan con la búsqueda.";
        estadoContenedor.classList.add("estado-vacio");
        estadoContenedor.style.display = "block";
        break;

      case "error":
        estadoContenedor.textContent = mensajePersonalizado || "⚠️ Error de comunicación con la API. Verifica tu conexión.";
        estadoContenedor.classList.add("estado-error");
        estadoContenedor.style.display = "block";
        break;

      case "listo":
      default:
        estadoContenedor.textContent = "";
        estadoContenedor.style.display = "none";
        break;
    }
  }

  // ==========================================================================
  // 2. CONSTRUCCIÓN SEGURA DE TARJETAS 
  // ==========================================================================
  function crearTarjetaAve(ave) {
    // Article contenedor
    const tarjeta = document.createElement("article");
    tarjeta.className = "bird-card";

    // Imagen del ave (Atributos seguros)
    const imagen = document.createElement("img");
    imagen.setAttribute("src", ave.imagen || "images/placeholder.jpg");
    imagen.setAttribute("alt", ave.nombre ? `Fotografía de ${ave.nombre}` : "Ave de Chile");
    imagen.setAttribute("loading", "lazy");

    // Cuerpo de la tarjeta
    const cuerpo = document.createElement("div");
    cuerpo.className = "bird-card__body";

    // Título (Uso estricto de textContent para evitar inyección XSS)
    const titulo = document.createElement("h3");
    titulo.textContent = ave.nombre || "Ave sin nombre";

    // Zona geográfica
    const zona = document.createElement("p");
    zona.textContent = ave.zona ? `Zona: ${ave.zona}` : "Zona no determinada";

    // Etiqueta distintiva
    const etiqueta = document.createElement("span");
    etiqueta.className = "bird-card__tag";
    etiqueta.textContent = ave.estado || "Catálogo";

    // Ensamblar árbol de nodos
    cuerpo.append(titulo, zona, etiqueta);
    tarjeta.append(imagen, cuerpo);

    return tarjeta;
  }

  // ==========================================================================
  // 3. RENDERIZADO AGRUPADO EN EL DOM (RENDIMIENTO)
  // ==========================================================================
  function renderizarCatalogo(listaAves) {
    if (!listaAves || listaAves.length === 0) {
      gridContenedor.replaceChildren(); // Limpiar cuadrícula
      mostrarEstado("vacio");
      return;
    }

    mostrarEstado("listo");
    // Crear nodos y realizar una sola inserción en el DOM
    const tarjetasNodos = listaAves.map(crearTarjetaAve);
    gridContenedor.replaceChildren(...tarjetasNodos);
  }

  // ==========================================================================
  // 4. BÚSQUEDA Y FILTRADO EN TIEMPO REAL
  // ==========================================================================
  if (buscadorInput) {
    buscadorInput.addEventListener("input", (evento) => {
      const termino = evento.target.value.toLowerCase().trim();

      if (termino === "") {
        renderizarCatalogo(coleccionAves);
        return;
      }

      const resultadosFiltrados = coleccionAves.filter((ave) => {
        const nombreMatch = ave.nombre && ave.nombre.toLowerCase().includes(termino);
        const zonaMatch = ave.zona && ave.zona.toLowerCase().includes(termino);
        return nombreMatch || zonaMatch;
      });

      renderizarCatalogo(resultadosFiltrados);
    });
  }

  // ==========================================================================
  // 5. INICIALIZACIÓN: CONSULTA DE DATOS
  // ==========================================================================
  async function inicializarAplicacion() {
    mostrarEstado("cargando");

    try {
      // Llamada al módulo de API
      const respuesta = await window.obtenerAvesAPI();

      if (respuesta && respuesta.data) {
        coleccionAves = respuesta.data;

        if (coleccionAves.length === 0) {
          mostrarEstado("vacio", "La API respondió correctamente pero no hay aves en la colección.");
        } else {
          renderizarCatalogo(coleccionAves);
        }
      } else {
        throw new Error("Formato de respuesta no válido según el contrato.");
      }
    } catch (error) {
      console.error("Error al iniciar el catálogo:", error);
      mostrarEstado("error", "No fue posible conectar con el servidor de la API de Aves.");
    }
  }

  // Ejecutar carga inicial
  inicializarAplicacion();
});