const { basicTransformTool, header } = require('../toolkit');

function formatXml(xml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const errorNode = doc.querySelector('parsererror');
  if (errorNode) throw new Error('Invalid XML');

  const PADDING = '  ';
  let result = '';
  let depth = 0;

  // Normalize: strip existing whitespace-only text nodes, then re-indent.
  const collapsed = xml.replace(/>\s*</g, '><').trim();
  const tokens = collapsed.split(/(?=<)|(?<=>)/).filter(Boolean);

  for (const token of tokens) {
    if (/^<\/.+>$/.test(token)) {
      depth = Math.max(depth - 1, 0);
      result += PADDING.repeat(depth) + token + '\n';
    } else if (/^<.+\/>$/.test(token) || /^<\?.+\?>$/.test(token) || /^<!--.*-->$/.test(token)) {
      result += PADDING.repeat(depth) + token + '\n';
    } else if (/^<[^/].*>$/.test(token)) {
      result += PADDING.repeat(depth) + token + '\n';
      if (!/<\/[^>]+>$/.test(token)) depth += 1;
    } else if (token.trim()) {
      result += PADDING.repeat(depth) + token.trim() + '\n';
    }
  }

  return result.trim();
}

function minifyXml(xml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Invalid XML');
  return xml.replace(/>\s+</g, '><').trim();
}

module.exports = {
  id: 'xml',
  group: 'Formatters',
  name: 'XML',
  desc: 'Pretty-print or minify XML.',
  automation: { actions: ['Format', 'Minify'] },
  render(panel) {
    header(panel, 'XML Formatter', this.desc);
    basicTransformTool({
      placeholder: '<root><item>value</item></root>',
      actions: [
        { label: 'Format', run: formatXml },
        { label: 'Minify', run: minifyXml }
      ]
    })(panel);
  }
};
