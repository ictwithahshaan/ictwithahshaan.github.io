/**
 * Primary Navigation Bar & Responsive Mobile Slide-Out Drawer
 */

import { BRAND } from '../data/siteData.js';
import { escapeHtml, toggleTheme } from '../utils/ui.js';

export const NAV_ITEMS = [
  { label: 'Home', hash: '#/', icon: 'fa-house' },
  { label: 'Syllabus', hash: '#/syllabus', icon: 'fa-list-check' },
  { label: 'Lessons', hash: '#/lessons', icon: 'fa-circle-play' },
  { label: 'Past Papers', hash: '#/past-papers', icon: 'fa-file-lines' },
  { label: 'Books', hash: '#/books', icon: 'fa-book-open' },
  { label: 'About', hash: '#/about', icon: 'fa-user-graduate' },
  { label: 'Contact', hash: '#/contact', icon: 'fa-envelope' },
];

export function renderNavbar() {
  const navLinksHtml = NAV_ITEMS.map(
    (item) => `<a href="${item.hash}" class="nav-link" data-nav-link="${item.hash}">${escapeHtml(item.label)}</a>`
  ).join('');

  const drawerLinksHtml = NAV_ITEMS.map(
    (item) => `
      <a href="${item.hash}" class="mobile-drawer__link" data-nav-link="${item.hash}" data-drawer-close>
        <i class="fa-solid ${item.icon}"></i>
        <span>${escapeHtml(item.label)}</span>
      </a>
    `
  ).join('');

  return `
    <div class="announcement-bar">
      <div class="container announcement-bar__inner">
        <div class="announcement-bar__text">
          <span class="announcement-bar__dot" aria-hidden="true"></span>
          <span>${escapeHtml(BRAND.announcement)}</span>
        </div>
        <div class="announcement-bar__links">
          <a href="tel:${BRAND.phone}"><i class="fa-solid fa-phone"></i> ${BRAND.phone}</a>
          <a href="${BRAND.socials.youtube}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-youtube"></i> YouTube</a>
          <a href="${BRAND.socials.whatsapp}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
        </div>
      </div>
    </div>

    <header class="navbar" id="site-navbar">
      <div class="container navbar__inner">
        <a href="#/" class="brand" aria-label="IWA Digital Academy Home">
          <img src="${BRAND.logo}" alt="IWA Logo" class="brand__logo" width="44" height="44" />
          <div class="brand__text">
            <span class="brand__name">ICT WITH AHSHAAN</span>
            <span class="brand__sub">IWA Digital Academy</span>
          </div>
        </a>

        <nav class="navbar__links" aria-label="Primary Navigation">
          ${navLinksHtml}
        </nav>

        <div class="navbar__actions">
          <button type="button" class="icon-btn" data-theme-toggle aria-label="Toggle dark mode" title="Toggle theme">
            <i class="fa-solid fa-moon"></i>
          </button>

          <div class="navbar__auth-desktop">
            <a href="#/login" class="btn btn-ghost btn-sm">Login</a>
            <a href="#/signup" class="btn btn-accent btn-sm">Sign Up</a>
          </div>

          <button type="button" class="icon-btn navbar__hamburger" id="open-mobile-drawer" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    </header>

    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation" aria-hidden="true">
      <div class="mobile-drawer__header">
        <a href="#/" class="brand" data-drawer-close>
          <img src="${BRAND.logo}" alt="IWA Logo" class="brand__logo" width="38" height="38" />
          <div class="brand__text">
            <span class="brand__name" style="font-size:0.95rem;">IWA Academy</span>
            <span class="brand__sub">O/L ICT Tamil</span>
          </div>
        </a>
        <button type="button" class="icon-btn" id="close-mobile-drawer" aria-label="Close navigation menu">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <nav class="mobile-drawer__nav">
        ${drawerLinksHtml}
      </nav>

      <div class="mobile-drawer__footer">
        <a href="#/login" class="btn btn-outline btn-block" data-drawer-close>
          <i class="fa-solid fa-right-to-bracket"></i> Login
        </a>
        <a href="#/signup" class="btn btn-accent btn-block" data-drawer-close>
          <i class="fa-solid fa-user-plus"></i> Sign Up
        </a>
      </div>
    </aside>
  `;
}

export function bindNavbarEvents() {
  const navbar = document.getElementById('site-navbar');
  const openBtn = document.getElementById('open-mobile-drawer');
  const closeBtn = document.getElementById('close-mobile-drawer');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');

  const setDrawer = (open) => {
    drawer?.classList.toggle('is-open', open);
    backdrop?.classList.toggle('is-open', open);
    drawer?.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  openBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));

  drawer?.querySelectorAll('[data-drawer-close]').forEach((el) => {
    el.addEventListener('click', () => setDrawer(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawer(false);
    }
  });

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', toggleTheme);
  });

  // Hide desktop auth group on <= 1100px cleanly via CSS media query helper
  const syncScroll = () => {
    navbar?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', syncScroll, { passive: true });
  syncScroll();
}

export function updateActiveNav(currentPath) {
  const normalized = currentPath === '' ? '/' : currentPath;
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    const target = link.getAttribute('data-nav-link').replace(/^#/, '');
    const isActive =
      target === '/'
        ? normalized === '/'
        : normalized === target || normalized.startsWith(`${target}/`);
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}
