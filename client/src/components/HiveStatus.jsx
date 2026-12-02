import { meta, formatValue, isLive, timeAgo } from '../feedMeta.js';

const R = 24;
const SQ3 = Math.sqrt(3);

const hexPoints = (cx, cy, r) =>
  [0, 60, 120, 180, 240, 300]
    .map((a) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(2)},${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`)
    .join(' ');

/* The screen's signature element: the hive as a comb — one wax cell per sensor,
   sealed amber while it reports, open grey when it goes quiet. */
function Comb({ feeds, now }) {
  const cells = [
    { x: R, y: (SQ3 / 2) * R },
    { x: R + 1.5 * R, y: SQ3 * R },
    { x: R, y: SQ3 * R + (SQ3 / 2) * R },
    { x: R + 1.5 * R, y: 2 * SQ3 * R },
  ];
  return (
    <svg className="hive-comb" width={3.5 * R} height={2.5 * SQ3 * R} viewBox={`0 0 ${3.5 * R} ${2.5 * SQ3 * R}`} role="img" aria-label="Panal de sensores">
      {cells.map((c, i) => {
        const f = feeds[i];
        if (!f) return null;
        const live = isLive(f, now);
        return (
          <g key={f.key}>
            <polygon
              points={hexPoints(c.x, c.y, R - 1.5)}
              fill={live ? 'var(--accent)' : 'transparent'}
              stroke={live ? 'var(--accent)' : 'var(--control)'}
              strokeWidth="1.2"
            />
            <text
              x={c.x}
              y={c.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="11"
              fill={live ? '#131217' : 'var(--muted)'}
            >
              {meta(f.key).short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function HiveStatus({ feeds, now, onViewSensores }) {
  const live = feeds?.filter((f) => isLive(f, now)) ?? [];
  const total = feeds?.length ?? 0;
  return (
    <section className="panel" style={{ gridColumn: 'span 4' }} aria-label="Estado de la colmena">
      <header>
        <h2>Estado de la colmena</h2>
        <span className={`pill ${live.length === total && total > 0 ? 'warn' : ''}`}>
          {live.length} de {total}
        </span>
      </header>
      {feeds ? (
        <div className="hive-grid">
          <Comb feeds={feeds} now={now} />
          <div className="sense-list">
            {feeds.map((f) => {
              const m = meta(f.key);
              return (
                <div className="sense-row" key={f.key}>
                  <span className="name">{m.label}</span>
                  <span className="val">
                    {formatValue(f.lastValue, f.key)}
                    <small>{m.unit}</small>
                    <small> · {timeAgo(f.updatedAt, now)}</small>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="skeleton" style={{ height: 120 }} />
      )}
      <div className="panel-foot">
        <span className="meta">
          {live.length === total && total > 0
            ? 'La colmena reporta con normalidad.'
            : live.length === 0
              ? 'Ningún sensor ha reportado en las últimas 24 h.'
              : `${total - live.length} ${total - live.length === 1 ? 'sensor lleva' : 'sensores llevan'} más de 24 h sin señal.`}
        </span>
        <button type="button" className="card-link" onClick={onViewSensores}>
          Ver sensores
        </button>
      </div>
    </section>
  );
}
