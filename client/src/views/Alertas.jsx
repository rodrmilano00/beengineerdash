import { buildAlerts, fmtFull, timeAgo } from '../feedMeta.js';

export default function Alertas({ feeds, now }) {
  const alerts = feeds == null ? [] : buildAlerts(feeds, now);

  return (
    <>
      <div className="title-row">
        <div>
          <p className="product">beengineer</p>
          <h1>Alertas</h1>
          <p className="sub">Cambios de estado y sensores sin señal</p>
        </div>
      </div>

      <section className="panel">
        {feeds == null ? (
          <div className="skeleton" style={{ height: 160 }} />
        ) : alerts.length === 0 ? (
          <div className="empty">Sin alertas — la colmena reporta con normalidad.</div>
        ) : (
          <div className="rows">
            {alerts.map((a, i) => (
              <div className="row" key={`${a.feed}-${a.at}-${i}`}>
                <span className={`pill ${a.sev}`}>{a.sev === 'neg' ? 'crítica' : 'aviso'}</span>
                <span style={{ flex: 1, minWidth: 0 }} className="truncate" title={a.text}>
                  {a.text}
                </span>
                <span className="meta num">
                  {fmtFull(a.at)} · {timeAgo(a.at, now)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
