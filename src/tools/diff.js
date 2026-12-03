const { diffLines } = require('diff');
const { el } = require('../util');
const { header } = require('../toolkit');

function toLines(value) {
  const lines = value.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

// Pairs up adjacent removed/added blocks so they line up row-by-row,
// the way GitHub's split diff view does; unmatched lines on the shorter
// side get an empty filler cell instead of a line.
function buildSideBySide(a, b) {
  const parts = diffLines(a, b);
  const rows = [];
  let i = 0;

  while (i < parts.length) {
    const part = parts[i];

    if (!part.added && !part.removed) {
      toLines(part.value).forEach((line) => {
        rows.push({ left: line, leftType: 'same', right: line, rightType: 'same' });
      });
      i += 1;
      continue;
    }

    let removedLines = [];
    let addedLines = [];

    if (part.removed) {
      removedLines = toLines(part.value);
      i += 1;
      if (parts[i] && parts[i].added) {
        addedLines = toLines(parts[i].value);
        i += 1;
      }
    } else {
      addedLines = toLines(part.value);
      i += 1;
    }

    const max = Math.max(removedLines.length, addedLines.length);
    for (let r = 0; r < max; r++) {
      const l = removedLines[r];
      const rr = addedLines[r];
      rows.push({
        left: l !== undefined ? l : '',
        leftType: l !== undefined ? 'del' : 'empty',
        right: rr !== undefined ? rr : '',
        rightType: rr !== undefined ? 'add' : 'empty'
      });
    }
  }

  return rows;
}

function renderSideBySide(rows) {
  const container = el('div', { class: 'diff-sxs' });
  rows.forEach((row) => {
    container.appendChild(el('div', { class: 'diff-sxs-row' }, [
      el('div', { class: `diff-sxs-cell left ${row.leftType}` }, row.left || ' '),
      el('div', { class: `diff-sxs-cell right ${row.rightType}` }, row.right || ' ')
    ]));
  });
  return container;
}

module.exports = {
  id: 'diff',
  group: 'Text & Data',
  name: 'Text Diff',
  desc: 'Compare two blocks of text side by side, git style.',
  render(panel) {
    header(panel, 'Text Diff', this.desc);

    const left = el('textarea', { placeholder: 'Original text' });
    const right = el('textarea', { placeholder: 'Changed text' });
    const resultWrap = el('div', {
      class: 'diff-sxs-wrap',
      style: 'border:1px solid var(--border);border-radius:6px;overflow:auto;min-height:160px;flex:1;background:var(--bg);'
    });
    const status = el('span', { class: 'status' });

    function run() {
      const rows = buildSideBySide(left.value, right.value);
      resultWrap.innerHTML = '';
      resultWrap.appendChild(renderSideBySide(rows));
      const added = rows.filter((r) => r.rightType === 'add').length;
      const removed = rows.filter((r) => r.leftType === 'del').length;
      status.textContent = `+${added} / -${removed} line(s)`;
      status.className = 'status ok';
    }

    panel.appendChild(el('div', { class: 'toolbar' }, [
      el('button', { onclick: run }, 'Compare'),
      status
    ]));
    panel.appendChild(el('div', { class: 'row' }, [
      el('div', { class: 'col' }, [el('label', {}, 'Original'), left]),
      el('div', { class: 'col' }, [el('label', {}, 'Changed'), right])
    ]));
    panel.appendChild(el('label', {}, 'Diff'));
    panel.appendChild(resultWrap);

    left.focus();
  }
};
