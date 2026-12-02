# beengineer — Identidad gráfica

> **bee + engineer**: ingeniería aplicada a la colmena.
> Un dashboard de telemetría apícola (temperatura, humedad, peso, zumbido) sobre Adafruit IO.
> Estilo base: `data-terminal` — pantalla de monitoreo, no landing page.

---

## 1. Idea central

La colmena es un sistema de celdas. Cada celda guarda algo vivo; cada sensor
guarda una señal. La identidad trata los datos como panales:

- **La celda sellada** (ámbar) = sensor en línea.
- **La celda abierta** (gris, solo contorno) = sensor sin señal.
- **La miel** = el dato. Por eso el acento es ámbar `#f0b429` y todo lo
  seleccionado se marca con una línea de miel de 1 px.

La marca nunca decora: cada elemento visual afirma algo sobre el estado real
de la colmena.

**Tagline:** `Cada celda, una señal.`

---

## 2. Logotipo

Archivo fuente: `beengineer-mark.svg` (viewBox 24×24).

### Construcción

```
  ╭──────── hexágono exterior (trazo 1.4, ámbar) = el panal
  │
  │      ◆ celda central rellena = la abeja / la cría / el dato vivo
  │
  │   ◇  ◇  dos celdas pequeñas arriba (opacidad .55) = las obreras,
  │         los sensores alrededor del núcleo
```

El mark es un panal reducido a su lógica mínima: contorno + núcleo + satélites.
Funciona porque escala: a 17 px es el icono del rail; a 1024 px es portada.

### Versiones

| Archivo | Uso |
|---|---|
| `beengineer-mark.svg` | Fuente. Editar aquí, regenerar PNGs con `.taste-skill/make-logo.mjs` |
| `beengineer-mark-512.png` / `-1024.png` | Fondo transparente — oscuro o claro |
| `beengineer-mark-dark-512.png` | Sobre `--surface` `#131217`, para presentaciones |

### Reglas

- **Área de seguridad:** ≥ ½ celda interior alrededor del mark.
- **Tamaño mínimo:** 16 px en pantalla (por debajo el trazo de 1.4 se pierde).
- **Color:** siempre `--accent` sobre fondos oscuros. Sobre fondo claro puede
  usarse una tinta oscura `#171719` para el contorno manteniendo el núcleo ámbar.
- **No hacer:** no rellenar el hexágono exterior, no degradados, no sombras,
  no sustituir el ámbar por amarillo eléctrico, no rotar el hexágono
  (punta arriba/abajo, siempre flat-top).

### Wordmark

`beengineer` — Public Sans 600, minúsculas, tracking `-0.01em`.
En contexto de producto se compone como micro-label: `BEE​NGINEER` en
`--accent`, `12px`, mayúsculas, `letter-spacing .12em`, sobre el título.

---

## 3. Color

Un solo acento lleva todo el sistema. El resto es carbón y tinta.

### Base

| Token | Hex | Rol |
|---|---|---|
| `--ground` | `#171719` | Fondo de página |
| `--surface` | `#131217` | Tarjetas — *más oscuro* que el fondo |
| `--raised` | `#212023` | Skeletons, KPI seleccionado en móvil |
| `--border` | `#222224` | Bordes de módulos |
| `--rule` | `#1b1a1f` | Separadores de fila (aún más sutiles) |
| `--control` | `#3a3a3e` | Bordes de botones y celdas abiertas |

### Tinta

| Token | Hex | Rol |
|---|---|---|
| `--text` | `#ffffff` | Tinta principal |
| `--muted` | `#8a8c92` | Metadatos, labels, ejes |
| `--accent` | `#f0b429` | **Miel** — selección, marca, datos vivos, serie 1 |

### Semáforo (el par de pills es el estado "vivo")

| Token | Hex | Uso |
|---|---|---|
| `--positive` | `#44a282` / pill `#5fc39c` sobre `#1b2828` | En línea, todo en rango |
| `--negative` | `#e5566f` / pill sobre `#2c1a20` | Crítico, sin telemetría |
| `--warning` | `#d9a441` / pill `#f0b429` sobre `#2a2416` | Aviso apícola |
| neutral | `#bdbdc0` sobre `#212023` | Estado informativo |

### Gráficas

`--chart-1: #f0b429` (serie activa) · `--chart-2: #8a8c92` (comparación) ·
`--chart-3: #44a282` · `--chart-muted: #4a4a4e` (relleno) ·
`--chart-track: #2a2a2e` · `--grid: #2b2b2f` · ejes en `--muted`.

