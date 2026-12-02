import { meta, isLive, timeAgo } from './feedMeta.js';

const SEV = { neg: 0, warn: 1, pos: 2 };
const SEV_LABEL = { neg: 'crítica', warn: 'aviso', pos: 'nota' };
export const sevLabel = (s) => SEV_LABEL[s] ?? s;

/*
  Reglas apícolas sobre la última lectura de cada feed.
  Un sensor solo informa si reportó en las últimas 24 h; un valor viejo no
  debe gatillar consejos de colmena — la falta de telemetría es la alerta.
*/
export function buildRecommendations(feeds, now = Date.now()) {
  const recs = [];
  const list = feeds ?? [];

  const stale = list.filter((f) => !isLive(f, now));
  for (const f of stale) {
    recs.push({
      sev: 'warn',
      feed: f.key,
      title: `Revisar el nodo de ${meta(f.key).label.toLowerCase()}`,
      detail: `Sin señal ${timeAgo(f.updatedAt, now)} — comprueba batería, alimentación y conexión del sensor.`,
    });
  }

  const read = (key) => {
    const f = list.find((x) => x.key === key);
    if (!f || !isLive(f, now)) return null;
    const v = Number(f.lastValue);
    return Number.isFinite(v) ? v : null;
  };

  const temp = read('temperatura');
  if (temp != null) {
    if (temp < 32)
      recs.push({
        sev: 'neg',
        feed: 'temperatura',
        title: 'Colonia fría: reforzar la colmena',
        detail: `${temp} °C está bajo el rango de cría (33–36 °C). Revisa la fuerza poblacional, el aislamiento y la postura de la reina.`,
      });
    else if (temp < 33)
      recs.push({
        sev: 'warn',
        feed: 'temperatura',
        title: 'Temperatura de cría ligeramente baja',
        detail: `${temp} °C está apenas por debajo de lo ideal (33–36 °C). Vigila que la postura no se detenga.`,
      });
    else if (temp > 38)
      recs.push({
        sev: 'neg',
        feed: 'temperatura',
        title: 'Estrés térmico en la colmena',
        detail: `${temp} °C supera el rango de cría (33–36 °C). Da sombra al techo, mejora la ventilación y acerca agua.`,
      });
    else if (temp > 36)
      recs.push({
        sev: 'warn',
        feed: 'temperatura',
        title: 'Temperatura interior alta',
        detail: `${temp} °C está sobre el rango de cría (33–36 °C). Abre un poco la ventilación si sigue subiendo.`,
      });
  }

  const hum = read('humedad');
  if (hum != null) {
    if (hum > 70)
      recs.push({
        sev: 'warn',
        feed: 'humedad',
        title: 'Humedad alta dentro de la colmena',
        detail: `${hum}% favorece moho y condensación. Revisa que la piquera y la ventilación no estén obstruidas.`,
      });
    else if (hum < 40)
      recs.push({
        sev: 'warn',
        feed: 'humedad',
        title: 'Ambiente seco',
        detail: `${hum}% es bajo para la colmena. Coloca una fuente de agua cerca del apiario.`,
      });
  }

  const peso = read('peso');
  if (peso != null && Math.abs(peso) < 0.05)
    recs.push({
      sev: 'warn',
      feed: 'peso',
      title: 'Calibrar la báscula',
      detail: `La lectura es ~${peso} kg. Calibra la celda de carga para poder estimar las reservas de miel.`,
    });

  const sonido = read('sonido');
  if (sonido != null) {
    if (sonido > 85)
      recs.push({
        sev: 'warn',
        feed: 'sonido',
        title: 'Zumbido elevado',
        detail: `${sonido} dB sugiere agitación: revisa espacio disponible, calor y señales de preenjambrazón.`,
      });
    else if (sonido < 30)
      recs.push({
        sev: 'warn',
        feed: 'sonido',
        title: 'Zumbido muy bajo',
        detail: `${sonido} dB puede indicar colonia débil o sin reina. Abre y confirma postura reciente.`,
      });
  }

  if (stale.length === list.length && list.length) {
    recs.push({
      sev: 'neg',
      feed: null,
      title: 'Restaurar la telemetría',
      detail:
        'Ningún sensor reporta en las últimas 24 h: sin datos recientes no es posible evaluar el estado de la colmena.',
    });
  }

  if (!recs.length && list.length) {
    recs.push({
      sev: 'pos',
      feed: null,
      title: 'Todo en rango',
      detail:
        'Temperatura, humedad, peso y zumbido dentro de lo normal. Sigue con la revisión rutinaria de cuadros.',
    });
  }

  return recs.sort((a, b) => SEV[a.sev] - SEV[b.sev]);
}
