const { el } = require('../util');
const { basicTransformTool, header } = require('../toolkit');

module.exports = {
  id: 'urlencode',
  group: 'Encode / Decode',
  name: 'URL',
  desc: 'Encode or decode URLs or URL components.',
  automation: { actions: ['Encode', 'Decode'], note: 'Uses whichever Component/Full URI mode is currently selected in the tool.' },
  render(panel) {
    header(panel, 'URL Encode / Decode', this.desc);
    basicTransformTool({
      placeholder: 'https://example.com/?q=hello world',
      extraControls: () => {
        const select = el('select', {}, [
          el('option', { value: 'component' }, 'Component'),
          el('option', { value: 'full' }, 'Full URI')
        ]);
        return { el: select, getValue: () => select.value };
      },
      actions: [
        { label: 'Encode', run: (text, mode) => mode === 'full' ? encodeURI(text) : encodeURIComponent(text) },
        { label: 'Decode', run: (text, mode) => mode === 'full' ? decodeURI(text) : decodeURIComponent(text), secondary: true }
      ]
    })(panel);
  }
};
