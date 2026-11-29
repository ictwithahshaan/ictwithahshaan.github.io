/**
 * Phase 02 — Individual Unit Page
 * Route: #/syllabus/unit/:unitId
 */

import {
  getCourseByGrade,
  getLessonsForUnit,
  getTutorialsForUnit,
  getUnitById,
} from '../data/siteData.js';
import {
  getGoogleDriveDownloadUrl,
  getGoogleDrivePreviewUrl,
  getYouTubeThumbnailUrl,
} from '../utils/media.js';
import { escapeHtml, openModal } from '../utils/ui.js';

function openTutorialPreview(tutorial) {
  const previewUrl = getGoogleDrivePreviewUrl(tutorial.pdfUrl);
  const downloadUrl = getGoogleDriveDownloadUrl(tutorial.pdfUrl);

  openModal({
    title: tutorial.title,
    size: 'lg',
    bodyHtml: `
      <iframe class="pdf-frame" src="${escapeHtml(previewUrl)}" title="${escapeHtml(tutorial.title)}" allow="autoplay"></iframe>
    `,
    footerHtml: `
      <a href="${escapeHtml(downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">
        <i class="fa-solid fa-download"></i> Download PDF
      </a>
      <button type="button" class="btn btn-primary btn-sm" data-modal-close>Close</button>
    `,
  });
}

