const { el } = require('./util');
const { renderAutomationDocs } = require('./docs');

const tools = [
  require('./tools/json'),
  require('./tools/xml'),
  require('./tools/sql'),
  require('./tools/jsoncsv'),
  require('./tools/base64'),
  require('./tools/urlencode'),
  require('./tools/htmlentities'),
  require('./tools/jwt'),
  require('./tools/regex'),
  require('./tools/diff'),
  require('./tools/case'),
  require('./tools/hash'),
  require('./tools/uuid'),
  require('./tools/faker'),
  require('./tools/lorem')
];

const GROUP_ORDER = ['Formatters', 'Encode / Decode', 'Text & Data'];

function main() {
  const sidebar = document.getElementById('sidebar');
  const panel = document.getElementById('panel');

  const items = {};

  GROUP_ORDER.forEach((group) => {
    sidebar.appendChild(el('div', { class: 'group-label' }, group));
    tools.filter((t) => t.group === group).forEach((tool) => {
      const rowChildren = [el('span', { class: 'tool-item-label' }, tool.name)];
      if (tool.automation) {
        rowChildren.push(el('span', {
          class: 'tool-item-info',
          title: 'Automation (URL scheme / script)',
          onclick: (e) => { e.stopPropagation(); showDocs(tool); }
        }, 'i'));
      }
      const item = el('a', { class: 'tool-item', onclick: () => select(tool.id) }, rowChildren);
      items[tool.id] = item;
      sidebar.appendChild(item);
    });
  });

  function select(id, deepLinkParams) {
    if (!items[id]) return;
    Object.values(items).forEach((n) => n.classList.remove('active'));
    items[id].classList.add('active');
    panel.innerHTML = '';
    const tool = tools.find((t) => t.id === id);
    tool.render(panel);
    if (deepLinkParams && typeof panel.deepLinkRun === 'function') {
      panel.deepLinkRun(deepLinkParams);
    }
  }

  function showDocs(tool) {
    Object.values(items).forEach((n) => n.classList.remove('active'));
    panel.innerHTML = '';
    renderAutomationDocs(panel, tool, { onBack: () => select(tool.id) });
  }

  select(tools[0].id);

  if (window.pocketknife && window.pocketknife.onDeepLink) {
    window.pocketknife.onDeepLink(({ toolId, params }) => select(toolId, params));
  }
}

document.addEventListener('DOMContentLoaded', main);
