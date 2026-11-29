/**
 * Responsive Page Layout Shells for Phase 02–05 Routes
 * Ensures every navigation link and CTA renders a clean, valid, on-brand layout during Phase 01.
 */

import { COURSES, EDUCATOR } from '../data/siteData.js';
import { escapeHtml } from '../utils/ui.js';

const ROUTE_META = {
  '/syllabus': {
    eyebrow: 'Phase 02 · Curriculum',
    title: 'GCE O/L ICT Syllabus',
    desc: 'Complete Grade 10 (09 Units) and Grade 11 (06 Units) Tamil Medium syllabus structure with dedicated unit pages.',
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-list-check',
  },
  '/lessons': {
    eyebrow: 'Phase 02 · Video Learning',
    title: 'YouTube Video Lessons',
    desc: 'Grade-wise and unit-wise video lessons with embedded YouTube player, lesson notes, and learning progress tracking.',
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-circle-play',
  },
  '/past-papers': {
    eyebrow: 'Phase 02 · Exam Library',
    title: 'Past Papers & Marking Schemes',
    desc: 'Grade 10 & 11 practice papers, GCE O/L past papers, model papers, and marking schemes with Google Drive PDF preview.',
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-file-lines',
  },
  '/books': {
    eyebrow: 'Phase 02 · Online Store',
    title: 'IWA Learning Books',
    desc: 'Specially designed Tamil Medium ICT Short Notes Books for GCE Ordinary Level students with online ordering.',
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-book-open',
  },
  '/about': {
    eyebrow: 'Phase 02 · Educator Profile',
    title: `About ${EDUCATOR.name}`,
    desc: `${EDUCATOR.qualification} · ${EDUCATOR.university}. "${EDUCATOR.tagline}"`,
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-user-graduate',
  },
  '/contact': {
    eyebrow: 'Phase 02 · Support',
    title: 'Contact IWA Digital Academy',
    desc: 'Reach HM. Ahshaan via phone (0742663484), WhatsApp, YouTube, or the validated student inquiry form.',
    phase: 'Phase 02 (Public Pages)',
    icon: 'fa-envelope',
  },
  '/login': {
    eyebrow: 'Phase 03 · Authentication',
    title: 'Student Login',
    desc: 'Sign in with Google or Email & Password using Firebase Authentication to access your personalized IWA Learning Dashboard.',
    phase: 'Phase 03 (Firebase Authentication)',
    icon: 'fa-right-to-bracket',
  },
  '/signup': {
    eyebrow: 'Phase 03 · Registration',
    title: 'Create Student Account',
    desc: 'Register as a Grade 10 or Grade 11 ICT student to track watched lessons, completed units, and downloaded tutorials.',
    phase: 'Phase 03 (Firebase Authentication)',
    icon: 'fa-user-plus',
  },
  '/dashboard': {
    eyebrow: 'Phase 04 · Student LMS',
    title: 'Student Learning Dashboard',
    desc: 'Personalized dashboard showing live learning progress, continue watching, recent lessons, and administrator announcements.',
    phase: 'Phase 04 (Student LMS)',
    icon: 'fa-gauge-high',
  },
  '/admin': {
    eyebrow: 'Phase 05 · Administration',
    title: 'Admin Management Dashboard',
    desc: 'Role-protected LMS control center for managing students, courses, YouTube lessons, Drive PDFs, books, orders, and announcements.',
    phase: 'Phase 05 (Admin LMS)',
    icon: 'fa-shield-halved',
  },
};

export function renderPhaseShell(baseRoute) {
  const meta = ROUTE_META[baseRoute] || {
    eyebrow: 'IWA Digital Academy',
    title: 'Page Not Found',
    desc: 'The page you requested could not be found. Return to the IWA homepage to explore courses and lessons.',
    phase: null,
    icon: 'fa-compass',
  };

  const quickUnitsPreview =
    baseRoute === '/syllabus'
      ? `
        <div class="grid grid-2" style="margin-top:2rem;">
          ${COURSES.map(
            (c) => `
              <div class="card">
                <span class="badge ${c.accent ? 'badge-accent' : 'badge-navy'}">${escapeHtml(c.unitCountLabel)}</span>
                <h3 style="margin-top:0.75rem;font-size:1.2rem;">${escapeHtml(c.title)}</h3>
                <ul style="margin-top:1rem;display:flex;flex-direction:column;gap:0.55rem;font-size:0.88rem;color:var(--iwa-text-secondary);">
                  ${c.units
                    .map(
                      (u) =>
                        `<li><strong>Unit ${String(u.number).padStart(2, '0')}:</strong> ${escapeHtml(u.title)}</li>`
                    )
                    .join('')}
                </ul>
              </div>
            `
          ).join('')}
        </div>
      `
      : '';

  return `
    <section class="page-header">
      <div class="container">
        <div class="breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>${escapeHtml(meta.title)}</span>
        </div>
        <h1 class="page-header__title">${escapeHtml(meta.title)}</h1>
        <p class="page-header__desc">${escapeHtml(meta.desc)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="empty-state">
          <div class="empty-state__icon">
            <i class="fa-solid ${meta.icon}"></i>
          </div>
          <span class="badge badge-soft" style="margin-bottom:0.75rem;">${escapeHtml(meta.eyebrow)}</span>
          <h2 class="empty-state__title">${escapeHtml(meta.title)} — Ready for ${escapeHtml(meta.phase || 'Navigation')}</h2>
          <p class="empty-state__desc">
            The responsive layout foundation and route shell are wired in Phase 01. Full interactive features for this section will be built next in ${escapeHtml(meta.phase || 'upcoming phases')}.
          </p>
          <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
            <a href="#/" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-house"></i> Back to Home
            </a>
          </div>
        </div>
        ${quickUnitsPreview}
      </div>
    </section>
  `;
}