export function renderUnitDetailPage(unitId) {
  const unit = getUnitById(unitId);

  if (!unit) {
    return `
      <section class="page-header">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <a href="#/syllabus">Syllabus</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <span>Unit Not Found</span>
          </nav>
          <h1 class="page-header__title">Syllabus Unit Not Found</h1>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <h2 class="empty-state__title">We couldn't find that syllabus unit</h2>
            <p class="empty-state__desc">Return to the Grade 10 &amp; Grade 11 Syllabus overview to choose an official unit.</p>
            <a href="#/syllabus" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-arrow-left"></i> Back to Syllabus
            </a>
          </div>
        </div>
      </section>
    `;
  }

  const course = getCourseByGrade(unit.grade);
  const unitIndex = course.units.findIndex((u) => u.id === unit.id);
  const prevUnit = unitIndex > 0 ? course.units[unitIndex - 1] : null;
  const nextUnit = unitIndex < course.units.length - 1 ? course.units[unitIndex + 1] : null;

  const lessons = getLessonsForUnit(unit.id);
  const tutorials = getTutorialsForUnit(unit.id);

  const lessonsHtml =
    lessons.length > 0
      ? `
        <div class="grid grid-3">
          ${lessons
            .map((lesson) => {
              const thumb = lesson.thumbnail || getYouTubeThumbnailUrl(lesson.youtubeVideoId);
              return `
                <article class="card card-flush card-interactive lesson-card">
                  <div class="lesson-card__thumb">
                    <img src="${escapeHtml(thumb)}" alt="${escapeHtml(lesson.title)}" loading="lazy" />
                    <span class="badge badge-navy lesson-card__badge">Lesson ${String(lesson.lessonNumber).padStart(2, '0')}</span>
                    <a href="#/lesson/${escapeHtml(lesson.id)}" class="lesson-card__play" aria-label="Watch ${escapeHtml(lesson.title)}">
                      <span class="lesson-card__play-circle">
                        <i class="fa-solid fa-play" style="margin-left:2px;"></i>
                      </span>
                    </a>
                  </div>
                  <div class="lesson-card__body">
                    <div class="lesson-card__meta">Grade ${lesson.grade} &middot; Unit ${String(unit.number).padStart(2, '0')}</div>
                    <h3 class="lesson-card__title">${escapeHtml(lesson.title)}</h3>
                    <p class="lesson-card__desc">${escapeHtml(lesson.description)}</p>
                    <div class="lesson-card__footer">
                      <a href="#/lesson/${escapeHtml(lesson.id)}" class="btn btn-primary btn-sm btn-block">
                        <i class="fa-solid fa-play"></i> Watch Lesson
                      </a>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <div class="empty-state__icon"><i class="fa-brands fa-youtube"></i></div>
          <h3 class="empty-state__title">No Video Lessons Published for This Unit Yet</h3>
          <p class="empty-state__desc">
            Video lessons for Grade ${unit.grade} Unit ${String(unit.number).padStart(2, '0')} (${escapeHtml(unit.title)}) will appear here as soon as they are published.
          </p>
          <a href="#/lessons" class="btn btn-outline btn-sm">
            <i class="fa-solid fa-circle-play"></i> Browse Available Lessons
          </a>
        </div>
      `;

  const tutorialsHtml =
    tutorials.length > 0
      ? `
        <div class="grid grid-2">
          ${tutorials
            .map(
              (tut) => `
                <article class="card paper-card">
                  <div class="paper-card__top">
                    <div>
                      <span class="badge badge-soft">PDF Tutorial</span>
                      <h3 style="font-size:1rem;font-weight:700;margin-top:0.45rem;">${escapeHtml(tut.title)}</h3>
                    </div>
                    <i class="fa-solid fa-file-pdf" style="font-size:1.5rem;color:var(--iwa-danger);"></i>
                  </div>
                  ${tut.description ? `<p style="font-size:0.86rem;color:var(--iwa-text-secondary);">${escapeHtml(tut.description)}</p>` : ''}
                  <div class="paper-card__actions">
                    <button type="button" class="btn btn-primary btn-sm" data-preview-tutorial="${escapeHtml(tut.id)}">
                      <i class="fa-solid fa-eye"></i> Preview PDF
                    </button>
                    <a href="${escapeHtml(getGoogleDriveDownloadUrl(tut.pdfUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                      <i class="fa-solid fa-download"></i> Download
                    </a>
                  </div>
                </article>
              `
            )
            .join('')}
        </div>
      `
      : `
        <div class="empty-state">
          <div class="empty-state__icon"><i class="fa-solid fa-file-pdf"></i></div>
          <h3 class="empty-state__title">Unit PDF Tutorials Coming Soon</h3>
          <p class="empty-state__desc">
            Tamil Medium PDF notes and practice worksheets for Unit ${String(unit.number).padStart(2, '0')} will be linked from Google Drive once uploaded.
          </p>
          <a href="#/books" class="btn btn-accent btn-sm">
            <i class="fa-solid fa-book-open"></i> Check Grade ${unit.grade} ICT Notes Book
          </a>
        </div>
      `;

  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <a href="#/syllabus">Syllabus</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <a href="#/syllabus/grade-${unit.grade}">Grade ${unit.grade} ICT</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Unit ${String(unit.number).padStart(2, '0')}</span>
        </nav>

        <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;margin-top:0.9rem;">
          <span class="badge badge-accent">Grade ${unit.grade} &middot; Unit ${String(unit.number).padStart(2, '0')}</span>
          <span class="badge" style="background:rgba(255,255,255,0.14);color:#FFF;">Tamil Medium</span>
        </div>

        <h1 class="page-header__title">${escapeHtml(unit.title)}</h1>
        <p style="font-size:0.98rem;color:var(--iwa-yellow-400);font-weight:500;margin-top:0.25rem;">
          ${escapeHtml(unit.tamilTitle)}
        </p>
        <p class="page-header__desc">${escapeHtml(unit.description)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-circle-play"></i> Video Learning</span>
            <h2 class="section-title">Unit Video Lessons</h2>
          </div>
          <a href="#/lessons/grade-${unit.grade}" class="btn btn-outline btn-sm">
            All Grade ${unit.grade} Lessons
          </a>
        </div>
        ${lessonsHtml}

        <div class="section-header" style="margin-top:3.5rem;">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-file-pdf"></i> Study Materials</span>
            <h2 class="section-title">Unit Tutorials &amp; Notes</h2>
          </div>
          <a href="#/past-papers" class="btn btn-outline btn-sm">Past Papers Library</a>
        </div>
        ${tutorialsHtml}

        <nav class="unit-pager" aria-label="Unit pagination">
          <div>
            ${
              prevUnit
                ? `<a href="#/syllabus/unit/${escapeHtml(prevUnit.id)}" class="btn btn-outline btn-sm">
                    <i class="fa-solid fa-arrow-left"></i> Unit ${String(prevUnit.number).padStart(2, '0')}: ${escapeHtml(prevUnit.title)}
                  </a>`
                : `<a href="#/syllabus/grade-${unit.grade}" class="btn btn-ghost btn-sm">
                    <i class="fa-solid fa-list"></i> Back to Grade ${unit.grade} Syllabus
                  </a>`
            }
          </div>
          <div>
            ${
              nextUnit
                ? `<a href="#/syllabus/unit/${escapeHtml(nextUnit.id)}" class="btn btn-primary btn-sm">
                    Unit ${String(nextUnit.number).padStart(2, '0')}: ${escapeHtml(nextUnit.title)} <i class="fa-solid fa-arrow-right"></i>
                  </a>`
                : `<a href="#/syllabus" class="btn btn-primary btn-sm">
                    Explore Full Syllabus <i class="fa-solid fa-arrow-right"></i>
                  </a>`
            }
          </div>
        </nav>
      </div>
    </section>
  `;
}

export function bindUnitDetailEvents(container, unitId) {
  const tutorials = getTutorialsForUnit(unitId);
  container.querySelectorAll('[data-preview-tutorial]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preview-tutorial');
      const tut = tutorials.find((t) => t.id === id);
      if (tut) openTutorialPreview(tut);
    });
  });
}
