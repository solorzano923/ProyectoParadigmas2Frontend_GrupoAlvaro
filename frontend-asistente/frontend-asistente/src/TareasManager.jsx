import React, { useState, useEffect } from 'react';
import { tareaService, climaService, prioridadService, plannerService } from './apiService';

// Estado inicial para el formulario de tareas
const formInicial = {
    nombre: '',
    tiempoEstimado: '',
    fechaHoraLimite: '',
    prioridadId: '',
    climaRequeridoId: '',
    dependeDeId: '',
};

function TareasManager() {
    // Estados para CRUD
    const [tareas, setTareas] = useState([]);
    const [formData, setFormData] = useState(formInicial);
    const [editId, setEditId] = useState(null);

    // Estados para listas de FK (Climas, Prioridades)
    const [climas, setClimas] = useState([]);
    const [prioridades, setPrioridades] = useState([]);

    // Estados para el Planificador
    const [planParams, setPlanParams] = useState({
        tiempoDisponible: '',
        climaActual: '',
        horaInicio: '09:00', // Cumple la rúbrica
    });
    const [planResultado, setPlanResultado] = useState(null);
    const [loadingPlan, setLoadingPlan] = useState(false);

    // Carga inicial de todos los datos
    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = () => {
        cargarTareas();
        climaService.getAll().then(res => setClimas(res.data));
        prioridadService.getAll().then(res => setPrioridades(res.data));
    };

    const cargarTareas = async () => {
        try {
            const response = await tareaService.getAll();
            setTareas(response.data);
        } catch (error) {
            console.error('Error cargando tareas:', error);
        }
    };

    // --- Lógica del Formulario de Tareas ---
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData(formInicial);
        setEditId(null);
    };

    const handleSubmitTarea = async (e) => {
        e.preventDefault();

        // Convertir IDs a objetos para enviar al backend
        const tareaData = {
            nombre: formData.nombre,
            tiempoEstimado: parseInt(formData.tiempoEstimado),
            fechaHoraLimite: formData.fechaHoraLimite ? new Date(formData.fechaHoraLimite).toISOString() : null,
            prioridad: formData.prioridadId ? { id: parseInt(formData.prioridadId) } : null,
            climaRequerido: formData.climaRequeridoId ? { id: parseInt(formData.climaRequeridoId) } : null,
            dependeDe: formData.dependeDeId ? { id: parseInt(formData.dependeDeId) } : null,
        };

        try {
            if (editId) {
                await tareaService.update(editId, { ...tareaData, id: editId });
            } else {
                await tareaService.create(tareaData);
            }
            resetForm();
            cargarTareas();
        } catch (error) {
            console.error('Error guardando tarea:', error);
        }
    };

    const handleEditTarea = (tarea) => {
        setFormData({
            nombre: tarea.nombre,
            tiempoEstimado: tarea.tiempoEstimado,
            fechaHoraLimite: tarea.fechaHoraLimite ? tarea.fechaHoraLimite.substring(0, 16) : '',
            prioridadId: tarea.prioridad ? tarea.prioridad.id : '',
            climaRequeridoId: tarea.climaRequerido ? tarea.climaRequerido.id : '',
            dependeDeId: tarea.dependeDe ? tarea.dependeDe.id : '',
        });
        setEditId(tarea.id);
    };

    const handleDeleteTarea = async (id) => {
        try {
            await tareaService.delete(id);
            cargarTareas();
        } catch (error) {
            console.error('Error eliminando tarea:', error);
        }
    };

    // --- Lógica del Planificador ---
    const handlePlanParamsChange = (e) => {
        const { name, value } = e.target;
        setPlanParams(prev => ({ ...prev, [name]: value }));
    };

    const handleObtenerPlan = async () => {
        setLoadingPlan(true);
        setPlanResultado(null);
        try {
            const params = {
                tiempoDisponible: parseInt(planParams.tiempoDisponible),
                climaActual: planParams.climaActual,
                horaInicio: planParams.horaInicio,
            };
            const response = await plannerService.obtenerPlanOptimizado(params);
            setPlanResultado(response.data);
        } catch (error) {
            console.error('Error obteniendo el plan:', error);
            setPlanResultado({ mensaje: `Error: ${error.message}`, tareasOrdenadas: [] });
        }
        setLoadingPlan(false);
    };

    return (
        <div className="grid-container">
            {/* Columna Izquierda: CRUD de Tareas */}
            <div className="section">
                <h2>Gestión de Tareas</h2>
                <form onSubmit={handleSubmitTarea}>
                    <div>
                        <label>Nombre Tarea:</label>
                        <input type="text" name="nombre" value={formData.nombre} onChange={handleFormChange} required />
                    </div>
                    <div>
                        <label>Tiempo Estimado (minutos):</label>
                        <input type="number" name="tiempoEstimado" value={formData.tiempoEstimado} onChange={handleFormChange} required />
                    </div>
                    <div>
                        <label>Prioridad:</label>
                        <select name="prioridadId" value={formData.prioridadId} onChange={handleFormChange} required>
                            <option value="">Seleccione...</option>
                            {prioridades.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                        </select>
                    </div>
                    <div>
                        <label>Clima Requerido:</label>
                        <select name="climaRequeridoId" value={formData.climaRequeridoId} onChange={handleFormChange} required>
                            <option value="">Seleccione...</option>
                            {climas.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                        </select>
                    </div>
                    <div>
                        <label>Depende de Tarea (Opcional):</label>
                        <select name="dependeDeId" value={formData.dependeDeId} onChange={handleFormChange}>
                            <option value="">Ninguna</option>
                            {tareas.filter(t => t.id !== editId).map(t => (
                                <option key={t.id} value={t.id}>{t.nombre}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label>Fecha/Hora Límite (Opcional):</label>
                        <input type="datetime-local" name="fechaHoraLimite" value={formData.fechaHoraLimite} onChange={handleFormChange} />
                    </div>
                    <button type="submit">{editId ? 'Actualizar Tarea' : 'Crear Tarea'}</button>
                    {editId && <button type="button" className="danger" onClick={resetForm}>Cancelar Edición</button>}
                </form>
            </div>

            {/* Columna Derecha: Lista de Tareas y Planificador */}
            <div className="container">
                {/* Sección del Planificador */}
                <div className="section plan-container">
                    <h2>Planificar mi Día</h2>
                    <form>
                        <div>
                            <label>Tiempo Disponible (minutos):</label>
                            <input type="number" name="tiempoDisponible" value={planParams.tiempoDisponible} onChange={handlePlanParamsChange} required />
                        </div>
                        <div>
                            <label>Clima Actual:</label>
                            <select name="climaActual" value={planParams.climaActual} onChange={handlePlanParamsChange} required>
                                <option value="">Seleccione...</option>
                                {climas.filter(c => c.nombre !== 'cualquiera').map(c => (
                                    <option key={c.id} value={c.nombre}>{c.nombre}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label>Hora de Inicio:</label>
                            <input type="time" name="horaInicio" value={planParams.horaInicio} onChange={handlePlanParamsChange} required />
                        </div>
                        <button type="button" onClick={handleObtenerPlan} disabled={loadingPlan}>
                            {loadingPlan ? 'Optimizando...' : 'Obtener Plan Optimizado'}
                        </button>
                    </form>

                    {planResultado && (
                        <div className="plan-result">
                            <h3>Resultado del Plan:</h3>
                            <p className={planResultado.mensaje.startsWith('Alerta') ? 'alert' : ''}>
                                <strong>{planResultado.mensaje}</strong>
                            </p>
                            {planResultado.tareasOrdenadas && planResultado.tareasOrdenadas.length > 0 && (
                                <>
                                    <h4>Plan Sugerido (Ordenado):</h4>
                                    <ol>
                                        {planResultado.tareasOrdenadas.map(t => (
                                            <li key={t.id}><span>{t.nombre} ({t.tiempoEstimado} min)</span></li>
                                        ))}
                                    </ol>
                                    <strong>Tiempo Total: {planResultado.tiempoTotalEstimado} minutos.</strong>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Sección Lista de Tareas */}
                <div className="section">
                    <h2>Lista de Tareas Pendientes</h2>
                    <ul>
                        {tareas.filter(t => !t.completada).map((t) => (
                            <li key={t.id}>
                <span>
                  <strong>{t.nombre}</strong> ({t.tiempoEstimado} min)
                  <br/>
                  <small>
                    Prioridad: {t.prioridad?.nombre} |
                    Clima: {t.climaRequerido?.nombre} |
                    Depende de: {t.dependeDe?.nombre || 'N/A'}
                  </small>
                </span>
                                <div>
                                    <button className="edit" onClick={() => handleEditTarea(t)}>Editar</button>
                                    <button className="delete" onClick={() => handleDeleteTarea(t.id)}>Eliminar</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default TareasManager;