const { basicTransformTool, header } = require('../toolkit');

function encode(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}

function decode(text) {
  const binary = atob(text.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

module.exports = {
  id: 'base64',
  group: 'Encode / Decode',
  name: 'Base64',
  desc: 'Encode or decode Base64 (UTF-8 safe).',
  automation: { actions: ['Encode', 'Decode'] },
  render(panel) {
    header(panel, 'Base64', this.desc);
    basicTransformTool({
      placeholder: 'Text to encode, or Base64 to decode',
      actions: [
        { label: 'Encode', run: encode },
        { label: 'Decode', run: decode, secondary: true }
      ]
    })(panel);
  }
};
