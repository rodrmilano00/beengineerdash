import { useState } from 'react';
import BeeMark from './BeeMark.jsx';

export default function KeyGate({ onSubmit }) {
  const [key, setKey] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (key.trim()) onSubmit(key);
  };
  return (
    <div className="keygate">
      <section className="panel keygate-card">
        <BeeMark size={34} />
        <p className="product">beengineer</p>
        <h1>Conecta tu Adafruit IO</h1>
        <p className="meta">
          Los feeds responden como privados. Pega tu AIO key para leerlos — se
          guarda solo en este navegador, no sale en ningún lado.
        </p>
        <form onSubmit={submit} className="keygate-form">
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="aio_…"
            autoComplete="off"
            autoFocus
          />
          <button type="submit" className="btn primary">Conectar</button>
        </form>
        <p className="meta" style={{ fontSize: 'var(--fs-small)' }}>
          ¿Feeds públicos? No necesitas clave — actívalos en Adafruit IO
          (feed → “Make public”) y esta pantalla desaparece.
        </p>
      </section>
    </div>
  );
}
