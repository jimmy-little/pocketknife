const { basicTransformTool, header } = require('../toolkit');

function encode(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function decode(text) {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}

module.exports = {
  id: 'htmlentities',
  group: 'Encode / Decode',
  name: 'HTML Entities',
  desc: 'Escape or unescape HTML entities.',
  automation: { actions: ['Encode', 'Decode'] },
  render(panel) {
    header(panel, 'HTML Entities', this.desc);
    basicTransformTool({
      placeholder: '<div class="example">Hello & welcome</div>',
      actions: [
        { label: 'Encode', run: encode },
        { label: 'Decode', run: decode, secondary: true }
      ]
    })(panel);
  }
};
