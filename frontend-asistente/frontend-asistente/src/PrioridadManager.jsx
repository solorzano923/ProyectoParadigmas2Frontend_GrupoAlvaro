import React, { useState, useEffect } from 'react';
import { prioridadService } from './apiService';

function PrioridadManager() {
    const [prioridades, setPrioridades] = useState([]);
    const [nombre, setNombre] = useState('');
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        cargarPrioridades();
    }, []);

    const cargarPrioridades = async () => {
        try {
            const response = await prioridadService.getAll();
            setPrioridades(response.data);
        } catch (error) {
            console.error('Error cargando prioridades:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = { nombre };
        try {
            if (editId) {
                await prioridadService.update(editId, { ...data, id: editId });
            } else {
                await prioridadService.create(data);
            }
            resetForm();
            cargarPrioridades();
        } catch (error) {
            console.error('Error guardando prioridad:', error);
        }
    };

    const handleEdit = (prioridad) => {
        setNombre(prioridad.nombre);
        setEditId(prioridad.id);
    };

    const handleDelete = async (id) => {
        try {
            await prioridadService.delete(id);
            cargarPrioridades();
        } catch (error) {
            console.error('Error eliminando prioridad:', error);
        }
    };

    const resetForm = () => {
        setNombre('');
        setEditId(null);
    };

    return (
        <div className="section">
            <h2>Gestión de Tipos de Prioridades</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Nombre de la Prioridad:</label>
                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej: alta, media, baja"
                        required
                    />
                </div>
                <button type="submit">{editId ? 'Actualizar' : 'Crear'}</button>
                {editId && <button type="button" onClick={resetForm}>Cancelar Edición</button>}
            </form>

            <ul>
                {prioridades.map((p) => (
                    <li key={p.id}>
                        <span>{p.nombre} (ID: {p.id})</span>
                        <div>
                            <button className="edit" onClick={() => handleEdit(p)}>Editar</button>
                            <button className="delete" onClick={() => handleDelete(p.id)}>Eliminar</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default PrioridadManager;