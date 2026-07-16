const express = require('express');
const cors = require('cors');
const db = require('./dbConfig');
const app = express();

// --- MIDDLEWARES ---
app.use(express.json());
app.use(cors());

// --- RUTA RAIZ ---
app.get('/', (req, res) => {
    res.json({ message: "API de Turnos Online" });
});

// ============================================
// ENDPOINTS PACIENTES
// ============================================

// GET todos los pacientes
app.get('/pacientes', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM pacientes ORDER BY id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET un paciente por id
app.get('/pacientes/:id', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM pacientes WHERE id = $1', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST crear paciente
app.post('/pacientes', async (req, res) => {
    const { nombre, email, telefono } = req.body;

    if (!nombre || !email) {
        return res.status(400).json({ error: 'Nombre y email son obligatorios' });
    }

    try {
        const query = 'INSERT INTO pacientes (nombre, email, telefono) VALUES ($1, $2, $3) RETURNING *';
        const { rows } = await db.query(query, [nombre, email, telefono]);
        res.status(201).json(rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'El email ya está registrado' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PUT actualizar paciente
app.put('/pacientes/:id', async (req, res) => {
    const { nombre, email, telefono } = req.body;

    if (!nombre || !email) {
        return res.status(400).json({ error: 'Nombre y email son obligatorios' });
    }

    try {
        const query = 'UPDATE pacientes SET nombre = $1, email = $2, telefono = $3 WHERE id = $4 RETURNING *';
        const { rows } = await db.query(query, [nombre, email, telefono, req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'El email ya está registrado' });
        }
        res.status(500).json({ error: err.message });
    }
});

// DELETE eliminar paciente
app.delete('/pacientes/:id', async (req, res) => {
    try {
        const { rows } = await db.query('DELETE FROM pacientes WHERE id = $1 RETURNING *', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }
        res.json({ message: 'Paciente eliminado', paciente: rows[0] });
    } catch (err) {
        // Si tiene citas asociadas y hay FK constraint, va a caer acá
        if (err.code === '23503') {
            return res.status(409).json({ error: 'No se puede eliminar: el paciente tiene citas asociadas' });
        }
        res.status(500).json({ error: err.message });
    }
});

// ============================================
// ENDPOINTS CITAS
// ============================================

// GET todas las citas (con nombre del paciente)
app.get('/citas', async (req, res) => {
    try {
        const query = `
            SELECT c.id, c.paciente_id, p.nombre as paciente_nombre, c.fecha_hora, c.motivo, c.estado 
            FROM citas c
            JOIN pacientes p ON c.paciente_id = p.id
            ORDER BY c.fecha_hora
        `;
        const { rows } = await db.query(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET una cita por id
app.get('/citas/:id', async (req, res) => {
    try {
        const query = `
            SELECT c.id, c.paciente_id, p.nombre as paciente_nombre, c.fecha_hora, c.motivo, c.estado 
            FROM citas c
            JOIN pacientes p ON c.paciente_id = p.id
            WHERE c.id = $1
        `;
        const { rows } = await db.query(query, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST crear cita
app.post('/citas', async (req, res) => {
    const { paciente_id, fecha_hora, motivo } = req.body;

    if (!paciente_id || !fecha_hora) {
        return res.status(400).json({ error: 'paciente_id y fecha_hora son obligatorios' });
    }

    try {
        const query = 'INSERT INTO citas (paciente_id, fecha_hora, motivo) VALUES ($1, $2, $3) RETURNING *';
        const { rows } = await db.query(query, [paciente_id, fecha_hora, motivo]);
        res.status(201).json(rows[0]);
    } catch (err) {
        if (err.code === '23503') {
            return res.status(400).json({ error: 'El paciente indicado no existe' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PUT actualizar cita completa (fecha, motivo, estado)
app.put('/citas/:id', async (req, res) => {
    const { fecha_hora, motivo, estado } = req.body;

    try {
        const query = `
            UPDATE citas 
            SET fecha_hora = COALESCE($1, fecha_hora), 
                motivo = COALESCE($2, motivo), 
                estado = COALESCE($3, estado)
            WHERE id = $4 
            RETURNING *
        `;
        const { rows } = await db.query(query, [fecha_hora, motivo, estado, req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH solo el estado (util para confirmar/cancelar rapido)
app.patch('/citas/:id/estado', async (req, res) => {
    const { estado } = req.body;

    if (!estado) {
        return res.status(400).json({ error: 'estado es obligatorio' });
    }

    try {
        const query = 'UPDATE citas SET estado = $1 WHERE id = $2 RETURNING *';
        const { rows } = await db.query(query, [estado, req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE eliminar cita
app.delete('/citas/:id', async (req, res) => {
    try {
        const { rows } = await db.query('DELETE FROM citas WHERE id = $1 RETURNING *', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }
        res.json({ message: 'Cita eliminada', cita: rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- INICIO ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});