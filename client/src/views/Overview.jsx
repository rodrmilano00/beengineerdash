import KpiStrip from '../components/KpiStrip.jsx';
import ChartPanel from '../components/ChartPanel.jsx';
import HiveStatus from '../components/HiveStatus.jsx';
import ActivityTable from '../components/ActivityTable.jsx';
import RecommendationsCard from '../components/RecommendationsCard.jsx';
import { isLive, meta, fmtDay, fmtStamp } from '../feedMeta.js';

const RefreshIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.6-6.4" />
    <path d="M21 3v6h-6" />
  </svg>
);

function finding(feeds, now) {
  if (!feeds?.length) return 'Conectando con Adafruit IO…';
  const stale = feeds.filter((f) => !isLive(f, now));
  if (!stale.length) return `${feeds.length} sensores reportando con normalidad.`;
  const names = stale.map((f) => `${meta(f.key).label.toLowerCase()} desde el ${fmtDay(f.updatedAt)}`);
  return `${feeds.length - stale.length} de ${feeds.length} sensores en línea · sin señal: ${names.join(', ')}.`;
}

export default function Overview({ feeds, selected, onSelect, now, stamp, refreshing, onRefresh, onViewAlerts, onViewSensores, tick }) {
  const feed = feeds?.find((f) => f.key === selected) ?? feeds?.[0];
  return (
    <>
      <div className="title-row">
        <div>
          <p className="product">beengineer</p>
          <h1>Colmena</h1>
          <p className="sub">{finding(feeds, now)}</p>
        </div>
        <div className="actions">
          <span className="stamp">Actualizado {fmtStamp(stamp)}</span>
          <button
            type="button"
            className={`btn ghost ${refreshing ? 'spin' : ''}`}
            onClick={onRefresh}
            aria-label="Actualizar datos"
          >
            {RefreshIcon}
            Actualizar
          </button>
        </div>
      </div>

      <KpiStrip feeds={feeds} selected={feed?.key} onSelect={onSelect} now={now} />

      <div className="grid" style={{ marginTop: 'var(--gap)' }}>
        {feed ? (
          <ChartPanel feed={feed} />
        ) : (
          <section className="panel" style={{ gridColumn: 'span 8' }}>
            <div className="skeleton" style={{ height: 260 }} />
          </section>
        )}
        <HiveStatus feeds={feeds} now={now} onViewSensores={onViewSensores} />
      </div>

      <div className="grid" style={{ marginTop: 'var(--gap)', alignItems: 'start' }}>
        <ActivityTable tick={tick} />
        <RecommendationsCard feeds={feeds} now={now} onViewAlerts={onViewAlerts} />
      </div>
    </>
  );
}
