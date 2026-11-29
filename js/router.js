/**
 * Hash-based SPA Router (100% GitHub Pages compatible, zero 404s on refresh)
 */

import { bindHomePageEvents, renderHomePage } from './pages/home.js';
import { renderPhaseShell } from './pages/phaseShell.js';
import { updateActiveNav } from './components/navbar.js';

const PAGE_TITLES = {
  '/': 'ICT With Ahshaan — IWA Digital Academy',
  '/syllabus': 'Syllabus | IWA Digital Academy',
  '/lessons': 'Video Lessons | IWA Digital Academy',
  '/past-papers': 'Past Papers | IWA Digital Academy',
  '/books': 'IWA Book Store | IWA Digital Academy',
  '/about': 'About HM. Ahshaan | IWA Digital Academy',
  '/contact': 'Contact | IWA Digital Academy',
  '/login': 'Login | IWA Digital Academy',
  '/signup': 'Sign Up | IWA Digital Academy',
  '/dashboard': 'Student Dashboard | IWA Digital Academy',
  '/admin': 'Admin Dashboard | IWA Digital Academy',
};

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const cleanPath = path.length > 1 ? path.replace(/\/+$/, '') : '/';
  const params = new URLSearchParams(queryPart);
  return { path: cleanPath, params };
}

export function renderRoute() {
  const root = document.getElementById('page-root');
  if (!root) return;

  const { path } = parseHash();
  const baseSegment = path === '/' ? '/' : `/${path.split('/').filter(Boolean)[0]}`;

  if (path === '/') {
    root.innerHTML = renderHomePage();
    bindHomePageEvents(root);
  } else {
    root.innerHTML = renderPhaseShell(baseSegment);
  }

  document.title = PAGE_TITLES[baseSegment] || 'IWA Digital Academy';
  updateActiveNav(baseSegment);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
