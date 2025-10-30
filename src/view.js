// src/view.js
import { escapeHTML } from './utils.js';

/**
 * Render the tasks into the provided <ul> element.
 * @param {HTMLUListElement} listEl
 * @param {Array} tasks
 * @param {'all'|'active'|'completed'} filter
 */
export function renderTasks(listEl, tasks, filter, search = '') {
  // Apply filter (all | active | completed)
  let data = tasks.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'completed') return t.done;
    return true;
  });

  // Apply search (case-insensitive substring on title)
  const q = String(search || '').trim();
  if (q) {
    const ql = q.toLowerCase();
    data = data.filter(t => String(t.title).toLowerCase().includes(ql));
  }

  // helper to highlight matches safely
  function highlight(title, query) {
    if (!query) return escapeHTML(title);
    const lower = title.toLowerCase();
    const qlower = query.toLowerCase();
    let i = 0;
    const out = [];
    while (true) {
      const idx = lower.indexOf(qlower, i);
      if (idx === -1) break;
      if (idx > i) out.push(escapeHTML(title.slice(i, idx)));
      out.push('<mark>' + escapeHTML(title.slice(idx, idx + qlower.length)) + '</mark>');
      i = idx + qlower.length;
    }
    out.push(escapeHTML(title.slice(i)));
    return out.join('');
  }

  listEl.innerHTML = data.map(t => {
    const classes = ['task'];
    if (t.done) classes.push('done');
    if (typeof t.isOverdue === 'function' && t.isOverdue()) classes.push('overdue');
    const dueHtml = t.due ? `<small class="due">Due: ${escapeHTML(new Date(t.due).toLocaleString())}</small>` : '';
    return `
    <li class="${classes.join(' ')}" data-id="${escapeHTML(t.id)}">
      <div class="left">
        <input type="checkbox" ${t.done ? 'checked' : ''} aria-label="Mark ${escapeHTML(t.title)} as ${t.done ? 'incomplete' : 'complete'}">
        <span class="title" tabindex="0">${highlight(t.title, q)}</span>
        ${dueHtml}
      </div>
      <button class="delete" title="Delete task" aria-label="Delete task">✕</button>
    </li>
  `;
  }).join('');
}

/**
 * Update counts text content.
 * @param {HTMLElement} countsEl
 * @param {Array} tasks
 */
export function updateCounts(countsEl, tasks) {
  const total = tasks.length;
  const active = tasks.filter(t => !t.done).length;
  const completed = tasks.filter(t => t.done).length;
  countsEl.textContent = `${total} total, ${active} active, ${completed} completed`;
}

export function updateMatches(matchesEl, tasks, filter, search) {
  const q = String(search || '').trim();
  if (!q) {
    matchesEl.textContent = '';
    return;
  }
  const ql = q.toLowerCase();
  const matches = tasks.filter(t => String(t.title).toLowerCase().includes(ql)).length;
  const shown = tasks.filter(t => {
    if (filter === 'active' && t.done) return false;
    if (filter === 'completed' && !t.done) return false;
    return String(t.title).toLowerCase().includes(ql);
  }).length;
  matchesEl.textContent = `${matches} match${matches === 1 ? '' : 'es'}, ${shown} shown`;
}

/**
 * Highlight the active filter button.
 * @param {HTMLElement} groupEl
 * @param {'all'|'active'|'completed'} filter
 */
export function applyFilterStyles(groupEl, filter) {
  const buttons = Array.from(groupEl.querySelectorAll('button[data-filter]'));
  buttons.forEach(btn => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}
