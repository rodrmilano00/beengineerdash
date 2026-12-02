const AIO_USER = import.meta.env.VITE_AIO_USERNAME || 'rodrmilano00';
const AIO_BASE = `https://io.adafruit.com/api/v2/${AIO_USER}`;
const KEY_STORE = 'beengineer.aio.key';

/* Two modes: 'proxy' when server/index.js (or the Vite dev proxy) answers /api,
   'direct' on static hosts like GitHub Pages — the browser talks to Adafruit IO.
   In direct mode the key comes from VITE_AIO_KEY (build time) or localStorage
   (entered in the key gate); public feeds need no key at all. */
let mode = null;
export const isDirect = () => mode === 'direct';
export const getAioKey = () =>
  import.meta.env.VITE_AIO_KEY || localStorage.getItem(KEY_STORE) || '';
export const setAioKey = (k) => localStorage.setItem(KEY_STORE, k.trim());
export const clearAioKey = () => localStorage.removeItem(KEY_STORE);

const request = async (url, init) => {
  const res = await fetch(url, init);
  if (!res.ok) {
    const err = new Error(`API ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
};

const direct = (pathname) =>
  request(`${AIO_BASE}${pathname}`, {
    headers: {
      Accept: 'application/json',
      ...(getAioKey() ? { 'X-AIO-Key': getAioKey() } : {}),
    },
  });

const memo = new Map();
const cached = (key, ttlMs, fn) => {
  const hit = memo.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = fn();
  memo.set(key, { until: Date.now() + ttlMs, value });
  return value;
};

const publicFeed = (f) => ({
  key: f.key,
  name: f.name,
  lastValue: f.last_value,
  status: f.status,
  updatedAt: f.updated_at,
  createdAt: f.created_at,
  group: f.group?.key ?? null,
  statusChanges: (f.feed_status_changes ?? []).map((c) => ({
    from: c.from_status,
    to: c.to_status,
    at: c.created_at,
  })),
});

const ensureMode = async () => {
  if (mode) return mode;
  try {
    await request('/api/feeds');
    mode = 'proxy';
  } catch {
    mode = 'direct';
  }
  return mode;
};

const fetchFeeds = () =>
  cached('feeds', 15_000, () =>
    direct('/feeds').then((feeds) => feeds.filter((f) => f.enabled !== false).map(publicFeed))
  );

export const getFeeds = async () => {
  if ((await ensureMode()) === 'proxy') return request('/api/feeds');
  return fetchFeeds();
};

export const getChart = async (key, hours) => {
  if ((await ensureMode()) === 'proxy')
    return request(`/api/feeds/${key}/chart?hours=${hours}`);
  const raw = await cached(`chart:${key}:${hours}`, 60_000, () =>
    direct(`/feeds/${key}/data/chart?hours=${hours}`)
  );
  const points = (raw.data ?? []).map(([t, v]) => ({ t, v: Number(v) }));
  return { feed: raw.feed?.key ?? key, hours, points };
};

export const getData = async (key, limit = 50) => {
  if ((await ensureMode()) === 'proxy')
    return request(`/api/feeds/${key}/data?limit=${limit}`);
  const raw = await cached(`data:${key}:${limit}`, 30_000, () =>
    direct(`/feeds/${key}/data?limit=${limit}`)
  );
  return raw.map((d) => ({
    value: d.value,
    at: d.created_at,
    epoch: d.created_epoch,
    feed: d.feed_key,
  }));
};

export const getActivity = async () => {
  if ((await ensureMode()) === 'proxy') return request('/api/activity');
  const feeds = await fetchFeeds();
  const perFeed = await Promise.all(
    feeds.map((f) =>
      cached(`activity:${f.key}`, 30_000, () =>
        direct(`/feeds/${f.key}/data?limit=8`).then((rows) =>
          rows.map((d) => ({
            feed: f.key,
            value: d.value,
            at: d.created_at,
            epoch: d.created_epoch,
          }))
        )
      ).catch(() => [])
    )
  );
  return perFeed.flat().sort((a, b) => b.epoch - a.epoch).slice(0, 14);
};
