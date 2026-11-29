/**
 * Hash-based SPA Router (100% GitHub Pages compatible, zero 404s on refresh)
 * Supports all Phase 02 public routes + Phase 03–05 shells.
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
import { renderPhaseShell } from './pages/phaseShell.js';
import { updateActiveNav } from './components/navbar.js';
import { getBookById, getLessonById, getUnitById } from './data/siteData.js';

export function parseHash(hashStr = window.location.hash) {
  const raw = (hashStr || '').replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const cleanPath = path.length > 1 ? path.replace(/\/+$/, '') : '/';
  const segments = cleanPath.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart);
  return { path: cleanPath, segments, params };
}

export function resolveRoute(hashStr = window.location.hash) {
  const { path, segments, params } = parseHash(hashStr);

  if (path === '/') {
    return {
      name: 'home',
      navSection: '/',
      title: 'ICT With Ahshaan — IWA Digital Academy',
      render: () => renderHomePage(),
      bind: (root) => bindHomePageEvents(root),
    };
  }

  // Syllabus routes: #/syllabus, #/syllabus/grade-10, #/syllabus/grade-11, #/syllabus/unit/:id
  if (segments[0] === 'syllabus') {
    if (segments[1] === 'unit' && segments[2]) {
      const unitId = decodeURIComponent(segments[2]);
      const unit = getUnitById(unitId);
      return {
        name: 'unit-detail',
        navSection: '/syllabus',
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
      navSection: '/syllabus',
      title: grade ? `Grade ${grade} ICT Syllabus | IWA Digital Academy` : 'Syllabus | IWA Digital Academy',
      render: () => renderSyllabusPage({ grade }),
      bind: (root) => bindSyllabusPageEvents(root, { grade }),
    };
  }

  // Lesson Player route: #/lesson/:lessonId
  if (segments[0] === 'lesson' && segments[1]) {
    const lessonId = decodeURIComponent(segments[1]);
    const lesson = getLessonById(lessonId);
    return {
      name: 'lesson-player',
      navSection: '/lessons',
      title: lesson ? `${lesson.title} | IWA Digital Academy` : 'Lesson Not Found | IWA Digital Academy',
      render: () => renderLessonPlayerPage(lessonId),
      bind: (root) => bindLessonPlayerEvents(root, lessonId),
    };
  }

  // Lessons Library routes: #/lessons, #/lessons/grade-10, #/lessons/grade-11
  if (segments[0] === 'lessons') {
    if (segments[1] && segments[1] !== 'grade-10' && segments[1] !== 'grade-11') {
      const lessonId = decodeURIComponent(segments[1]);
      const lesson = getLessonById(lessonId);
      return {
        name: 'lesson-player',
        navSection: '/lessons',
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
      navSection: '/lessons',
      title: grade ? `Grade ${grade} Video Lessons | IWA Digital Academy` : 'Video Lessons | IWA Digital Academy',
      render: () => renderLessonsPage({ grade }),
      bind: (root) => bindLessonsPageEvents(root, { grade }),
    };
  }

  // Past Papers
  if (segments[0] === 'past-papers') {
    return {
      name: 'past-papers',
      navSection: '/past-papers',
      title: 'Past Papers Library | IWA Digital Academy',
      render: () => renderPastPapersPage(),
      bind: (root) => bindPastPapersPageEvents(root),
    };
  }

  // Books Store & Book Detail: #/books, #/books/:bookId
  if (segments[0] === 'books') {
    if (segments[1]) {
      const bookId = decodeURIComponent(segments[1]);
      const book = getBookById(bookId);
      return {
        name: 'book-detail',
        navSection: '/books',
        title: book ? `${book.name} | IWA Book Store` : 'Book Not Found | IWA Book Store',
        render: () => renderBookDetailPage(bookId),
        bind: (root) => bindBookDetailEvents(root, bookId),
      };
    }

    return {
      name: 'books',
      navSection: '/books',
      title: 'IWA Learning Books | IWA Digital Academy',
      render: () => renderBooksPage(),
      bind: (root) => bindBooksPageEvents(root),
    };
  }

  // About
  if (segments[0] === 'about') {
    return {
      name: 'about',
      navSection: '/about',
      title: 'About HM. Ahshaan | IWA Digital Academy',
      render: () => renderAboutPage(),
      bind: null,
    };
  }

  // Contact
  if (segments[0] === 'contact') {
    return {
      name: 'contact',
      navSection: '/contact',
      title: 'Contact | IWA Digital Academy',
      render: () => renderContactPage(),
      bind: (root) => bindContactPageEvents(root),
    };
  }

  // Future Phase 03–05 shells (/login, /signup, /dashboard, /admin) or 404
  const baseSegment = `/${segments[0] || ''}`;
  const shellTitles = {
    '/login': 'Login | IWA Digital Academy',
    '/signup': 'Sign Up | IWA Digital Academy',
    '/dashboard': 'Student Dashboard | IWA Digital Academy',
    '/admin': 'Admin Dashboard | IWA Digital Academy',
  };

  return {
    name: shellTitles[baseSegment] ? baseSegment.slice(1) : 'not-found',
    navSection: baseSegment,
    title: shellTitles[baseSegment] || 'Page Not Found | IWA Digital Academy',
    render: () => renderPhaseShell(baseSegment),
    bind: null,
  };
}

export function renderRoute() {
  const root = document.getElementById('page-root');
  if (!root) return;

  const matched = resolveRoute(window.location.hash);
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
