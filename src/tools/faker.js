const { fakerEN: faker } = require('@faker-js/faker');
const { el, copyToClipboard } = require('../util');
const { header, slug } = require('../toolkit');

const FIELDS = [
  { group: 'Person', label: 'Full Name', run: () => faker.person.fullName() },
  { group: 'Person', label: 'First Name', run: () => faker.person.firstName() },
  { group: 'Person', label: 'Last Name', run: () => faker.person.lastName() },
  { group: 'Person', label: 'Job Title', run: () => faker.person.jobTitle() },
  { group: 'Internet', label: 'Email', run: () => faker.internet.email() },
  { group: 'Internet', label: 'Username', run: () => faker.internet.username() },
  { group: 'Internet', label: 'URL', run: () => faker.internet.url() },
  { group: 'Internet', label: 'IPv4 Address', run: () => faker.internet.ipv4() },
  { group: 'Internet', label: 'User Agent', run: () => faker.internet.userAgent() },
  { group: 'Contact', label: 'Phone Number', run: () => faker.phone.number() },
  { group: 'Location', label: 'Street Address', run: () => faker.location.streetAddress() },
  { group: 'Location', label: 'City', run: () => faker.location.city() },
  { group: 'Location', label: 'State', run: () => faker.location.state() },
  { group: 'Location', label: 'Country', run: () => faker.location.country() },
  { group: 'Location', label: 'Zip Code', run: () => faker.location.zipCode() },
  { group: 'Company', label: 'Company Name', run: () => faker.company.name() },
  { group: 'Company', label: 'Catch Phrase', run: () => faker.company.catchPhrase() },
  { group: 'Finance', label: 'Credit Card Number', run: () => faker.finance.creditCardNumber() },
  { group: 'Finance', label: 'IBAN', run: () => faker.finance.iban() },
  { group: 'Finance', label: 'Amount', run: () => faker.finance.amount() },
  { group: 'Commerce', label: 'Product Name', run: () => faker.commerce.productName() },
  { group: 'Commerce', label: 'Price', run: () => faker.commerce.price() },
  { group: 'Date', label: 'Past Date', run: () => faker.date.past().toISOString() },
  { group: 'Date', label: 'Future Date', run: () => faker.date.future().toISOString() },
  { group: 'Date', label: 'Recent Date', run: () => faker.date.recent().toISOString() },
  { group: 'Misc', label: 'Hex Color', run: () => faker.color.rgb() },
  { group: 'Misc', label: 'Boolean', run: () => String(faker.datatype.boolean()) },
  { group: 'Misc', label: 'Vehicle VIN', run: () => faker.vehicle.vin() }
];

module.exports = {
  id: 'faker',
  group: 'Text & Data',
  name: 'Fake Data',
  desc: 'Generate realistic fake data (names, emails, addresses, and more) for test fixtures.',
  automation: {
    params: [
      { name: 'field', example: 'email', desc: 'Which field to generate — the field name, lowercased with no spaces/punctuation (e.g. fullname, email, phonenumber, creditcardnumber)' },
      { name: 'count', example: '10', desc: 'How many to generate (default 10, max 500)' }
    ]
  },
  render(panel) {
    header(panel, 'Fake Data', this.desc);

    const groups = {};
    FIELDS.forEach((f) => { (groups[f.group] = groups[f.group] || []).push(f); });

    const select = el('select', {}, Object.entries(groups).map(([group, fields]) =>
      el('optgroup', { label: group }, fields.map((f) =>
        el('option', { value: slug(f.label) }, f.label)
      ))
    ));

    const count = el('input', { type: 'text', value: '10', style: 'max-width:80px;' });
    const output = el('textarea', { class: 'readonly', readonly: 'true', style: 'min-height:220px;' });
    const status = el('span', { class: 'status' });

    function run() {
      const n = Math.max(1, Math.min(500, parseInt(count.value, 10) || 1));
      const field = FIELDS.find((f) => slug(f.label) === select.value) || FIELDS[0];
      output.value = Array.from({ length: n }, () => field.run()).join('\n');
    }

    panel.appendChild(el('div', { class: 'toolbar' }, [
      el('label', { style: 'margin:0;' }, 'Field'),
      select,
      el('label', { style: 'margin:0;' }, 'Count'),
      count,
      el('button', { onclick: run }, 'Generate'),
      el('button', { class: 'secondary', onclick: () => copyToClipboard(output.value, status) }, 'Copy all'),
      status
    ]));
    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'Output'), output]));

    select.addEventListener('change', run);
    run();

    // Deep-link support (pocketknife://tool/faker?field=email&count=10)
    panel.deepLinkRun = ({ field, count: n } = {}) => {
      if (field != null) {
        const match = FIELDS.find((f) => slug(f.label) === slug(field));
        if (match) select.value = slug(match.label);
      }
      if (n != null) count.value = n;
      run();
    };
  }
};
