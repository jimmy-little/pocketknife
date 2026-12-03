const { el, copyToClipboard } = require('../util');
const { header } = require('../toolkit');

const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
  'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
  'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id',
  'est', 'laborum', 'at', 'vero', 'eos', 'accusamus', 'iusto', 'odio', 'dignissimos', 'ducimus',
  'blanditiis', 'praesentium', 'voluptatum', 'deleniti', 'atque', 'corrupti', 'quos', 'quas', 'molestias',
  'rerum', 'facilis', 'expedita', 'distinctio', 'nam', 'libero', 'tempore', 'cum', 'soluta', 'nobis'
];

const CLASSIC_SENTENCE = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
const CLASSIC_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit'];

function pick(n) {
  return Array.from({ length: n }, () => WORDS[Math.floor(Math.random() * WORDS.length)]);
}

function capitalize(word) {
  return word[0].toUpperCase() + word.slice(1);
}

function makeSentence() {
  const len = 6 + Math.floor(Math.random() * 9); // 6-14 words
  const words = pick(len);
  if (len > 7 && Math.random() < 0.6) {
    const commaAt = 2 + Math.floor(Math.random() * (len - 4));
    words[commaAt] += ',';
  }
  words[0] = capitalize(words[0]);
  return words.join(' ') + '.';
}

function makeParagraph(sentenceCount, firstIsClassic) {
  const sentences = [];
  for (let i = 0; i < sentenceCount; i++) {
    sentences.push(i === 0 && firstIsClassic ? CLASSIC_SENTENCE : makeSentence());
  }
  return sentences.join(' ');
}

function generate(unit, count, startClassic) {
  if (unit === 'words') {
    let words = pick(count);
    if (startClassic) {
      words = CLASSIC_WORDS.concat(words).slice(0, Math.max(count, CLASSIC_WORDS.length));
    }
    words[0] = capitalize(words[0]);
    return words.join(' ') + '.';
  }
  if (unit === 'sentences') {
    const sentences = [];
    for (let i = 0; i < count; i++) {
      sentences.push(i === 0 && startClassic ? CLASSIC_SENTENCE : makeSentence());
    }
    return sentences.join(' ');
  }
  // paragraphs
  const paragraphs = [];
  for (let i = 0; i < count; i++) {
    const sentenceCount = 3 + Math.floor(Math.random() * 4); // 3-6
    paragraphs.push(makeParagraph(sentenceCount, i === 0 && startClassic));
  }
  return paragraphs.join('\n\n');
}

module.exports = {
  id: 'lorem',
  group: 'Text & Data',
  name: 'Lorem Ipsum',
  desc: 'Generate placeholder Lorem Ipsum text.',
  render(panel) {
    header(panel, 'Lorem Ipsum Generator', this.desc);

    const count = el('input', { type: 'text', value: '5', style: 'max-width:80px;' });
    const unit = el('select', {}, [
      el('option', { value: 'paragraphs' }, 'Paragraphs'),
      el('option', { value: 'sentences' }, 'Sentences'),
      el('option', { value: 'words' }, 'Words')
    ]);
    const startClassic = el('input', { type: 'checkbox', checked: 'true' });
    const output = el('textarea', { class: 'readonly', readonly: 'true', style: 'min-height:260px;' });
    const status = el('span', { class: 'status' });

    function run() {
      const n = Math.max(1, Math.min(500, parseInt(count.value, 10) || 1));
      output.value = generate(unit.value, n, startClassic.checked);
    }

    panel.appendChild(el('div', { class: 'toolbar' }, [
      el('label', { style: 'margin:0;' }, 'Count'),
      count,
      unit,
      el('button', { onclick: run }, 'Generate'),
      el('button', { class: 'secondary', onclick: () => copyToClipboard(output.value, status) }, 'Copy'),
      status
    ]));
    panel.appendChild(el('div', { class: 'checkbox-row' }, [
      el('label', {}, [startClassic, 'Start with "Lorem ipsum dolor sit amet..."'])
    ]));
    panel.appendChild(el('div', { class: 'col' }, [el('label', {}, 'Output'), output]));

    run();
  }
};
