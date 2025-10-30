// src/app.js
import { Task, TimedTask } from './Task.js';
import { loadTasks, saveTasks } from './store.js';
import { renderTasks, updateCounts, applyFilterStyles, updateMatches } from './view.js';
import { uid } from './utils.js';

let tasks = loadTasks();
let filter = 'all';
let search = '';

const els = {
  form: document.getElementById('taskForm'),
  input: document.getElementById('taskInput'),
  list: document.getElementById('taskList'),
  dueInput: document.getElementById('dueInput'),
  counts: document.getElementById('counts'),
  filterGroup: document.getElementById('filterGroup'),
  searchInput: document.getElementById('searchInput'),
  matches: document.getElementById('matches'),
  clearCompleted: document.getElementById('clearCompleted')
};

function render() {
  renderTasks(els.list, tasks, filter, search);
  updateCounts(els.counts, tasks);
  applyFilterStyles(els.filterGroup, filter);
  els.clearCompleted.disabled = !tasks.some(t => t.done);
  updateMatches(els.matches, tasks, filter, search);
}

function addTask(title) {
  const due = els.dueInput && els.dueInput.value ? new Date(els.dueInput.value).toISOString() : null;
  const t = due ? new TimedTask(uid(), title, false, due) : new Task(uid(), title, false);
  tasks.push(t);
  saveTasks(tasks);
  render();
}

function toggleTaskById(id) {
  const t = tasks.find(x => x.id === id);
  if (t) {
    t.toggle();
    saveTasks(tasks);
    render();
  }
}

function deleteTaskById(id) {
  tasks = tasks.filter(x => x.id !== id);
  saveTasks(tasks);
  render();
}

function clearCompleted() {
  tasks = tasks.filter(x => !x.done);
  saveTasks(tasks);
  render();
}

// Initial render on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  render();
  els.input.focus();
});

// Add task
els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = els.input.value.trim();
  if (!title) return;
  addTask(title);
  els.form.reset();
  els.input.focus();
});

// Delegated events on list
els.list.addEventListener('change', (e) => {
  const li = e.target.closest('li.task');
  if (!li) return;
  if (e.target.matches('input[type="checkbox"]')) {
    toggleTaskById(li.dataset.id);
  }
});

els.list.addEventListener('click', (e) => {
  const li = e.target.closest('li.task');
  if (!li) return;
  if (e.target.matches('button.delete')) {
    deleteTaskById(li.dataset.id);
  }
});

// Edit on double click of title: inline edit, commit on Enter/blur, cancel on Escape
els.list.addEventListener('dblclick', (e) => {
  const span = e.target.closest('span.title');
  if (!span) return;
  const li = span.closest('li.task');
  if (!li) return;
  const id = li.dataset.id;
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  // create input
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit';
  input.value = task.title;
  // replace span with input
  span.replaceWith(input);
  input.focus();
  input.select();

  let finished = false;
  function finish(commit) {
    if (finished) return;
    finished = true;
    if (commit) {
      const nv = input.value.trim();
      if (nv) {
        task.title = nv;
        saveTasks(tasks);
      }
    }
    render();
  }

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      finish(true);
    } else if (ev.key === 'Escape') {
      finish(false);
    }
  });
  input.addEventListener('blur', () => finish(true));
});

// Filters
els.filterGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  filter = btn.dataset.filter;
  render();
});

// Search
els.searchInput.addEventListener('input', (e) => {
  search = e.target.value || '';
  render();
});

// Clear completed
els.clearCompleted.addEventListener('click', clearCompleted);
