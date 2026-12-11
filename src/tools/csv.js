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
  if (/[",\r\n]/.test(str)) return '"' + str.replace(/"/g, '""') + '"';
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

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// Flatten nested objects into dotted keys: {a:{b:1}} -> {'a.b': 1}.
// Arrays and empty objects are kept as values (stringified later).
function flattenObject(obj, prefix = '', out = {}) {
  Object.keys(obj).forEach((key) => {
    const path = prefix ? prefix + '.' + key : key;
    const value = obj[key];
    if (isPlainObject(value) && Object.keys(value).length > 0) flattenObject(value, path, out);
    else out[path] = value;
  });
  return out;
}

// For a wrapper object (e.g. a GraphQL response), find the array of objects
// that most likely holds the records: the longest one, shallowest on ties.
// Top-level "errors" is skipped; it is metadata, not records.
function findRecordsArray(root) {
  let best = null;
  (function walk(node, depth) {
    if (Array.isArray(node)) {
      if (node.length > 0 && node.every(isPlainObject)) {
        if (!best || node.length > best.arr.length || (node.length === best.arr.length && depth < best.depth)) {
          best = { arr: node, depth };
        }
      }
      return;
    }
    if (isPlainObject(node)) {
      Object.keys(node).forEach((k) => {
        if (depth === 0 && k === 'errors') return;
        walk(node[k], depth + 1);
      });
    }
  })(root, 0);
  return best && best.arr;
}

function jsonToCsv(text) {
  const parsed = JSON.parse(text);
  let arr;
  if (Array.isArray(parsed)) arr = parsed;
  else if (isPlainObject(parsed)) arr = findRecordsArray(parsed) || [parsed];
  else throw new Error('Expected a JSON array of objects');
  if (arr.length === 0) return '';
  if (!arr.every(isPlainObject)) {
    throw new Error('Expected a JSON array of objects');
  }

  const rows = arr.map((obj) => flattenObject(obj));
  const columns = [];
  const seen = new Set();
  rows.forEach((row) => Object.keys(row).forEach((key) => {
    if (!seen.has(key)) { seen.add(key); columns.push(key); }
  }));

  // A null/empty value for an object that is populated in other rows (e.g.
  // parent: null) would add a stray "parent" column beside "parent.name": drop it.
  const cols = columns.filter((c) => !columns.some((o) => o.startsWith(c + '.')));

  const lines = [cols.map(escapeCsvField).join(',')];
  rows.forEach((row) => {
    lines.push(cols.map((col) => escapeCsvField(stringifyCell(row[col]))).join(','));
  });
  return lines.join('\n');
}

module.exports = { parseCsv, csvToJson, jsonToCsv };
