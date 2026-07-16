import { useEffect, useState } from 'react';
import { getPacientes, crearPaciente, actualizarPaciente, eliminarPaciente } from '../api';

const vacio = { nombre: '', email: '', telefono: '' };

export default function Pacientes() {
    const [pacientes, setPacientes] = useState([]);
    const [form, setForm] = useState(vacio);
    const [editandoId, setEditandoId] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const cargar = async () => {
        setCargando(true);
        try {
            const data = await getPacientes();
            setPacientes(data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => { cargar(); }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editandoId) {
                await actualizarPaciente(editandoId, form);
            } else {
                await crearPaciente(form);
            }
            setForm(vacio);
            setEditandoId(null);
            cargar();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEditar = (paciente) => {
        setForm({ nombre: paciente.nombre, email: paciente.email, telefono: paciente.telefono || '' });
        setEditandoId(paciente.id);
    };

    const cancelarEdicion = () => {
        setForm(vacio);
        setEditandoId(null);
    };

    const handleEliminar = async (id) => {
        if (!confirm('¿Eliminar este paciente?')) return;
        try {
            await eliminarPaciente(id);
            cargar();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h2>Pacientes</h2>
                <span className="count-badge">{pacientes.length}</span>
            </div>

            <form className="form-card" onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>
                        Nombre
                        <input name="nombre" value={form.nombre} onChange={handleChange} required />
                    </label>
                    <label>
                        Email
                        <input name="email" type="email" value={form.email} onChange={handleChange} required />
                    </label>
                    <label>
                        Teléfono
                        <input name="telefono" value={form.telefono} onChange={handleChange} />
                    </label>
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-primary">
                        {editandoId ? 'Guardar cambios' : 'Registrar paciente'}
                    </button>
                    {editandoId && (
                        <button type="button" className="btn-ghost" onClick={cancelarEdicion}>
                            Cancelar
                        </button>
                    )}
                </div>
            </form>

            {error && <p className="error-text">{error}</p>}

            {cargando ? (
                <p className="hint-text">Cargando pacientes…</p>
            ) : pacientes.length === 0 ? (
                <p className="hint-text">Todavía no hay pacientes registrados.</p>
            ) : (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Teléfono</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {pacientes.map((p) => (
                            <tr key={p.id}>
                                <td>{p.nombre}</td>
                                <td>{p.email}</td>
                                <td>{p.telefono || '—'}</td>
                                <td className="row-actions">
                                    <button className="btn-link" onClick={() => handleEditar(p)}>Editar</button>
                                    <button className="btn-link danger" onClick={() => handleEliminar(p.id)}>Eliminar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
