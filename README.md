# beengineer · Colmena

Dashboard de monitoreo de colmena (IoT) sobre Adafruit IO — Node.js + Express + React + Vite.

## Desarrollo

```bash
npm install
npm run dev
```

- Web (Vite, HMR): http://localhost:5173 — proxy de `/api` → :4000
- API (Express): http://localhost:4000

Si ves `EADDRINUSE`, ya hay una instancia corriendo: cierra la otra terminal o mata el proceso del puerto.

## Producción

```bash
npm run build   # genera dist/
npm start       # Express sirve dist/ + /api en http://localhost:4000
```

## Configuración

`.env` (no se commitea, ver `.env.example`):

```
AIO_USERNAME=...
AIO_KEY=aio_...
PORT=4000
```

La AIO key vive solo en el servidor: el frontend consume `/api/*`, nunca llama a Adafruit directamente.

## Estructura

- `server/index.js` — proxy a Adafruit IO con caché en memoria (feeds 15 s, charts 60 s, actividad 30 s)
- `client/` — app React (Vite). `src/feedMeta.js` tiene nombres/unidades/decimales por feed; edítalo si agregas sensores.
- `client/src/charts.js` — helper de gráficas SVG (tasteskill)

Feeds actuales: `temperatura`, `humedad`, `peso`, `sonido`.
