const { el } = require('./util');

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
      const item = el('a', { class: 'tool-item', onclick: () => select(tool.id) }, tool.name);
      items[tool.id] = item;
      sidebar.appendChild(item);
    });
  });

  function select(id) {
    Object.values(items).forEach((n) => n.classList.remove('active'));
    items[id].classList.add('active');
    panel.innerHTML = '';
    const tool = tools.find((t) => t.id === id);
    tool.render(panel);
  }

  select(tools[0].id);
}

document.addEventListener('DOMContentLoaded', main);
