/**
 * Phase 02 — Individual Lesson Player Page
 * Route: #/lesson/:lessonId
 */

import {
  INITIAL_LESSONS,
  getLessonById,
  getTutorialsForUnit,
} from '../data/siteData.js';
import {
  getGoogleDriveDownloadUrl,
  getGoogleDrivePreviewUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from '../utils/media.js';
import { escapeHtml, openModal } from '../utils/ui.js';

export function renderLessonPlayerPage(lessonId) {
  const lesson = getLessonById(lessonId);

  if (!lesson) {
    return `
      <section class="page-header">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <a href="#/lessons">Lessons</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <span>Lesson Not Found</span>
          </nav>
          <h1 class="page-header__title">Lesson Not Found</h1>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__icon"><i class="fa-brands fa-youtube"></i></div>
            <h2 class="empty-state__title">This lesson is unavailable</h2>
            <p class="empty-state__desc">The requested video lesson could not be found. Explore all available video lessons in our library.</p>
            <a href="#/lessons" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-arrow-left"></i> Back to Lessons
            </a>
          </div>
        </div>
      </section>
    `;
  }

  const published = INITIAL_LESSONS.filter((l) => l.published);
  const currentIdx = published.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? published[currentIdx - 1] : null;
  const nextLesson = currentIdx < published.length - 1 ? published[currentIdx + 1] : null;
  const embedUrl = getYouTubeEmbedUrl(lesson.youtubeVideoId || lesson.youtubeUrl);
  const tutorials = getTutorialsForUnit(lesson.unitId);

  const tutorialsHtml =
    tutorials.length > 0
      ? tutorials
          .map(
            (t) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding:0.75rem;border:1px solid var(--iwa-border);border-radius:var(--radius-md);margin-top:0.65rem;">
                <div style="display:flex;align-items:center;gap:0.65rem;min-width:0;">
                  <i class="fa-solid fa-file-pdf" style="color:var(--iwa-danger);font-size:1.15rem;"></i>
                  <span style="font-size:0.86rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.title)}</span>
                </div>
                <div style="display:flex;gap:0.4rem;flex-shrink:0;">
                  <button type="button" class="btn btn-outline btn-sm" data-lesson-tut-preview="${escapeHtml(t.id)}">Preview</button>
                  <a href="${escapeHtml(getGoogleDriveDownloadUrl(t.pdfUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Download</a>
                </div>
              </div>
            `
          )
          .join('')
      : `
        <div class="alert alert-info" style="margin-top:0.75rem;">
          <i class="fa-solid fa-file-pdf" style="color:var(--iwa-navy-600);margin-top:2px;"></i>
          <div>
            <strong>Lesson Notes &amp; Tutorials Pending</strong>
            <p style="font-size:0.82rem;color:var(--iwa-text-secondary);margin-top:0.2rem;">
              Google Drive PDF notes linked to this unit will appear here once published.
            </p>
          </div>
        </div>
      `;

  const playlistHtml = published
    .map((item) => {
      const thumb = item.thumbnail || getYouTubeThumbnailUrl(item.youtubeVideoId);
      const isCurrent = item.id === lesson.id;
      return `
        <a href="#/lesson/${escapeHtml(item.id)}" class="related-item ${isCurrent ? 'is-current' : ''}">
          <div class="related-item__thumb">
            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          </div>
          <div>
            <div class="related-item__title">${escapeHtml(item.title)}</div>
            <div class="related-item__meta">
              Grade ${item.grade}${item.unitNumber > 0 ? ` &middot; Unit ${String(item.unitNumber).padStart(2, '0')}` : ''}
              ${isCurrent ? ' &middot; <strong>Playing</strong>' : ''}
            </div>
          </div>
        </a>
      `;
    })
    .join('');

  return `
    <section class="page-header" style="padding:2rem 0;">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <a href="#/lessons">Lessons</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <a href="#/lessons/grade-${lesson.grade}">Grade ${lesson.grade}</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Lesson Player</span>
        </nav>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-top:0.75rem;">
          <h1 class="page-header__title" style="margin-top:0;">${escapeHtml(lesson.title)}</h1>
          <a href="#/lessons" class="btn btn-outline-light btn-sm">
            <i class="fa-solid fa-arrow-left"></i> Back to Lessons
          </a>
        </div>
      </div>
    </section>

    <section class="section section--compact">
      <div class="container">
        <div class="player-layout">
          <!-- Main Video Stage -->
          <div>
            <div class="player-stage">
              <div class="embed-16x9" style="border-radius:0;">
                ${
                  embedUrl
                    ? `<iframe
                        src="${escapeHtml(embedUrl)}"
                        title="${escapeHtml(lesson.title)}"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowfullscreen
                      ></iframe>`
                    : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#FFF;">Invalid YouTube URL</div>`
                }
              </div>

              <div class="player-stage__body">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
                  <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                    <span class="badge badge-navy">Grade ${lesson.grade} ICT</span>
                    <span class="badge badge-soft">
                      ${lesson.unitNumber > 0 ? `Unit ${String(lesson.unitNumber).padStart(2, '0')} · ` : ''}${escapeHtml(lesson.unitName)}
                    </span>
                    ${lesson.duration ? `<span class="badge badge-accent"><i class="fa-regular fa-clock"></i> ${escapeHtml(lesson.duration)}</span>` : ''}
                  </div>
                  <a href="${escapeHtml(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
                    <i class="fa-brands fa-youtube" style="color:#DC2626;"></i> Watch on YouTube
                  </a>
                </div>

                <h2 style="font-size:1.35rem;font-weight:700;margin-top:1rem;">${escapeHtml(lesson.title)}</h2>
                <p style="font-size:0.94rem;color:var(--iwa-text-secondary);margin-top:0.6rem;">
                  ${escapeHtml(lesson.description)}
                </p>

                <!-- Related Tutorials -->
                <div style="margin-top:1.75rem;">
                  <h3 style="font-size:1rem;font-weight:700;display:flex;align-items:center;gap:0.5rem;">
                    <i class="fa-solid fa-file-pdf" style="color:var(--iwa-navy-600);"></i>
                    Related Tutorials &amp; Lesson Notes
                  </h3>
                  ${tutorialsHtml}
                </div>

                <!-- Previous / Next Lesson Controls -->
                <div class="player-nav-row">
                  <div>
                    ${
                      prevLesson
                        ? `<a href="#/lesson/${escapeHtml(prevLesson.id)}" class="btn btn-outline btn-sm">
                            <i class="fa-solid fa-arrow-left"></i> Previous Lesson
                          </a>`
                        : `<button type="button" class="btn btn-outline btn-sm" disabled>
                            <i class="fa-solid fa-arrow-left"></i> Previous Lesson
                          </button>`
                    }
                  </div>
                  <a href="#/lessons" class="btn btn-ghost btn-sm">All Lessons</a>
                  <div>
                    ${
                      nextLesson
                        ? `<a href="#/lesson/${escapeHtml(nextLesson.id)}" class="btn btn-primary btn-sm">
                            Next Lesson <i class="fa-solid fa-arrow-right"></i>
                          </a>`
                        : `<button type="button" class="btn btn-primary btn-sm" disabled>
                            Next Lesson <i class="fa-solid fa-arrow-right"></i>
                          </button>`
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar: Related Lessons & Unit Link -->
          <aside>
            <div class="card">
              <h3 style="font-size:1rem;font-weight:700;margin-bottom:0.85rem;display:flex;align-items:center;gap:0.5rem;">
                <i class="fa-solid fa-list-ul" style="color:var(--iwa-navy-600);"></i>
                Available Lessons (${published.length})
              </h3>
              <div class="related-list">
                ${playlistHtml}
              </div>

              ${
                lesson.unitNumber > 0
                  ? `
                    <div style="margin-top:1.25rem;padding-top:1.1rem;border-top:1px solid var(--iwa-border);">
                      <a href="#/syllabus/unit/${escapeHtml(lesson.unitId)}" class="btn btn-outline btn-sm btn-block">
                        <i class="fa-solid fa-book-open"></i> Open Unit ${String(lesson.unitNumber).padStart(2, '0')} Page
                      </a>
                    </div>
                  `
                  : ''
              }
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;
}

export function bindLessonPlayerEvents(container, lessonId) {
  const lesson = getLessonById(lessonId);
  if (!lesson) return;
  const tutorials = getTutorialsForUnit(lesson.unitId);

  container.querySelectorAll('[data-lesson-tut-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lesson-tut-preview');
      const tut = tutorials.find((t) => t.id === id);
      if (!tut) return;
      openModal({
        title: tut.title,
        size: 'lg',
        bodyHtml: `<iframe class="pdf-frame" src="${escapeHtml(getGoogleDrivePreviewUrl(tut.pdfUrl))}" title="${escapeHtml(tut.title)}"></iframe>`,
        footerHtml: `
          <a href="${escapeHtml(getGoogleDriveDownloadUrl(tut.pdfUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">
            <i class="fa-solid fa-download"></i> Download PDF
          </a>
          <button type="button" class="btn btn-primary btn-sm" data-modal-close>Close</button>
        `,
      });
    });
  });
}
