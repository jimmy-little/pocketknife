const { el, copyToClipboard } = require('./util');
const { header, slug } = require('./toolkit');

function copyRow(labelText, value) {
  const field = el('input', { type: 'text', class: 'readonly', readonly: 'true', value });
  const status = el('span', { class: 'status' });
  return el('div', { class: 'result-row' }, [
    el('span', { class: 'label' }, labelText),
    field,
    el('button', { class: 'secondary', onclick: () => copyToClipboard(field.value, status) }, 'Copy'),
    status
  ]);
}

function example(panel, title, url) {
  panel.appendChild(el('label', {}, title));
  panel.appendChild(copyRow('URL', url));
  panel.appendChild(copyRow('Shell / Shortcuts / Keyboard Maestro', `open "${url}"`));
}

// Replaces the panel's contents with an automation reference page for one tool:
// its pocketknife:// URL scheme and a copy-ready shell command for each, for use
// in Raycast, Shortcuts ("Run Shell Script"), Keyboard Maestro, or any script.
function renderAutomationDocs(panel, tool, { onBack }) {
  header(panel, `${tool.name} — Automate`, 'Trigger this tool from Raycast, Shortcuts, Keyboard Maestro, or any script.');

  panel.appendChild(el('div', { class: 'toolbar' }, [
    el('button', { class: 'secondary', onclick: onBack }, `← Back to ${tool.name}`)
  ]));

  const auto = tool.automation;
  const base = `pocketknife://tool/${tool.id}`;

  if (auto.actions) {
    auto.actions.forEach((action) => {
      example(panel, action, `${base}?action=${slug(action)}`);
    });
    panel.appendChild(el('p', { class: 'tool-desc' },
      'Omit "action" to run the first one listed above. Add "&input=<url-encoded text>" to pass ' +
      'text directly instead of using the clipboard — with no "input", the tool reads whatever text ' +
      'is currently on the clipboard.'));
  } else if (auto.params) {
    const exampleUrl = base + '?' + auto.params.map((p) => `${p.name}=${encodeURIComponent(p.example)}`).join('&');
    example(panel, 'Example', exampleUrl);

    panel.appendChild(el('label', {}, 'Parameters'));
    panel.appendChild(el('div', { class: 'result-list' }, auto.params.map((p) =>
      el('div', { class: 'result-row' }, [
        el('span', { class: 'label' }, p.name),
        el('span', { class: 'value' }, `e.g. ${p.example} — ${p.desc}`)
      ])
    )));
  }

  if (auto.note) {
    panel.appendChild(el('p', { class: 'tool-desc' }, auto.note));
  }
}

module.exports = { renderAutomationDocs };
