const { csvToJson, jsonToCsv } = require('./csv');
const { basicTransformTool, header } = require('../toolkit');

module.exports = {
  id: 'jsoncsv',
  group: 'Formatters',
  name: 'JSON ⇄ CSV',
  desc: 'Convert a JSON array of objects to CSV, or CSV back to JSON.',
  render(panel) {
    header(panel, 'JSON ⇄ CSV', this.desc);
    basicTransformTool({
      inputLabel: 'Input (JSON or CSV)',
      outputLabel: 'Output',
      placeholder: '[{"name":"Ada","age":30},{"name":"Grace","age":40}]',
      actions: [
        { label: 'JSON → CSV', run: jsonToCsv },
        { label: 'CSV → JSON', run: csvToJson, secondary: true }
      ]
    })(panel);
  }
};
