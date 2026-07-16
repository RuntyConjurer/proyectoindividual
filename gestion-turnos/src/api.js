const BASE_URL = 'http://localhost:3001';

async function handleResponse(res) {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || `Error ${res.status}`);
    }
    return data;
}

// --- PACIENTES ---
export const getPacientes = () =>
    fetch(`${BASE_URL}/pacientes`).then(handleResponse);

export const crearPaciente = (paciente) =>
    fetch(`${BASE_URL}/pacientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paciente),
    }).then(handleResponse);

export const actualizarPaciente = (id, paciente) =>
    fetch(`${BASE_URL}/pacientes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paciente),
    }).then(handleResponse);

export const eliminarPaciente = (id) =>
    fetch(`${BASE_URL}/pacientes/${id}`, { method: 'DELETE' }).then(handleResponse);

// --- CITAS ---
export const getCitas = () =>
    fetch(`${BASE_URL}/citas`).then(handleResponse);

export const crearCita = (cita) =>
    fetch(`${BASE_URL}/citas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cita),
    }).then(handleResponse);

export const actualizarCita = (id, cita) =>
    fetch(`${BASE_URL}/citas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cita),
    }).then(handleResponse);

export const cambiarEstadoCita = (id, estado) =>
    fetch(`${BASE_URL}/citas/${id}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado }),
    }).then(handleResponse);

export const eliminarCita = (id) =>
    fetch(`${BASE_URL}/citas/${id}`, { method: 'DELETE' }).then(handleResponse);