**Regla de oro:** el ámbar significa "seleccionado" o "vivo". Nunca se usa
como decoración libre ni para texto largo.

---

## 4. Tipografía

| Rol | Familia | Detalles |
|---|---|---|
| Texto y títulos | **Public Sans** | 600 títulos (`26px`, tracking `-0.01em`), 500 cuerpo, 400 meta |
| Cifras y datos | **JetBrains Mono** | `tabular-nums` obligatorio — las cifras apilan, es la cara del estilo |

### Escala

`--fs-title: 26` · `--fs-section: 20` · `--fs-kpi: 20` · `--fs-body: 13` · `--fs-small: 12`

- Toda lectura de sensor, hora y valor de tabla va en mono.
- `11px` solo para labels de navegación en la barra móvil.
- Micro-labels de marca (`BEE​NGINEER`, headers de sección) en mayúsculas
  con tracking `.12em` — es la única licencia tipográfica del sistema.

Carga en `client/index.html` vía Google Fonts (Public Sans 400/500/600,
JetBrains Mono 400/500).

---

## 5. Elementos firma

### La línea de miel (1 px)

Toda selección se marca con una línea `--accent` de 1 px tan ancha como su
etiqueta — nunca un relleno: KPI activo (`::after` bajo el label), opción
pulsada del segmented (`inset 0 -1px`), item activo del rail (14 px centrado),
`:focus-visible` (outline 1px). Es el equivalente a un hilo de miel marcando
el camino.

### El panal de estado

Elemento firma de `HiveStatus`: 4 celdas hexagonales en disposición de panal
(2 columnas desplazadas). Celda sellada = ámbar sólido con inicial en mono;
celda abierta = solo contorno `--control`. Es el logo convertido en
instrumento: un vistazo dice qué sensores están vivos.

### Pills de severidad

`crítica` (neg) · `aviso` (warn) · `nota`/`en línea` (neutral/pos).
Píldora `999px`, 22px de alto, siempre fondo apagado + tinta viva —
nunca fondo saturado.

### La tarjeta flotante

`--surface` sobre `--ground` con `--shadow: 0 12px 28px rgba(0,0,0,.2)`:
las tarjetas flotan por debajo del fondo, inversión deliberada del patrón
habitual. Radio `--radius-card: 6px`.

---

## 6. Retícula y geometría

- Grid de **12 columnas**, gutter `--gap: 24px`.
- Rail de iconos `56px` (desktop) → barra inferior fija `56px` (móvil ≤860px).
- Padding de tarjeta `--card-pad: 24px`; lienzo `--pad: 32px`.
- Filas `--row-height: 42px`; controles `34px` de alto, radio `999px`.
- Los hexágonos del sistema comparten la geometría del mark: flat-top,
  proporción viewBox 24.

## 7. Movimiento

Solo lo funcional, rápido y sin rebote:

- `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`
- Press `120ms` (`translateY(1px)`) · hover `150ms` · UI `200ms`
- Spinner de refresh a `1s` lineal; `prefers-reduced-motion` apaga todo.

## 8. Voz

Español, directo, honesto con los datos:

- "Sin señal · hace 15 d" en vez de suavizar la falta de telemetría.
- "Restaurar la telemetría" como recomendación crítica: si no hay datos,
  eso *es* la noticia.
- Recomendaciones apícolas con umbrales declarados ("33–36 °C"), nunca
  alarmismo sin número.

## 9. Aplicación

| Pieza | Dónde |
|---|---|
| Dashboard Overview | KPIs-tabs, gráfica, panal, lecturas, recomendaciones |
| Icono de rail / app | `beengineer-mark` a 17–26 px |
| Favicon / social | `beengineer-mark-512.png` |
| Tarjeta de campo (impreso) | mark + `COLMENA 01` + JetBrains Mono para datos |

## 10. Assets en esta carpeta

```
brand/
├── BRAND.md                        ← esta guía
├── beengineer-mark.svg             ← fuente vectorial
├── beengineer-mark-512.png         ← transparente
├── beengineer-mark-1024.png        ← transparente
├── beengineer-mark-dark-512.png    ← sobre --surface
├── brand-board.html                ← tablero de identidad (ver/editar)
└── beengineer-brandboard.png       ← captura del tablero
```

Regenerar PNGs del logo: `node .taste-skill/make-logo.mjs`
Regenerar el tablero: `node .taste-skill/make-brandboard.mjs`
