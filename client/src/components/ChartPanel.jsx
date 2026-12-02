import { useEffect, useRef, useState } from 'react';
import { getChart } from '../api.js';
import { meta, fmtDay, fmtClock } from '../feedMeta.js';

const RANGES = [
  { hours: 24, label: '24 h' },
  { hours: 168, label: '7 d' },
  { hours: 720, label: '30 d' },
];

export default function ChartPanel({ feed }) {
  const [hours, setHours] = useState(168);
  const [state, setState] = useState({ status: 'loading', points: [], hours });
  const el = useRef(null);
  const m = meta(feed?.key ?? '');

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading' }));
    getChart(feed.key, hours)
      .then((r) => !cancelled && setState({ status: 'ok', points: r.points, hours }))
      .catch(() => !cancelled && setState({ status: 'error', points: [], hours }));
    const t = setInterval(() => {
      getChart(feed.key, hours)
        .then((r) => !cancelled && setState({ status: 'ok', points: r.points, hours }))
        .catch(() => {});
    }, 60_000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [feed.key, hours]);

  useEffect(() => {
    if (!el.current) return;
    el.current.replaceChildren();
    if (state.status !== 'ok' || !state.points.length) return;
    let { points } = state;
    // a single reading is drawn as the flat segment it is
    if (points.length === 1) points = [points[0], { ...points[0], t: points[0].t }];
    let prevDay = null;
    const labels = points.map((p) => {
      const day = fmtDay(p.t);
      if (day !== prevDay) {
        prevDay = day;
        return day;
      }
      return fmtClock(p.t);
    });
    const step = Math.max(1, Math.ceil(points.length / 6));
    const xAt = [];
    for (let i = 0; i < points.length; i += step) xAt.push(i);
    const opts = {
      labels,
      series: [{ name: m.label, values: points.map((p) => p.v) }],
      format: (v) => `${v} ${m.unit}`,
      xAt,
      endLabel: true,
    };
    if (feed.key === 'temperatura') {
      opts.reference = { value: 33, label: 'cría ideal ≥33 °C' };
      opts.yTicks = undefined;
    }
    window.Charts.line(el.current, opts);
  }, [state, feed.key, m.label, m.unit]);

  return (
    <section className="panel" style={{ gridColumn: 'span 8' }} aria-label={`Historial de ${m.label}`}>
      <header>
        <h2>{m.label}</h2>
        <div className="segmented" role="group" aria-label="Rango de tiempo">
          {RANGES.map((r) => (
            <button
              type="button"
              key={r.hours}
              aria-pressed={hours === r.hours}
              onClick={() => setHours(r.hours)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>
      {state.status === 'error' && (
        <div className="empty">No se pudo cargar el historial. Reintenta en un momento.</div>
      )}
      {state.status === 'ok' && state.points.length === 0 && (
        <div className="empty">Sin lecturas en este periodo.</div>
      )}
      {state.status === 'loading' && state.points.length === 0 && (
        <div className="skeleton" style={{ height: 220 }} />
      )}
      <div className="chart" ref={el} />
    </section>
  );
}
