const { el, copyToClipboard } = require('../util');
const { header } = require('../toolkit');

function words(input) {
  return input
    .trim()
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/[\s_\-]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

const CONVERTERS = {
  'camelCase': (ws) => ws.map((w, i) => i === 0 ? w : w[0].toUpperCase() + w.slice(1)).join(''),
  'PascalCase': (ws) => ws.map((w) => w[0].toUpperCase() + w.slice(1)).join(''),
  'snake_case': (ws) => ws.join('_'),
  'kebab-case': (ws) => ws.join('-'),
  'CONSTANT_CASE': (ws) => ws.map((w) => w.toUpperCase()).join('_'),
  'Title Case': (ws) => ws.map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
  'Sentence case': (ws) => { const s = ws.join(' '); return s ? s[0].toUpperCase() + s.slice(1) : s; },
  'lower case': (ws) => ws.join(' '),
  'UPPER CASE': (ws) => ws.join(' ').toUpperCase()
};

module.exports = {
  id: 'case',
  group: 'Text & Data',
  name: 'Case Converter',
  desc: 'Convert text between common identifier and sentence cases.',
  render(panel) {
    header(panel, 'Case Converter', this.desc);

    const input = el('textarea', { placeholder: 'some example text' });
    const list = el('div', { class: 'result-list' });

    function run() {
      const ws = words(input.value);
      list.innerHTML = '';
      Object.entries(CONVERTERS).forEach(([label, fn]) => {
        const value = ws.length ? fn(ws) : '';
        list.appendChild(el('div', { class: 'result-row' }, [
          el('span', { class: 'label' }, label),
          el('span', { class: 'value' }, value),
          el('button', { class: 'secondary', onclick: () => copyToClipboard(value) }, 'Copy')
        ]));
      });
    }

    input.addEventListener('input', run);

    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'Input'), input]));
    panel.appendChild(el('label', { style: 'margin-top:14px;display:block;' }, 'Conversions'));
    panel.appendChild(list);

    run();
    input.focus();
  }
};
