import BeeMark from './BeeMark.jsx';

const I = {
  colmena: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round">
      <path d="M12 3.2 19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6z" />
      <path d="M12 9.4 14.5 10.85v2.9L12 15.2l-2.5-1.45v-2.9z" fill="currentColor" stroke="none" />
    </svg>
  ),
  sensores: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </svg>
  ),
  alertas: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  ),
  exportar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  ),
  refresh: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.6-6.4" />
      <path d="M21 3v6h-6" />
    </svg>
  ),
  external: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
    </svg>
  ),
};

const NAV = [
  { id: 'colmena', label: 'Colmena' },
  { id: 'sensores', label: 'Sensores' },
  { id: 'alertas', label: 'Alertas' },
  { id: 'exportar', label: 'Exportar' },
];

export default function Rail({ view, onNavigate, onRefresh }) {
  return (
    <nav className="rail" aria-label="Principal">
      <span className="mark" title="beengineer">
        <BeeMark />
      </span>
      {NAV.map((n) => (
        <button
          key={n.id}
          type="button"
          className="nav"
          title={n.label}
          aria-label={n.label}
          aria-current={view === n.id ? 'page' : undefined}
          onClick={() => onNavigate(n.id)}
        >
          {I[n.id]}
          <span className="nav-label" aria-hidden="true">
            {n.label}
          </span>
        </button>
      ))}
      <div className="bottom">
        <a
          className="nav rail-extra"
          href="https://io.adafruit.com/rodrmilano00/dashboards"
          target="_blank"
          rel="noreferrer"
          title="Abrir Adafruit IO"
          aria-label="Abrir Adafruit IO"
        >
          {I.external}
        </a>
        <button
          type="button"
          className="nav"
          title="Actualizar datos"
          aria-label="Actualizar datos"
          onClick={onRefresh}
        >
          {I.refresh}
        </button>
      </div>
    </nav>
  );
}
