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

`.env` (no se commitea):

```
AIO_USERNAME=...
AIO_KEY=aio_...
PORT=4000
```

La AIO key vive solo en el servidor: el frontend consume `/api/*`, nunca llama a Adafruit directamente.

## GitHub Pages (hosting estático)

El repo incluye `.github/workflows/deploy.yml` que compila el frontend y lo
publica en Pages en cada push a `main`.

1. Repo → **Settings → Pages → Source: "GitHub Actions"**
2. Push a `main` — la app queda en `https://<usuario>.github.io/beengineerdash/`

En modo estático no hay servidor: el frontend detecta que `/api` no responde
y habla directo con Adafruit IO (`client/src/api.js`). Dos caminos para la key:

- **Recomendado — feeds públicos**: marca los feeds como públicos en Adafruit
  IO y el sitio funciona sin clave alguna (lectura solamente).
- **Feeds privados**: la página muestra una pantalla de conexión; cada visitante
  pega su AIO key y se guarda solo en su `localStorage`. Alternativamente puedes
  hornearla en el bundle con un repo secret `AIO_KEY` + `VITE_AIO_KEY: ${{ secrets.AIO_KEY }}`
  en el workflow — **ojo**: quedaría visible en el JS público y la key de Adafruit
  es de lectura **y escritura**.

## Estructura

- `server/index.js` — proxy a Adafruit IO con caché en memoria (feeds 15 s, charts 60 s, actividad 30 s)
- `client/` — app React (Vite). `src/feedMeta.js` tiene nombres/unidades/decimales por feed; edítalo si agregas sensores.
- `client/src/charts.js` — helper de gráficas SVG (tasteskill)

Feeds actuales: `temperatura`, `humedad`, `peso`, `sonido`.
