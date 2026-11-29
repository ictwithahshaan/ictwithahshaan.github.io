/**
 * UI Utilities — HTML Escaping, Theme Manager, Modal Manager, Toast Notifications
 */

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ---------- Theme Management (Light / Dark) ---------- */
const THEME_STORAGE_KEY = 'iwa_theme';

export function initTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  const theme = saved === 'dark' ? 'dark' : 'light';
  applyTheme(theme);
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.querySelectorAll('[data-theme-toggle] i').forEach((icon) => {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ---------- Toast Notifications ---------- */
function getToastContainer() {
  let el = document.getElementById('iwa-toast-container');
  if (!el) {
    el = document.createElement('div');
    el.id = 'iwa-toast-container';
    el.className = 'toast-container';
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}

export function showToast(message, type = 'info', duration = 3800) {
  const container = getToastContainer();
  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info',
  };
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info}" style="margin-top:2px;"></i>
    <div style="flex:1;">${escapeHtml(message)}</div>
    <button type="button" aria-label="Dismiss notification" style="color:var(--iwa-text-muted);">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  const remove = () => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 180);
  };

  toast.querySelector('button').addEventListener('click', remove);
  container.appendChild(toast);
  if (duration > 0) {
    setTimeout(remove, duration);
  }
}

/* ---------- Reusable Modal Dialog ---------- */
let activeModalBackdrop = null;

export function closeModal() {
  if (!activeModalBackdrop) return;
  activeModalBackdrop.classList.remove('is-open');
  document.body.style.overflow = '';
  const toRemove = activeModalBackdrop;
  activeModalBackdrop = null;
  setTimeout(() => toRemove.remove(), 220);
}

export function openModal({ title, bodyHtml, footerHtml = '', size = 'md', onMount = null }) {
  closeModal();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = `
    <div class="modal-dialog ${size === 'lg' ? 'modal-dialog--lg' : ''}">
      <div class="modal-header">
        <h3 class="modal-title">${escapeHtml(title)}</h3>
        <button type="button" class="icon-btn" data-modal-close aria-label="Close modal">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    </div>
  `;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  document.body.appendChild(backdrop);
  activeModalBackdrop = backdrop;
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => backdrop.classList.add('is-open'));
  if (typeof onMount === 'function') {
    onMount(backdrop);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModalBackdrop) {
    closeModal();
  }
});
