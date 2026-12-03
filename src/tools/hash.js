const md5 = require('blueimp-md5');
const { el, copyToClipboard, debounce } = require('../util');
const { header } = require('../toolkit');

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function digest(algo, text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return toHex(buf);
}

module.exports = {
  id: 'hash',
  group: 'Text & Data',
  name: 'Hash Generator',
  desc: 'Compute MD5 and SHA hashes of text.',
  render(panel) {
    header(panel, 'Hash Generator', this.desc);

    const input = el('textarea', { placeholder: 'Text to hash' });
    const list = el('div', { class: 'result-list' });

    function row(label, value) {
      return el('div', { class: 'result-row' }, [
        el('span', { class: 'label' }, label),
        el('span', { class: 'value' }, value),
        el('button', { class: 'secondary', onclick: () => copyToClipboard(value) }, 'Copy')
      ]);
    }

    async function run() {
      const text = input.value;
      list.innerHTML = '';
      list.appendChild(row('MD5', text ? md5(text) : ''));
      for (const algo of ALGOS) {
        list.appendChild(row(algo, ''));
      }
      if (!text) return;
      const rows = list.querySelectorAll('.result-row');
      for (let i = 0; i < ALGOS.length; i++) {
        const value = await digest(ALGOS[i], text);
        rows[i + 1].querySelector('.value').textContent = value;
        rows[i + 1].querySelector('button').onclick = () => copyToClipboard(value);
      }
    }

    input.addEventListener('input', debounce(run, 150));

    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'Input'), input]));
    panel.appendChild(el('label', { style: 'margin-top:14px;display:block;' }, 'Hashes'));
    panel.appendChild(list);

    run();
    input.focus();
  }
};
