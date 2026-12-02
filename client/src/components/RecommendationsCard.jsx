import { buildRecommendations, sevLabel } from '../recommendations.js';

export default function RecommendationsCard({ feeds, now, onViewAlerts }) {
  const recs = feeds == null ? [] : buildRecommendations(feeds, now);

  return (
    <section className="panel" style={{ gridColumn: 'span 4' }} aria-label="Recomendaciones">
      <header>
        <h2>Recomendaciones</h2>
        <span className="meta">{recs.length} pendientes</span>
      </header>
      {feeds == null ? (
        <div className="skeleton" style={{ height: 120 }} />
      ) : recs.length === 0 ? (
        <div className="empty">Sin recomendaciones pendientes.</div>
      ) : (
        <div className="rows">
          {recs.slice(0, 6).map((r, i) => (
            <div className="row rec" key={`${r.feed}-${i}`}>
              <span className={`pill ${r.sev}`}>{sevLabel(r.sev)}</span>
              <div className="rec-body">
                <span className="rec-title truncate" title={r.title}>
                  {r.title}
                </span>
                <span className="rec-detail" title={r.detail}>
                  {r.detail}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="panel-foot">
        <span className="meta">Según las últimas lecturas</span>
        <button type="button" className="card-link" onClick={onViewAlerts}>
          Ver alertas
        </button>
      </div>
    </section>
  );
}
