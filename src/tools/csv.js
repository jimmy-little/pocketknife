function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const len = text.length;

  while (i < len) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i += 1; continue;
      }
      field += c; i += 1; continue;
    }
    if (c === '"') { inQuotes = true; i += 1; continue; }
    if (c === ',') { row.push(field); field = ''; i += 1; continue; }
    if (c === '\r') { i += 1; continue; }
    if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; i += 1; continue; }
    field += c; i += 1;
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

function escapeCsvField(value) {
  const str = String(value);
  if (/[",\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
  return str;
}

function stringifyCell(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function csvToJson(text) {
  const rows = parseCsv(text.trim());
  if (rows.length === 0) return '[]';
  const [header, ...data] = rows;
  const objects = data.map((row) => {
    const obj = {};
    header.forEach((key, i) => { obj[key] = row[i] !== undefined ? row[i] : ''; });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}

function jsonToCsv(text) {
  const parsed = JSON.parse(text);
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  if (arr.length === 0) return '';
  if (arr.some((item) => typeof item !== 'object' || item === null || Array.isArray(item))) {
    throw new Error('Expected a JSON array of objects');
  }

  const columns = [];
  const seen = new Set();
  arr.forEach((obj) => Object.keys(obj).forEach((key) => {
    if (!seen.has(key)) { seen.add(key); columns.push(key); }
  }));

  const lines = [columns.map(escapeCsvField).join(',')];
  arr.forEach((obj) => {
    lines.push(columns.map((col) => escapeCsvField(stringifyCell(obj[col]))).join(','));
  });
  return lines.join('\n');
}

module.exports = { parseCsv, csvToJson, jsonToCsv };
