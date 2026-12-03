const { el, copyToClipboard, flashStatus } = require('../util');
const { header } = require('../toolkit');

function base64UrlDecode(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

module.exports = {
  id: 'jwt',
  group: 'Encode / Decode',
  name: 'JWT',
  desc: 'Decode a JWT’s header and payload (no signature verification).',
  render(panel) {
    header(panel, 'JWT Decoder', this.desc);

    const input = el('textarea', { placeholder: 'eyJhbGciOi...header.eyJzdWIiOi...payload.signature' });
    const header_ = el('textarea', { class: 'readonly', readonly: 'true' });
    const payload = el('textarea', { class: 'readonly', readonly: 'true' });
    const status = el('span', { class: 'status' });
    const info = el('p', { class: 'tool-desc' });

    function decode() {
      const parts = input.value.trim().split('.');
      if (parts.length < 2) {
        flashStatus(status, 'Not a JWT', false);
        header_.value = '';
        payload.value = '';
        info.textContent = '';
        return;
      }
      try {
        const h = JSON.parse(base64UrlDecode(parts[0]));
        const p = JSON.parse(base64UrlDecode(parts[1]));
        header_.value = JSON.stringify(h, null, 2);
        payload.value = JSON.stringify(p, null, 2);
        const bits = [];
        if (p.exp) bits.push('Expires: ' + new Date(p.exp * 1000).toLocaleString());
        if (p.iat) bits.push('Issued: ' + new Date(p.iat * 1000).toLocaleString());
        info.textContent = bits.join('  ·  ');
        flashStatus(status, 'Decoded', true);
      } catch (err) {
        flashStatus(status, 'Invalid token', false);
        header_.value = '';
        payload.value = '';
        info.textContent = '';
      }
    }

    panel.appendChild(el('div', { class: 'toolbar' }, [
      el('button', { onclick: decode }, 'Decode'),
      status
    ]));
    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'Token'), input]));
    panel.appendChild(info);
    panel.appendChild(el('div', { class: 'row' }, [
      el('div', { class: 'col' }, [
        el('label', {}, 'Header'),
        header_,
        el('button', { class: 'secondary', onclick: () => copyToClipboard(header_.value) }, 'Copy')
      ]),
      el('div', { class: 'col' }, [
        el('label', {}, 'Payload'),
        payload,
        el('button', { class: 'secondary', onclick: () => copyToClipboard(payload.value) }, 'Copy')
      ])
    ]));

    input.focus();
  }
};
