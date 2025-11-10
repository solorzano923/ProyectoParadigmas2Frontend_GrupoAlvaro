import React, { useState, useEffect } from 'react';
import { climaService } from './apiService';

function ClimaManager() {
    const [climas, setClimas] = useState([]);
    const [nombre, setNombre] = useState('');
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        cargarClimas();
    }, []);

    const cargarClimas = async () => {
        try {
            const response = await climaService.getAll();
            setClimas(response.data);
        } catch (error) {
            console.error('Error cargando climas:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = { nombre };
        try {
            if (editId) {
                await climaService.update(editId, { ...data, id: editId });
            } else {
                await climaService.create(data);
            }
            resetForm();
            cargarClimas();
        } catch (error) {
            console.error('Error guardando clima:', error);
        }
    };

    const handleEdit = (clima) => {
        setNombre(clima.nombre);
        setEditId(clima.id);
    };

    const handleDelete = async (id) => {
        try {
            await climaService.delete(id);
            cargarClimas();
        } catch (error) {
            console.error('Error eliminando clima:', error);
        }
    };

    const resetForm = () => {
        setNombre('');
        setEditId(null);
    };

    return (
        <div className="section">
            <h2>Gestión de Tipos de Clima</h2>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Nombre del Clima:</label>
                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej: soleado, lluvioso, cualquiera"
                        required
                    />
                </div>
                <button type="submit">{editId ? 'Actualizar' : 'Crear'}</button>
                {editId && <button type="button" onClick={resetForm}>Cancelar Edición</button>}
            </form>

            <ul>
                {climas.map((c) => (
                    <li key={c.id}>
                        <span>{c.nombre} (ID: {c.id})</span>
                        <div>
                            <button className="edit" onClick={() => handleEdit(c)}>Editar</button>
                            <button className="delete" onClick={() => handleDelete(c.id)}>Eliminar</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default ClimaManager;