const { el, copyToClipboard, flashStatus } = require('./util');

// Shared layout for "paste text in, pick an action, get text out" tools
// (JSON/XML/SQL formatters, base64, URL encode/decode, HTML entities...).
function basicTransformTool({ inputLabel = 'Input', outputLabel = 'Output', actions, extraControls, placeholder }) {
  return function render(panel) {
    const input = el('textarea', { placeholder: placeholder || '' });
    const output = el('textarea', { class: 'readonly', readonly: 'true' });
    const status = el('span', { class: 'status' });

    const extra = typeof extraControls === 'function' ? extraControls() : null;

    const toolbarChildren = actions.map((a) =>
      el('button', {
        class: a.secondary ? 'secondary' : '',
        onclick: () => {
          try {
            output.value = a.run(input.value, extra ? extra.getValue() : null);
            flashStatus(status, a.successLabel || 'Done', true);
          } catch (err) {
            output.value = '';
            flashStatus(status, err.message || 'Error', false);
          }
        }
      }, a.label)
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
  };
}

function header(panel, title, desc) {
  panel.appendChild(el('h1', { class: 'tool-title' }, title));
  panel.appendChild(el('p', { class: 'tool-desc' }, desc));
}

module.exports = { basicTransformTool, header };
