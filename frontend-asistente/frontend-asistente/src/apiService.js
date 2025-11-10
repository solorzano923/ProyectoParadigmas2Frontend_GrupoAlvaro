import axios from 'axios';

// La URL base de nuestro servicio de tareas (que corre en Docker)
const API_BASE_URL = 'http://localhost:8081/api';

/**
 * Función genérica para un CRUD (Crear, Leer, Actualizar, Borrar)
 * @param {string} resource - El nombre del recurso (ej: 'tareas', 'climas', 'prioridades')
 */
const createCrudService = (resource) => {
    const url = `${API_BASE_URL}/${resource}`;

    return {
        getAll: () => axios.get(url),
        getById: (id) => axios.get(`${url}/${id}`),
        create: (data) => axios.post(url, data),
        update: (id, data) => axios.put(`${url}/${id}`, data),
        delete: (id) => axios.delete(`${url}/${id}`),
    };
};

// --- Exportamos los servicios CRUD para cada entidad ---
export const tareaService = createCrudService('tareas');
export const climaService = createCrudService('climas');
export const prioridadService = createCrudService('prioridades');

// --- Exportamos el servicio específico del Planificador ---
export const plannerService = {
    /**
     * Llama al endpoint de optimización del planificador.
     * @param {Object} params - Objeto con { tiempoDisponible, climaActual, horaInicio }
     */
    obtenerPlanOptimizado: (params) => {
        // Los parámetros se envían como "query params" en una solicitud GET
        return axios.get(`${API_BASE_URL}/plan/optimizar`, { params });
    },
};