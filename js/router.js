/**
 * Hash-based SPA Router with Secure Role-Based Route Guards (Phase 03)
 * 100% GitHub Pages compatible, zero 404s on refresh.
 */

import { bindHomePageEvents, renderHomePage } from './pages/home.js';
import { bindSyllabusPageEvents, renderSyllabusPage } from './pages/syllabus.js';
import { bindUnitDetailEvents, renderUnitDetailPage } from './pages/unitDetail.js';
import { bindLessonsPageEvents, renderLessonsPage } from './pages/lessons.js';
import { bindLessonPlayerEvents, renderLessonPlayerPage } from './pages/lessonPlayer.js';
import { bindPastPapersPageEvents, renderPastPapersPage } from './pages/pastPapers.js';
import { bindBooksPageEvents, renderBooksPage } from './pages/books.js';
import { bindBookDetailEvents, renderBookDetailPage } from './pages/bookDetail.js';
import { renderAboutPage } from './pages/about.js';
import { bindContactPageEvents, renderContactPage } from './pages/contact.js';
import {
  bindForgotPasswordPageEvents,
  bindLoginPageEvents,
  bindSignUpPageEvents,
  renderForgotPasswordPage,
  renderLoginPage,
  renderSignUpPage,
} from './pages/auth.js';
import {
  bindCompleteProfileEvents,
  renderCompleteProfilePage,
} from './pages/completeProfile.js';
import {
  bindStudentDashboardEvents,
  renderStudentDashboardPage,
} from './pages/dashboard.js';
import { renderPhaseShell } from './pages/phaseShell.js';
import { updateActiveNav } from './components/navbar.js';
import { checkRouteAccess, getAuthState } from './services/authService.js';
import { getBookById, getLessonById, getUnitById } from './data/siteData.js';
import { escapeHtml } from './utils/ui.js';

export function parseHash(hashStr = window.location.hash) {
  const raw = (hashStr || '').replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const cleanPath = path.length > 1 ? path.replace(/\/+$/, '') : '/';
  const segments = cleanPath.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart);
  return { path: cleanPath, segments, params };
}

function renderAuthLoadingView() {
  return `
    <section class="section">
      <div class="container" style="max-width:600px;">
        <div class="card" style="text-align:center;padding:3rem 2rem;">
          <div class="spinner" style="width:32px;height:32px;border-width:3px;color:var(--iwa-navy-800);margin:0 auto 1rem;"></div>
          <h2 style="font-size:1.15rem;font-weight:700;">Verifying your session...</h2>
          <p style="font-size:0.86rem;color:var(--iwa-text-muted);margin-top:0.35rem;">
            Checking your IWA Digital Academy account status.
          </p>
        </div>
      </div>
    </section>
  `;
}

