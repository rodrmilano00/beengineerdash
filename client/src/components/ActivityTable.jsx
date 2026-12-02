import { useEffect, useState } from 'react';
import { getActivity } from '../api.js';
import { meta, formatValue, fmtFull } from '../feedMeta.js';

export default function ActivityTable({ tick }) {
  const [state, setState] = useState({ status: 'loading', rows: [] });

  useEffect(() => {
    let cancelled = false;
    getActivity()
      .then((rows) => !cancelled && setState({ status: 'ok', rows }))
      .catch(() => !cancelled && setState({ status: 'error', rows: [] }));
    return () => {
      cancelled = true;
    };
  }, [tick]);

  useEffect(() => {
    const t = setInterval(() => {
      getActivity()
        .then((rows) => setState({ status: 'ok', rows }))
        .catch(() => {});
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="panel" style={{ gridColumn: 'span 8' }} aria-label="Últimas lecturas">
      <header>
        <h2>Últimas lecturas</h2>
        <span className="meta">{state.rows.length} lecturas</span>
      </header>
      {state.status === 'error' ? (
        <div className="empty">No se pudieron cargar las lecturas.</div>
      ) : state.rows.length === 0 && state.status !== 'loading' ? (
        <div className="empty">Todavía no hay lecturas registradas.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sensor</th>
                <th className="n">Valor</th>
                <th className="n">Hora</th>
              </tr>
            </thead>
            <tbody>
              {state.rows.slice(0, 8).map((r, i) => (
                <tr key={`${r.feed}-${r.epoch}-${i}`}>
                  <td>
                    {meta(r.feed).label}{' '}
                    <span style={{ color: 'var(--muted)' }}>· {r.feed}</span>
                  </td>
                  <td className="n">
                    {formatValue(r.value, r.feed)} <span style={{ color: 'var(--muted)' }}>{meta(r.feed).unit}</span>
                  </td>
                  <td className="n" style={{ color: 'var(--muted)' }}>
                    {fmtFull(r.at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
