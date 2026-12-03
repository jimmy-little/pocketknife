const { el, copyToClipboard } = require('../util');
const { header } = require('../toolkit');

module.exports = {
  id: 'uuid',
  group: 'Text & Data',
  name: 'UUID Generator',
  desc: 'Generate random (v4) UUIDs, optionally wrapped in a prefix/suffix.',
  automation: {
    params: [
      { name: 'count', example: '50', desc: 'How many to generate (default 5, max 500)' },
      { name: 'prefix', example: 'urn:uuid:', desc: 'Text before each UUID (optional)' },
      { name: 'suffix', example: '.json', desc: 'Text after each UUID (optional)' }
    ]
  },
  render(panel) {
    header(panel, 'UUID Generator', this.desc);

    const prefix = el('input', { type: 'text', placeholder: 'e.g. urn:uuid:' });
    const suffix = el('input', { type: 'text', placeholder: 'e.g. .json' });
    const count = el('input', { type: 'text', value: '5', style: 'max-width:80px;' });
    const output = el('textarea', { class: 'readonly', readonly: 'true', style: 'min-height:220px;' });
    const status = el('span', { class: 'status' });

    function run() {
      const n = Math.max(1, Math.min(500, parseInt(count.value, 10) || 1));
      output.value = Array.from({ length: n }, () => prefix.value + crypto.randomUUID() + suffix.value).join('\n');
    }

    panel.appendChild(el('div', { class: 'row' }, [
      el('div', { class: 'col' }, [el('label', {}, 'Prefix'), prefix]),
      el('div', { class: 'col' }, [el('label', {}, 'Suffix'), suffix])
    ]));
    panel.appendChild(el('div', { class: 'toolbar' }, [
      el('label', { style: 'margin:0;' }, 'Count'),
      count,
      el('button', { onclick: run }, 'Generate'),
      el('button', { class: 'secondary', onclick: () => copyToClipboard(output.value, status) }, 'Copy all'),
      status
    ]));
    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'UUIDs'), output]));

    run();

    // Deep-link support (pocketknife://tool/uuid?count=50&prefix=...&suffix=...)
    panel.deepLinkRun = ({ count: n, prefix: p, suffix: s } = {}) => {
      if (n != null) count.value = n;
      if (p != null) prefix.value = p;
      if (s != null) suffix.value = s;
      run();
    };
  }
};
