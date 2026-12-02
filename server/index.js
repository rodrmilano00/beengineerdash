import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile();
} catch {
  // .env is optional; env vars may come from the shell
}

const USER = process.env.AIO_USERNAME;
const KEY = process.env.AIO_KEY;
const PORT = Number(process.env.PORT) || 4000;

if (!USER || !KEY) {
  console.error('Faltan AIO_USERNAME o AIO_KEY en el entorno (.env)');
  process.exit(1);
}

const BASE = `https://io.adafruit.com/api/v2/${USER}`;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

/* Adafruit IO free tier has modest rate limits, so every upstream response is
   cached briefly. The frontend polls often; Adafruit only gets hit per TTL. */
const cache = new Map();
async function cached(key, ttlMs, fn) {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = await fn();
  cache.set(key, { until: Date.now() + ttlMs, value });
  return value;
}

async function aio(pathname) {
  const res = await fetch(`${BASE}${pathname}`, {
    headers: { 'X-AIO-Key': KEY, Accept: 'application/json' },
  });
  if (!res.ok) {
    const err = new Error(`Adafruit IO respondió ${res.status}`);
    err.status = res.status === 429 ? 429 : 502;
    throw err;
  }
  return res.json();
}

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

app.get('/api/feeds', async (_req, res, next) => {
  try {
    const feeds = await cached('feeds', 15_000, () => aio('/feeds'));
    res.json(feeds.filter((f) => f.enabled !== false).map(publicFeed));
  } catch (e) {
    next(e);
  }
});

app.get('/api/feeds/:key/chart', async (req, res, next) => {
  try {
    const hours = Math.min(Math.max(Number(req.query.hours) || 24, 1), 2160);
    const raw = await cached(`chart:${req.params.key}:${hours}`, 60_000, () =>
      aio(`/feeds/${req.params.key}/data/chart?hours=${hours}`)
    );
    const points = (raw.data ?? []).map(([t, v]) => ({ t, v: Number(v) }));
    res.json({ feed: raw.feed?.key ?? req.params.key, hours, points });
  } catch (e) {
    next(e);
  }
});

app.get('/api/feeds/:key/data', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 1000);
    const raw = await cached(`data:${req.params.key}:${limit}`, 30_000, () =>
      aio(`/feeds/${req.params.key}/data?limit=${limit}`)
    );
    res.json(
      raw.map((d) => ({
        value: d.value,
        at: d.created_at,
        epoch: d.created_epoch,
        feed: d.feed_key,
      }))
    );
  } catch (e) {
    next(e);
  }
});

/* Latest points across every feed, merged into one timeline for the activity table. */
app.get('/api/activity', async (_req, res, next) => {
  try {
    const feeds = await cached('feeds', 15_000, () => aio('/feeds'));
    const perFeed = await Promise.all(
      feeds.map((f) =>
        cached(`activity:${f.key}`, 30_000, () =>
          aio(`/feeds/${f.key}/data?limit=8`).then((rows) =>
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
    const merged = perFeed.flat().sort((a, b) => b.epoch - a.epoch).slice(0, 14);
    res.json(merged);
  } catch (e) {
    next(e);
  }
});

/* Production: serve the Vite build so one process is enough. */
const dist = path.join(__dirname, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(PORT, () => console.log(`beengineer api → http://localhost:${PORT}`));
