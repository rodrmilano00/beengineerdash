import { useEffect, useMemo, useState } from 'react';
import { getData } from '../api.js';
import { meta } from '../feedMeta.js';
import { FORMATS, generate, download } from '../exporters.js';

const LIMITS = [100, 250, 500, 1000];
const PREVIEW_LINES = 18;

const DownloadIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
    <path d="M12 15V3" />
  </svg>
);

export default function Exportar({ feeds }) {
  const [scope, setScope] = useState('todos');
  const [format, setFormat] = useState('csv');
  const [limit, setLimit] = useState(250);
  const [state, setState] = useState({ status: 'idle', rows: [] });

  useEffect(() => {
    if (!feeds?.length) return undefined;
    let cancelled = false;
    setState({ status: 'loading', rows: [] });
    const keys = scope === 'todos' ? feeds.map((f) => f.key) : [scope];
    Promise.all(keys.map((k) => getData(k, limit).catch(() => []))).then((parts) => {
      if (!cancelled)
        setState({ status: 'ok', rows: parts.flat().sort((a, b) => b.epoch - a.epoch) });
    });
    return () => {
      cancelled = true;
    };
  }, [feeds, scope, limit]);

  const out = useMemo(() => generate(format, state.rows), [format, state.rows]);
  const lines = out.split('\n');
  const preview = lines.slice(0, PREVIEW_LINES).join('\n');
  const kb = (out.length / 1024).toFixed(1);
  const ready = state.status === 'ok' && state.rows.length > 0;

  return (
    <>
      <div className="title-row">
        <div>
          <p className="product">beengineer</p>
          <h1>Exportar</h1>
          <p className="sub">
            Descarga las lecturas en un formato listo para importar a una base de datos.
          </p>
        </div>
      </div>

      <div className="grid">
        <section className="panel" style={{ gridColumn: 'span 5' }}>
          <header>
            <h2>Exportar lecturas</h2>
            <span className="meta">{FORMATS[format].hint}</span>
          </header>

          <div className="export-group">
            <span className="meta">Sensor</span>
            <div className="segmented">
              <button aria-pressed={scope === 'todos'} onClick={() => setScope('todos')}>
                Todos
              </button>
              {(feeds ?? []).map((f) => (
                <button
                  key={f.key}
                  aria-pressed={scope === f.key}
                  onClick={() => setScope(f.key)}
                >
                  {meta(f.key).short}
                </button>
              ))}
            </div>
          </div>

          <div className="export-group">
            <span className="meta">Formato</span>
            <div className="segmented">
              {Object.entries(FORMATS).map(([id, f]) => (
                <button key={id} aria-pressed={format === id} onClick={() => setFormat(id)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="export-group">
            <span className="meta">Máx. lecturas por feed</span>
            <div className="segmented">
              {LIMITS.map((n) => (
                <button key={n} aria-pressed={limit === n} onClick={() => setLimit(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="panel-foot">
            <span className="meta">
              {state.status === 'loading'
                ? 'Cargando lecturas…'
                : `${state.rows.length} lecturas · ${kb} KB`}
            </span>
            <button
              type="button"
              className="btn primary"
              disabled={!ready}
              onClick={() => download(format, state.rows, scope)}
            >
              {DownloadIcon}
              Descargar .{FORMATS[format].ext}
            </button>
          </div>
        </section>

        <section className="panel" style={{ gridColumn: 'span 7' }}>
          <header>
            <h2>Vista previa</h2>
            <span className="meta">
              {ready && lines.length > PREVIEW_LINES
                ? `primeras ${PREVIEW_LINES} de ${lines.length} líneas`
                : FORMATS[format].label}
            </span>
          </header>
          <pre className="codeblock">
            {state.status === 'loading'
              ? '…'
              : ready
                ? preview + (lines.length > PREVIEW_LINES ? '\n⋮' : '')
                : 'Sin lecturas para este alcance.'}
          </pre>
        </section>
      </div>
    </>
  );
}
