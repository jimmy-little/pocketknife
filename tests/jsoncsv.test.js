const assert = require('node:assert');
const { jsonToCsv, parseCsv } = require('../src/tools/csv');

const rows = (csv) => parseCsv(csv);

// flat array (unchanged behaviour)
assert.strictEqual(jsonToCsv('[{"a":1,"b":"x,y"}]'), 'a,b\n1,"x,y"');

// nested objects flatten to dotted columns
assert.deepStrictEqual(rows(jsonToCsv('[{"id":1,"p":{"n":"z","q":{"r":2}}}]')),
  [['id', 'p.n', 'p.q.r'], ['1', 'z', '2']]);

// GraphQL-style wrapper: records found, errors ignored
const gql = JSON.stringify({
  data: { cat: { name: 'A', terms: { totalCount: 2, edges: [
    { cursor: 'a', node: { id: 1, parent: { name: 'p' }, child: null } },
    { cursor: 'b', node: { id: 2, parent: null, child: null } }
  ] } } },
  errors: [{ message: 'x', path: ['a', 0], extensions: {} }]
});
assert.deepStrictEqual(rows(jsonToCsv(gql)), [
  ['cursor', 'node.id', 'node.parent.name', 'node.child'],
  ['a', '1', 'p', ''],
  ['b', '2', '', '']
]);

// single plain object without arrays -> one row
assert.deepStrictEqual(rows(jsonToCsv('{"a":1,"b":{"c":2}}')), [['a', 'b.c'], ['1', '2']]);

// \r in a field is quoted
assert.strictEqual(jsonToCsv('[{"a":"x\\ry"}]'), 'a\n"x\ry"');

assert.throws(() => jsonToCsv('[1,2]'));
console.log('jsoncsv tests passed');
