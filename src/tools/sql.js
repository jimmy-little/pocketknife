const { format } = require('sql-formatter');
const { el } = require('../util');
const { basicTransformTool, header } = require('../toolkit');

const DIALECTS = ['sql', 'mysql', 'postgresql', 'sqlite', 'mariadb', 'bigquery', 'tsql'];

module.exports = {
  id: 'sql',
  group: 'Formatters',
  name: 'SQL',
  desc: 'Pretty-print SQL for a chosen dialect.',
  automation: { actions: ['Format'], note: 'Formats using whichever dialect is currently selected in the tool.' },
  render(panel) {
    header(panel, 'SQL Formatter', this.desc);
    basicTransformTool({
      placeholder: 'select * from users where id = 1;',
      extraControls: () => {
        const select = el('select', {}, DIALECTS.map((d) => el('option', { value: d }, d)));
        return { el: select, getValue: () => select.value };
      },
      actions: [
        { label: 'Format', run: (text, dialect) => format(text, { language: dialect }) }
      ]
    })(panel);
  }
};
