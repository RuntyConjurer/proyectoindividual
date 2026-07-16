import { useState } from 'react';
import Pacientes from './components/Pacientes';
import Citas from './components/Citas';
import './App.css';

export default function App() {
    const [tab, setTab] = useState('citas');

    return (
        <div className="app-shell">
            <header className="app-header">
                <div className="brand">
                    <span className="brand-mark">◆</span>
                    <span className="brand-name">Turnos Online</span>
                </div>
                <nav className="tabs">
                    <button
                        className={`tab ${tab === 'citas' ? 'active' : ''}`}
                        onClick={() => setTab('citas')}
                    >
                        Citas
                    </button>
                    <button
                        className={`tab ${tab === 'pacientes' ? 'active' : ''}`}
                        onClick={() => setTab('pacientes')}
                    >
                        Pacientes
                    </button>
                </nav>
            </header>

            <main className="app-main">
                {tab === 'citas' ? <Citas /> : <Pacientes />}
            </main>
        </div>
    );
}
