import { useCallback, useEffect, useState } from 'react';
import { getFeeds, isDirect, setAioKey } from './api.js';
import { FEED_ORDER } from './feedMeta.js';
import Rail from './components/Rail.jsx';
import BeeMark from './components/BeeMark.jsx';
import KeyGate from './components/KeyGate.jsx';
import Overview from './views/Overview.jsx';
import Sensores from './views/Sensores.jsx';
import Alertas from './views/Alertas.jsx';
import Exportar from './views/Exportar.jsx';

const sortFeeds = (feeds) =>
  [...feeds].sort(
    (a, b) => (FEED_ORDER.indexOf(a.key) + 1 || 99) - (FEED_ORDER.indexOf(b.key) + 1 || 99)
  );

export default function App() {
  const [view, setView] = useState('colmena');
  const [feeds, setFeeds] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [tick, setTick] = useState(0);
  const [stamp, setStamp] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [needKey, setNeedKey] = useState(false);

  const load = useCallback((quiet = false) => {
    if (!quiet) setRefreshing(true);
    getFeeds()
      .then((rows) => {
        // Direct mode on a private account answers 200 with an empty list —
        // that means "show me a key", not "you have no feeds".
        if (rows.length === 0 && isDirect()) {
          setNeedKey(true);
          return;
        }
        const sorted = sortFeeds(rows);
        setFeeds(sorted);
        setSelected(
          (s) =>
            s ??
            sorted.reduce((best, f) =>
              new Date(f.updatedAt) > new Date(best?.updatedAt ?? 0) ? f : best
            , null)?.key ??
            sorted[0]?.key ??
            null
        );
        setStamp(new Date());
        setNow(Date.now());
        setError(null);
      })
      .catch((e) => {
        if ((e.status === 401 || e.status === 403) && isDirect()) setNeedKey(true);
        else setError(e.message);
      })
      .finally(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(() => load(true), 30_000);
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [load]);

  const refresh = () => {
    setTick((t) => t + 1);
    load();
  };

  const openFeed = (key) => {
    setSelected(key);
    setView('colmena');
  };

  return (
    <div className="app">
      <div className="phone-bar">
        <BeeMark size={20} />
        <span className="product">beengineer</span>
      </div>
      <Rail view={view} onNavigate={setView} onRefresh={refresh} />
      <main className="canvas">
        {needKey ? (
          <KeyGate
            onSubmit={(k) => {
              setAioKey(k);
              setNeedKey(false);
              setError(null);
              load();
            }}
          />
        ) : (
          <>
        {view === 'colmena' && (
          <Overview
            feeds={feeds}
            selected={selected}
            onSelect={setSelected}
            now={now}
            stamp={stamp}
            refreshing={refreshing}
            onRefresh={refresh}
            onViewAlerts={() => setView('alertas')}
            onViewSensores={() => setView('sensores')}
            tick={tick}
          />
        )}
        {view === 'sensores' && <Sensores feeds={feeds} now={now} onOpenFeed={openFeed} />}
        {view === 'alertas' && <Alertas feeds={feeds} now={now} />}
        {view === 'exportar' && <Exportar feeds={feeds} />}
        {error && (
          <p className="meta" role="alert" style={{ marginTop: 'var(--gap)' }}>
            {error === 'Failed to fetch'
              ? 'No hay conexión con el servidor local (server/index.js).'
              : `Error de la API: ${error}`}
          </p>
        )}
          </>
        )}
      </main>
    </div>
  );
}
