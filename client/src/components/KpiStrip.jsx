import { meta, formatValue, isLive, timeAgo } from '../feedMeta.js';

export default function KpiStrip({ feeds, selected, onSelect, now }) {
  if (!feeds) {
    return (
      <div className="kpis" role="status" aria-label="Cargando lecturas">
        {[0, 1, 2, 3].map((i) => (
          <div className="kpi" key={i}>
            <span className="kpi-label">—</span>
            <div className="skeleton skel-value" />
            <div className="skeleton skel-line" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="kpis" role="tablist" aria-label="Lecturas de la colmena">
      {feeds.map((f) => {
        const m = meta(f.key);
        const live = isLive(f, now);
        return (
          <button
            type="button"
            role="tab"
            className="kpi"
            key={f.key}
            aria-selected={selected === f.key}
            onClick={() => onSelect(f.key)}
          >
            <span className="kpi-label">{m.label}</span>
            <div className="kpi-value">
              {formatValue(f.lastValue, f.key)}
              <small>{m.unit}</small>
            </div>
            <div className="kpi-sub">
              <span className={`dot ${live ? 'live' : 'dead'}`} aria-hidden="true" />
              {live ? `en línea · ${timeAgo(f.updatedAt, now)}` : `sin señal · ${timeAgo(f.updatedAt, now)}`}
            </div>
          </button>
        );
      })}
    </div>
  );
}
