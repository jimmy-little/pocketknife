function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (k === 'html') node.innerHTML = v;
    else node.setAttribute(k, v);
  }
  for (const child of [].concat(children)) {
    if (child == null) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function copyToClipboard(text, statusEl) {
  navigator.clipboard.writeText(text).then(() => {
    if (statusEl) flashStatus(statusEl, 'Copied', true);
  }).catch(() => {
    if (statusEl) flashStatus(statusEl, 'Copy failed', false);
  });
}

function flashStatus(statusEl, message, ok) {
  statusEl.textContent = message;
  statusEl.className = 'status ' + (ok ? 'ok' : 'bad');
  clearTimeout(statusEl._t);
  statusEl._t = setTimeout(() => { statusEl.textContent = ''; statusEl.className = 'status'; }, 1500);
}

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

module.exports = { el, copyToClipboard, flashStatus, debounce, escapeHtml };
