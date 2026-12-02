/*
  Serializadores de lecturas a formatos importables por bases de datos.
  rows: [{ feed, value, at, epoch }] — mismo shape que getData()/getActivity().
*/

const typed = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== '' ? n : String(v);
};

const doc = (r) => ({
  feed: r.feed,
  value: typed(r.value),
  at: r.at,
  epoch: Number(r.epoch),
});

const esc = (s) => String(s).replace(/'/g, "''");

export const FORMATS = {
  csv: {
    label: 'CSV',
    ext: 'csv',
    mime: 'text/csv',
    hint: 'Excel, pandas, import genérico',
  },
  sql: {
    label: 'SQL',
    ext: 'sql',
    mime: 'application/sql',
    hint: 'SQLite / MySQL / PostgreSQL',
  },
  json: {
    label: 'JSON',
    ext: 'json',
    mime: 'application/json',
    hint: 'Array de documentos — mongoimport, CouchDB',
  },
  ndjson: {
    label: 'NDJSON',
    ext: 'ndjson',
    mime: 'application/x-ndjson',
    hint: 'Un doc por línea — carga masiva',
  },
};

export const toCSV = (rows) => {
  const cell = (v) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    'feed,value,epoch,at',
    ...rows.map((r) => [r.feed, r.value, r.epoch, r.at].map(cell).join(',')),
  ].join('\n');
};

export const toJSON = (rows) => JSON.stringify(rows.map(doc), null, 2) + '\n';

export const toNDJSON = (rows) => rows.map((r) => JSON.stringify(doc(r))).join('\n') + '\n';

export const toSQL = (rows) => {
  const values = rows
    .map(
      (r) =>
        `  ('${esc(r.feed)}', '${esc(r.value)}', ${Number(r.epoch) || 'NULL'}, '${esc(r.at)}')`
    )
    .join(',\n');
  return `-- beengineer · export ${new Date().toISOString()}
CREATE TABLE IF NOT EXISTS lecturas (
  feed  TEXT NOT NULL,
  valor TEXT,
  epoch INTEGER,
  ts    TEXT
);

INSERT INTO lecturas (feed, valor, epoch, ts) VALUES
${values || '  (NULL, NULL, NULL, NULL)'};
`;
};

export const generate = (format, rows) =>
  ({ csv: toCSV, sql: toSQL, json: toJSON, ndjson: toNDJSON }[format]?.(rows) ?? '');

export const download = (format, rows, scope) => {
  const f = FORMATS[format];
  const day = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([generate(format, rows)], { type: f.mime }));
  a.download = `beengineer-${scope}-${day}.${f.ext}`;
  a.click();
  URL.revokeObjectURL(a.href);
};
