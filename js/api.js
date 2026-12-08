/**
 * api.js — Módulo de Comunicación con la API REST
 * Proyecto Aves de Chile (Unidad 3 y 4)
 */

(() => {
  // Configuración de direcciones base según entorno
  const API_CONFIG = {
    // URL del servidor local backend (Elixir/Livebook)
    baseURL: "http://localhost:4000/api/v1",
    // Tiempo límite para considerar fallo de conexión (opcional)
    timeout: 5000
  };

  /**
   * Consulta el listado general de aves desde el endpoint GET /api/v1/aves
   * @returns {Promise<Object>} Promesa que resuelve con el objeto JSON {"data": [...], "total": N}
   */
  async function obtenerAvesAPI() {
    const endpoint = `${API_CONFIG.baseURL}/aves`;

    try {
      const respuesta = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Accept": "application/json"
        }
      });

      // Control explícito de estados HTTP (Unidad 3)
      if (!respuesta.ok) {
        throw new Error(`Error en la API REST: HTTP ${respuesta.status}`);
      }

      const datosJSON = await respuesta.json();
      return datosJSON;

    } catch (error) {
      console.error("Falla en el módulo api.js al consultar /aves:", error);
      // Re-lanzar el error para que main.js active el estado de error en el DOM
      throw error;
    }
  }

  /**
   * Consulta la ficha técnica de un ave específica por su identificador
   * @param {string} id Identificador único del ave (ej: "condor")
   * @returns {Promise<Object>} Promesa que resuelve con el objeto del ave
   */
  async function obtenerAvePorIdAPI(id) {
    if (!id) throw new Error("Se requiere un identificador válido.");
    
    const endpoint = `${API_CONFIG.baseURL}/aves/${encodeURIComponent(id)}`;

    try {
      const respuesta = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Accept": "application/json"
        }
      });

      if (respuesta.status === 404) {
        throw new Error("RECURSO_NO_ENCONTRADO");
      }

      if (!respuesta.ok) {
        throw new Error(`Error en la API REST: HTTP ${respuesta.status}`);
      }

      return await respuesta.json();

    } catch (error) {
      console.error(`Falla al consultar el ave con ID '${id}':`, error);
      throw error;
    }
  }

  // Exportar funciones globales para consumo desde main.js
  window.obtenerAvesAPI = obtenerAvesAPI;
  window.obtenerAvePorIdAPI = obtenerAvePorIdAPI;
})();