function renderForbiddenView(reason) {
  return `
    <section class="page-header">
      <div class="container">
        <div class="breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Access Denied</span>
        </div>
        <h1 class="page-header__title">Restricted Area (403)</h1>
      </div>
    </section>
    <section class="section">
      <div class="container" style="max-width:620px;">
        <div class="empty-state">
          <div class="empty-state__icon" style="background:var(--iwa-danger-bg);color:var(--iwa-danger);">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <h2 class="empty-state__title">Administrator Access Required</h2>
          <p class="empty-state__desc">
            ${escapeHtml(reason || 'You do not have permission to access this route.')}
          </p>
          <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
            <a href="#/dashboard" class="btn btn-primary btn-sm">Go to Student Dashboard</a>
            <a href="#/" class="btn btn-outline btn-sm">Back to Home</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function resolveRoute(hashStr = window.location.hash) {
  const { path, segments, params } = parseHash(hashStr);

  if (path === '/') {
    return {
      name: 'home',
      path,
      navSection: '/',
      guard: {},
      title: 'ICT With Ahshaan — IWA Digital Academy',
      render: () => renderHomePage(),
      bind: (root) => bindHomePageEvents(root),
    };
  }

  // Syllabus routes
  if (segments[0] === 'syllabus') {
    if (segments[1] === 'unit' && segments[2]) {
      const unitId = decodeURIComponent(segments[2]);
      const unit = getUnitById(unitId);
      return {
        name: 'unit-detail',
        path,
        navSection: '/syllabus',
        guard: {},
        title: unit
          ? `Unit ${String(unit.number).padStart(2, '0')}: ${unit.title} | IWA Digital Academy`
          : 'Unit Not Found | IWA Digital Academy',
        render: () => renderUnitDetailPage(unitId),
        bind: (root) => bindUnitDetailEvents(root, unitId),
      };
    }

    let grade = null;
    if (segments[1] === 'grade-10' || params.get('grade') === '10') grade = 10;
    if (segments[1] === 'grade-11' || params.get('grade') === '11') grade = 11;

    return {
      name: 'syllabus',
      path,
      navSection: '/syllabus',
      guard: {},
      title: grade ? `Grade ${grade} ICT Syllabus | IWA Digital Academy` : 'Syllabus | IWA Digital Academy',
      render: () => renderSyllabusPage({ grade }),
      bind: (root) => bindSyllabusPageEvents(root, { grade }),
    };
  }

  // Lesson Player
  if (segments[0] === 'lesson' && segments[1]) {
    const lessonId = decodeURIComponent(segments[1]);
    const lesson = getLessonById(lessonId);
    return {
      name: 'lesson-player',
      path,
      navSection: '/lessons',
      guard: {},
      title: lesson ? `${lesson.title} | IWA Digital Academy` : 'Lesson Not Found | IWA Digital Academy',
      render: () => renderLessonPlayerPage(lessonId),
      bind: (root) => bindLessonPlayerEvents(root, lessonId),
    };
  }

  // Lessons Library
  if (segments[0] === 'lessons') {
    if (segments[1] && segments[1] !== 'grade-10' && segments[1] !== 'grade-11') {
      const lessonId = decodeURIComponent(segments[1]);
      const lesson = getLessonById(lessonId);
      return {
        name: 'lesson-player',
        path,
        navSection: '/lessons',
        guard: {},
        title: lesson ? `${lesson.title} | IWA Digital Academy` : 'Lesson Not Found | IWA Digital Academy',
        render: () => renderLessonPlayerPage(lessonId),
        bind: (root) => bindLessonPlayerEvents(root, lessonId),
      };
    }

    let grade = null;
    if (segments[1] === 'grade-10' || params.get('grade') === '10') grade = 10;
    if (segments[1] === 'grade-11' || params.get('grade') === '11') grade = 11;

    return {
      name: 'lessons',
      path,
      navSection: '/lessons',
      guard: {},
      title: grade ? `Grade ${grade} Video Lessons | IWA Digital Academy` : 'Video Lessons | IWA Digital Academy',
      render: () => renderLessonsPage({ grade }),
      bind: (root) => bindLessonsPageEvents(root, { grade }),
    };
  }

  // Past Papers
  if (segments[0] === 'past-papers') {
    return {
      name: 'past-papers',
      path,
      navSection: '/past-papers',
      guard: {},
      title: 'Past Papers Library | IWA Digital Academy',
      render: () => renderPastPapersPage(),
      bind: (root) => bindPastPapersPageEvents(root),
    };
  }

  // Books Store & Book Detail
  if (segments[0] === 'books') {
    if (segments[1]) {
      const bookId = decodeURIComponent(segments[1]);
      const book = getBookById(bookId);
      return {
        name: 'book-detail',
        path,
        navSection: '/books',
        guard: {},
        title: book ? `${book.name} | IWA Book Store` : 'Book Not Found | IWA Book Store',
        render: () => renderBookDetailPage(bookId),
        bind: (root) => bindBookDetailEvents(root, bookId),
      };
    }

    return {
      name: 'books',
      path,
      navSection: '/books',
      guard: {},
      title: 'IWA Learning Books | IWA Digital Academy',
      render: () => renderBooksPage(),
      bind: (root) => bindBooksPageEvents(root),
    };
  }

  // About
  if (segments[0] === 'about') {
    return {
      name: 'about',
      path,
      navSection: '/about',
      guard: {},
      title: 'About HM. Ahshaan | IWA Digital Academy',
      render: () => renderAboutPage(),
      bind: null,
    };
  }

  // Contact
  if (segments[0] === 'contact') {
    return {
      name: 'contact',
      path,
      navSection: '/contact',
      guard: {},
      title: 'Contact | IWA Digital Academy',
      render: () => renderContactPage(),
      bind: (root) => bindContactPageEvents(root),
    };
  }

  /* ---------- Phase 03: Authentication & Protected Routes ---------- */

  if (segments[0] === 'login') {
    const nextPath = params.get('next');
    return {
      name: 'login',
      path,
      navSection: '/login',
      guard: { guestOnly: true },
      title: 'Sign In | IWA Digital Academy',
      render: () => renderLoginPage(),
      bind: (root) => bindLoginPageEvents(root, { nextPath }),
    };
  }

  if (segments[0] === 'signup') {
    return {
      name: 'signup',
      path,
      navSection: '/signup',
      guard: { guestOnly: true },
      title: 'Create Account | IWA Digital Academy',
      render: () => renderSignUpPage(),
      bind: (root) => bindSignUpPageEvents(root),
    };
  }

  if (segments[0] === 'forgot-password') {
    return {
      name: 'forgot-password',
      path,
      navSection: '/login',
      guard: { guestOnly: true },
      title: 'Reset Password | IWA Digital Academy',
      render: () => renderForgotPasswordPage(),
      bind: (root) => bindForgotPasswordPageEvents(root),
    };
  }

  if (segments[0] === 'complete-profile') {
    return {
      name: 'complete-profile',
      path,
      navSection: '/dashboard',
      guard: { requiresAuth: true, onlyIncompleteProfile: true },
      title: 'Complete Profile | IWA Digital Academy',
      render: () => renderCompleteProfilePage(),
      bind: (root) => bindCompleteProfileEvents(root),
    };
  }

  if (segments[0] === 'dashboard') {
    const tab = segments[1] === 'profile' ? 'profile' : 'overview';
    return {
      name: 'dashboard',
      path,
      navSection: '/dashboard',
      guard: { requiresAuth: true, requiresProfileComplete: true },
      title: tab === 'profile' ? 'My Profile | IWA Digital Academy' : 'Student Dashboard | IWA Digital Academy',
      render: () => renderStudentDashboardPage({ tab }),
      bind: (root) => bindStudentDashboardEvents(root),
    };
  }

  if (segments[0] === 'admin') {
    return {
      name: 'admin',
      path,
      navSection: '/admin',
      guard: { requiresAdmin: true },
      title: 'Admin Dashboard | IWA Digital Academy',
      render: () => renderPhaseShell('/admin'),
      bind: null,
    };
  }

  return {
    name: 'not-found',
    path,
    navSection: '/',
    guard: {},
    title: 'Page Not Found | IWA Digital Academy',
    render: () => renderPhaseShell('/not-found'),
    bind: null,
  };
}

export function renderRoute() {
  const root = document.getElementById('page-root');
  if (!root) return;

  const matched = resolveRoute(window.location.hash);
  const access = checkRouteAccess(matched.guard, getAuthState(), matched.path);

  if (!access.allowed) {
    if (access.action === 'loading') {
      root.innerHTML = renderAuthLoadingView();
      document.title = 'Loading... | IWA Digital Academy';
      return;
    }
    if (access.action === 'redirect' && access.to) {
      if (window.location.hash !== access.to) {
        window.location.hash = access.to;
      }
      return;
    }
    if (access.action === 'forbidden') {
      root.innerHTML = renderForbiddenView(access.reason);
      document.title = 'Access Denied | IWA Digital Academy';
      updateActiveNav('/');
      return;
    }
  }

  root.innerHTML = matched.render();
  if (typeof matched.bind === 'function') {
    matched.bind(root);
  }

  document.title = matched.title;
  updateActiveNav(matched.navSection);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
