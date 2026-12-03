const { basicTransformTool, header } = require('../toolkit');

function locateError(text, err) {
  const m = /position (\d+)/.exec(err.message);
  if (!m) return err.message;
  const pos = Number(m[1]);
  const upToPos = text.slice(0, pos);
  const line = upToPos.split('\n').length;
  const col = pos - upToPos.lastIndexOf('\n');
  return `${err.message} (line ${line}, column ${col})`;
}

module.exports = {
  id: 'json',
  group: 'Formatters',
  name: 'JSON',
  desc: 'Pretty-print, minify, or validate JSON.',
  automation: { actions: ['Pretty', 'Minify', 'Validate'] },
  render(panel) {
    header(panel, 'JSON Formatter', this.desc);
    basicTransformTool({
      placeholder: '{"paste":"json here"}',
      actions: [
        { label: 'Pretty', run: (text) => JSON.stringify(JSON.parse(text), null, 2) },
        { label: 'Minify', run: (text) => JSON.stringify(JSON.parse(text)) },
        {
          label: 'Validate',
          secondary: true,
          successLabel: 'Valid JSON',
          run: (text) => {
            try {
              JSON.parse(text);
            } catch (err) {
              throw new Error(locateError(text, err));
            }
            return 'Valid JSON';
          }
        }
      ]
    })(panel);
  }
};
