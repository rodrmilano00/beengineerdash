export const FEED_META = {
  temperatura: { label: 'Temperatura', short: 'T', unit: '°C', decimals: 1 },
  humedad: { label: 'Humedad', short: 'H', unit: '%', decimals: 1 },
  peso: { label: 'Peso', short: 'P', unit: 'kg', decimals: 3 },
  sonido: { label: 'Zumbido', short: 'Z', unit: 'dB', decimals: 1 },
};

export const FEED_ORDER = ['temperatura', 'humedad', 'peso', 'sonido'];

export const meta = (key) =>
  FEED_META[key] ?? { label: key, short: key.slice(0, 1).toUpperCase(), unit: '', decimals: 1 };

const num = (d) =>
  new Intl.NumberFormat('es', { minimumFractionDigits: d, maximumFractionDigits: d });

export function formatValue(value, key) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return num(meta(key).decimals).format(n);
}

/** A feed counts as live when it reported within the last 24 h. */
export function isLive(feed, now = Date.now()) {
  return Boolean(feed.updatedAt) && now - new Date(feed.updatedAt).getTime() < 24 * 3600e3;
}

export function timeAgo(iso, now = Date.now()) {
  if (!iso) return '—';
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 90) return `hace ${Math.max(1, Math.floor(s))} s`;
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  return `hace ${Math.floor(s / 86400)} d`;
}

const DAY = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });
const CLOCK = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false });
const FULL = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export const fmtDay = (iso) => DAY.format(new Date(iso)).replace('.', '');
export const fmtClock = (iso) => CLOCK.format(new Date(iso));
export const fmtFull = (iso) => FULL.format(new Date(iso)).replace('.', '');
export const fmtStamp = (d = new Date()) =>
  FULL.format(d).replace('.', '');

/** Status changes reported by Adafruit + computed staleness, newest first. */
export function buildAlerts(feeds, now = Date.now()) {
  const alerts = (feeds ?? []).flatMap((f) => {
    const list = (f.statusChanges ?? []).map((c) => ({
      sev: c.to === 'offline' ? 'neg' : 'warn',
      to: c.to,
      text: `${meta(f.key).label} pasó a ${c.to === 'offline' ? 'sin señal' : 'en línea'}`,
      feed: f.key,
      at: c.at,
    }));
    if (!isLive(f, now)) {
      list.push({
        sev: 'warn',
        to: 'offline',
        text: `${meta(f.key).label} lleva más de 24 h sin reportar`,
        feed: f.key,
        at: f.updatedAt,
      });
    }
    return list;
  });
  return alerts.sort((a, b) => new Date(b.at) - new Date(a.at));
}
