const { el, debounce, escapeHtml } = require('../util');
const { header } = require('../toolkit');

module.exports = {
  id: 'regex',
  group: 'Text & Data',
  name: 'Regex Tester',
  desc: 'Test a regular expression against sample text and see matches live.',
  render(panel) {
    header(panel, 'Regex Tester', this.desc);

    const pattern = el('input', { type: 'text', placeholder: '\\b\\w+@\\w+\\.\\w+\\b' });
    const flags = el('input', { type: 'text', placeholder: 'g', value: 'g' });
    const text = el('textarea', { placeholder: 'Text to test against...' });
    const highlighted = el('div', {
      style: 'min-height:160px;flex:1;overflow:auto;border:1px solid var(--border);border-radius:6px;padding:10px;font-family:var(--mono);font-size:12.5px;white-space:pre-wrap;background:var(--bg);'
    });
    const status = el('span', { class: 'status' });
    const matchList = el('div', { class: 'result-list' });

    function run() {
      const p = pattern.value;
      if (!p) {
        highlighted.innerHTML = escapeHtml(text.value);
        matchList.innerHTML = '';
        status.textContent = '';
        return;
      }
      let re;
      try {
        re = new RegExp(p, flags.value.includes('g') ? flags.value : flags.value + 'g');
      } catch (err) {
        status.textContent = err.message;
        status.className = 'status bad';
        return;
      }
      status.textContent = '';
      status.className = 'status';

      const src = text.value;
      let lastIndex = 0;
      let html = '';
      let count = 0;
      let match;
      const rows = [];
      re.lastIndex = 0;
      while ((match = re.exec(src)) !== null) {
        count += 1;
        html += escapeHtml(src.slice(lastIndex, match.index));
        html += `<span class="match-highlight">${escapeHtml(match[0])}</span>`;
        lastIndex = match.index + match[0].length;
        rows.push(match);
        if (match[0] === '') { re.lastIndex += 1; }
        if (count > 2000) break;
      }
      html += escapeHtml(src.slice(lastIndex));
      highlighted.innerHTML = html || '&nbsp;';

      status.textContent = `${count} match${count === 1 ? '' : 'es'}`;
      status.className = 'status ok';

      matchList.innerHTML = '';
      rows.slice(0, 200).forEach((m, i) => {
        const groups = m.slice(1).map((g, gi) => `g${gi + 1}=${g === undefined ? 'undefined' : JSON.stringify(g)}`).join('  ');
        matchList.appendChild(el('div', { class: 'result-row' }, [
          el('span', { class: 'label' }, `#${i + 1}`),
          el('span', { class: 'value' }, JSON.stringify(m[0]) + (groups ? '   ' + groups : ''))
        ]));
      });
    }

    const debounced = debounce(run, 120);
    pattern.addEventListener('input', debounced);
    flags.addEventListener('input', debounced);
    text.addEventListener('input', debounced);

    panel.appendChild(el('div', { class: 'row' }, [
      el('div', { class: 'col' }, [el('label', {}, 'Pattern'), pattern]),
      el('div', { class: 'col', style: 'max-width:100px;' }, [el('label', {}, 'Flags'), flags]),
      el('div', {}, [el('label', {}, ' '), status])
    ]));
    panel.appendChild(el('div', { class: 'row' }, [
      el('div', { class: 'col' }, [el('label', {}, 'Test text'), text]),
      el('div', { class: 'col' }, [el('label', {}, 'Highlighted matches'), highlighted])
    ]));
    panel.appendChild(el('label', {}, 'Matches'));
    panel.appendChild(matchList);

    pattern.focus();
  }
};
