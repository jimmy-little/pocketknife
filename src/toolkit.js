const { el, copyToClipboard, flashStatus } = require('./util');

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

// Shared layout for "paste text in, pick an action, get text out" tools
// (JSON/XML/SQL formatters, base64, URL encode/decode, HTML entities...).
function basicTransformTool({ inputLabel = 'Input', outputLabel = 'Output', actions, extraControls, placeholder }) {
  return function render(panel) {
    const input = el('textarea', { placeholder: placeholder || '' });
    const output = el('textarea', { class: 'readonly', readonly: 'true' });
    const status = el('span', { class: 'status' });

    const extra = typeof extraControls === 'function' ? extraControls() : null;

    function runAction(action) {
      try {
        output.value = action.run(input.value, extra ? extra.getValue() : null);
        flashStatus(status, action.successLabel || 'Done', true);
      } catch (err) {
        output.value = '';
        flashStatus(status, err.message || 'Error', false);
      }
    }

    const toolbarChildren = actions.map((a) =>
      el('button', { class: a.secondary ? 'secondary' : '', onclick: () => runAction(a) }, a.label)
    );

    if (extra) toolbarChildren.push(extra.el);
    toolbarChildren.push(el('button', {
      class: 'secondary',
      onclick: () => copyToClipboard(output.value, status)
    }, 'Copy output'));
    toolbarChildren.push(status);

    panel.appendChild(el('div', { class: 'toolbar' }, toolbarChildren));
    panel.appendChild(el('div', { class: 'row row-grow' }, [
      el('div', { class: 'col' }, [el('label', {}, inputLabel), input]),
      el('div', { class: 'col' }, [el('label', {}, outputLabel), output])
    ]));

    input.focus();

    // Deep-link support (pocketknife:// URLs from Raycast/Shortcuts/etc.):
    // drop in the given text and run the named action, defaulting to the first.
    panel.deepLinkRun = ({ input: text, action: actionName } = {}) => {
      if (text != null) input.value = text;
      const match = actions.find((a) => slug(a.label) === slug(actionName)) || actions[0];
      if (match) runAction(match);
    };
  };
}

function header(panel, title, desc) {
  panel.appendChild(el('h1', { class: 'tool-title' }, title));
  panel.appendChild(el('p', { class: 'tool-desc' }, desc));
}

module.exports = { basicTransformTool, header, slug };
