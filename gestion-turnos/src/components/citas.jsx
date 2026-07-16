import { useEffect, useState } from 'react';
import { getCitas, getPacientes, crearCita, cambiarEstadoCita, eliminarCita } from '../api';

const vacio = { paciente_id: '', fecha_hora: '', motivo: '' };

const ESTADOS = ['pendiente', 'confirmada', 'cancelada'];

export default function Citas() {
    const [citas, setCitas] = useState([]);
    const [pacientes, setPacientes] = useState([]);
    const [form, setForm] = useState(vacio);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const cargar = async () => {
        setCargando(true);
        try {
            const [citasData, pacientesData] = await Promise.all([getCitas(), getPacientes()]);
            setCitas(citasData);
            setPacientes(pacientesData);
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
            await crearCita({ ...form, paciente_id: Number(form.paciente_id) });
            setForm(vacio);
            cargar();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEstado = async (id, estado) => {
        try {
            await cambiarEstadoCita(id, estado);
            cargar();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEliminar = async (id) => {
        if (!confirm('¿Eliminar esta cita?')) return;
        try {
            await eliminarCita(id);
            cargar();
        } catch (err) {
            setError(err.message);
        }
    };

    const formatearFecha = (iso) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return d.toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' });
    };

    return (
        <div className="panel">
            <div className="panel-header">
                <h2>Citas</h2>
                <span className="count-badge">{citas.length}</span>
            </div>

            <form className="form-card" onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>
                        Paciente
                        <select name="paciente_id" value={form.paciente_id} onChange={handleChange} required>
                            <option value="" disabled>Seleccionar…</option>
                            {pacientes.map((p) => (
                                <option key={p.id} value={p.id}>{p.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Fecha y hora
                        <input
                            name="fecha_hora"
                            type="datetime-local"
                            value={form.fecha_hora}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label>
                        Motivo
                        <input name="motivo" value={form.motivo} onChange={handleChange} />
                    </label>
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-primary">Agendar cita</button>
                </div>
            </form>

            {error && <p className="error-text">{error}</p>}

            {cargando ? (
                <p className="hint-text">Cargando citas…</p>
            ) : citas.length === 0 ? (
                <p className="hint-text">Todavía no hay citas agendadas.</p>
            ) : (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Paciente</th>
                            <th>Fecha</th>
                            <th>Motivo</th>
                            <th>Estado</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {citas.map((c) => (
                            <tr key={c.id}>
                                <td>{c.paciente_nombre}</td>
                                <td>{formatearFecha(c.fecha_hora)}</td>
                                <td>{c.motivo || '—'}</td>
                                <td>
                                    <span className={`status-pill status-${c.estado}`}>{c.estado}</span>
                                </td>
                                <td className="row-actions">
                                    <select
                                        value={c.estado}
                                        onChange={(e) => handleEstado(c.id, e.target.value)}
                                        className="status-select"
                                    >
                                        {ESTADOS.map((e) => (
                                            <option key={e} value={e}>{e}</option>
                                        ))}
                                    </select>
                                    <button className="btn-link danger" onClick={() => handleEliminar(c.id)}>Eliminar</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
