import { meta, formatValue, isLive, timeAgo, fmtFull } from '../feedMeta.js';

export default function Sensores({ feeds, now, onOpenFeed }) {
  return (
    <>
      <div className="title-row">
        <div>
          <p className="product">beengineer</p>
          <h1>Sensores</h1>
          <p className="sub">Feeds de Adafruit IO · rodrmilano00</p>
        </div>
      </div>

      <section className="panel">
        {feeds == null ? (
          <div className="skeleton" style={{ height: 200 }} />
        ) : feeds.length === 0 ? (
          <div className="empty">No hay feeds registrados en esta cuenta.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sensor</th>
                  <th>Clave</th>
                  <th>Grupo</th>
                  <th className="n">Última lectura</th>
                  <th className="n">Actualizado</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {feeds.map((f) => {
                  const m = meta(f.key);
                  const live = isLive(f, now);
                  return (
                    <tr
                      key={f.key}
                      className="clickable"
                      onClick={() => onOpenFeed(f.key)}
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && onOpenFeed(f.key)}
                    >
                      <td>{m.label}</td>
                      <td className="num" style={{ color: 'var(--muted)' }}>{f.key}</td>
                      <td style={{ color: 'var(--muted)' }}>{f.group ?? '—'}</td>
                      <td className="n">
                        {formatValue(f.lastValue, f.key)}{' '}
                        <span style={{ color: 'var(--muted)' }}>{m.unit}</span>
                      </td>
                      <td className="n" style={{ color: 'var(--muted)' }}>
                        {fmtFull(f.updatedAt)}
                        <span className="sub">{timeAgo(f.updatedAt, now)}</span>
                      </td>
                      <td>
                        <span className={`pill ${live ? 'warn' : ''}`}>
                          {live ? 'en línea' : 'sin señal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
