/**
 * api.js — Módulo de Comunicación con la API REST (con Mock Data de 6 aves)
 * Proyecto Aves de Chile (Unidades 3 y 4)
 */

(() => {
  const API_CONFIG = {
    baseURL: "http://localhost:4000/api/v1"
  };

  /**
   * Colección de datos de respaldo con las 6 aves locales
   * (Nota: Si tus archivos usan extensión .png, solo cambia .jpg por .png)
   */
  const DATOS_RESPALDO = {
    total: 6,
    data: [
      {
        id: "condor",
        nombre: "Cóndor Andino",
        zona: "Cordillera de los Andes",
        estado: "En peligro",
        imagen: "images/condor.jpg"
      },
      {
        id: "chercan",
        nombre: "Chercán",
        zona: "Todo Chile",
        estado: "Preocupación menor",
        imagen: "images/chercan.jpg"
      },
      {
        id: "chucao",
        nombre: "Chucao",
        zona: "Bosques del Sur de Chile",
        estado: "Preocupación menor",
        imagen: "images/chucao.jpg"
      },
      {
        id: "loica",
        nombre: "Loica",
        zona: "Zona Central y Sur",
        estado: "Preocupación menor",
        imagen: "images/loica.png"
      },
      {
        id: "martin",
        nombre: "Martín Pescador",
        zona: "Ríos y Lagos del Sur",
        estado: "Preocupación menor",
        imagen: "images/martin.jpg"
      },
      {
        id: "picaflor",
        nombre: "Picaflor Chico",
        zona: "Jardines y Bosques",
        estado: "Común",
        imagen: "images/picaflor.jpg"
      }
    ]
  };

  /**
   * Consulta el listado general de aves desde el endpoint GET /api/v1/aves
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

      if (!respuesta.ok) {
        throw new Error(`Error en la API REST: HTTP ${respuesta.status}`);
      }

      return await respuesta.json();

    } catch (error) {
      console.warn("Servidor backend no accesible. Cargando catálogo local de demostración (6 aves)...");
      return DATOS_RESPALDO;
    }
  }

  /**
   * Consulta la ficha técnica de un ave específica por su identificador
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

      if (!respuesta.ok) {
        throw new Error(`Error en la API REST: HTTP ${respuesta.status}`);
      }

      return await respuesta.json();

    } catch (error) {
      console.warn(`No se pudo obtener el ave '${id}' de la API. Buscando en respaldo local...`);
      const aveEncontrada = DATOS_RESPALDO.data.find(a => a.id === id);
      if (aveEncontrada) return aveEncontrada;
      throw error;
    }
  }

  // Exportar funciones globales
  window.obtenerAvesAPI = obtenerAvesAPI;
  window.obtenerAvePorIdAPI = obtenerAvePorIdAPI;
})();