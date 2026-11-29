/**
 * Phase 02 — Lessons Library Page (YouTube Integration)
 * Routes: #/lessons, #/lessons/grade-10, #/lessons/grade-11
 */

import { INITIAL_LESSONS } from '../data/siteData.js';
import { getYouTubeThumbnailUrl } from '../utils/media.js';
import { escapeHtml } from '../utils/ui.js';

function renderLessonCard(lesson) {
  const thumb = lesson.thumbnail || getYouTubeThumbnailUrl(lesson.youtubeVideoId);

  return `
    <article class="card card-flush card-interactive lesson-card">
      <div class="lesson-card__thumb">
        <img src="${escapeHtml(thumb)}" alt="${escapeHtml(lesson.title)}" loading="lazy" />
        <span class="badge badge-navy lesson-card__badge">Grade ${lesson.grade}</span>
        ${
          lesson.duration
            ? `<span class="badge badge-accent" style="position:absolute;bottom:0.75rem;right:0.75rem;">${escapeHtml(lesson.duration)}</span>`
            : ''
        }
        <a
          href="#/lesson/${escapeHtml(lesson.id)}"
          class="lesson-card__play"
          aria-label="Watch ${escapeHtml(lesson.title)}"
        >
          <span class="lesson-card__play-circle">
            <i class="fa-solid fa-play" style="margin-left:2px;"></i>
          </span>
        </a>
      </div>

      <div class="lesson-card__body">
        <div class="lesson-card__meta">
          ${lesson.unitNumber > 0 ? `Unit ${String(lesson.unitNumber).padStart(2, '0')} &middot; ` : ''}${escapeHtml(lesson.unitName)}
        </div>
        <h3 class="lesson-card__title">${escapeHtml(lesson.title)}</h3>
        <p class="lesson-card__desc">${escapeHtml(lesson.description)}</p>

        <div class="lesson-card__footer">
          <a href="#/lesson/${escapeHtml(lesson.id)}" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-play"></i> Watch Lesson
          </a>
          <a href="${escapeHtml(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
            <i class="fa-brands fa-youtube" style="color:#DC2626;"></i> YouTube
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderGroupedLessons(lessons, searchQuery = '') {
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? lessons.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.unitName.toLowerCase().includes(q) ||
          `grade ${l.grade}`.includes(q)
      )
    : lessons;

  if (filtered.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state__icon"><i class="fa-brands fa-youtube"></i></div>
        <h3 class="empty-state__title">${q ? 'No Matching Lessons Found' : 'No Video Lessons Published Yet'}</h3>
        <p class="empty-state__desc">
          ${
            q
              ? `No lessons matched "${escapeHtml(searchQuery)}". Try clearing your search filter.`
              : 'New Grade 10 & Grade 11 Tamil Medium YouTube lessons will appear here once published.'
          }
        </p>
        ${
          q
            ? `<button type="button" class="btn btn-outline btn-sm" data-clear-lesson-search>Clear Search</button>`
            : `<a href="#/syllabus" class="btn btn-outline btn-sm">Explore Syllabus</a>`
        }
      </div>
    `;
  }

  // Group by Grade -> Unit
  const gradeMap = new Map();
  for (const lesson of filtered) {
    if (!gradeMap.has(lesson.grade)) {
      gradeMap.set(lesson.grade, new Map());
    }
    const unitKey = `${lesson.unitNumber}-${lesson.unitName}`;
    const unitMap = gradeMap.get(lesson.grade);
    if (!unitMap.has(unitKey)) {
      unitMap.set(unitKey, {
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitName: lesson.unitName,
        items: [],
      });
    }
    unitMap.get(unitKey).items.push(lesson);
  }

  const sortedGrades = [...gradeMap.keys()].sort((a, b) => a - b);

  return sortedGrades
    .map((grade) => {
      const units = [...gradeMap.get(grade).values()].sort((a, b) => a.unitNumber - b.unitNumber);
      return units
        .map(
          (unitGroup) => `
            <div class="lesson-group">
              <div class="lesson-group__header">
                <h2 class="lesson-group__title">
                  <span class="badge ${grade === 11 ? 'badge-accent' : 'badge-navy'}">Grade ${grade}</span>
                  <span>
                    ${unitGroup.unitNumber > 0 ? `Unit ${String(unitGroup.unitNumber).padStart(2, '0')} &rarr; ` : ''}${escapeHtml(unitGroup.unitName)}
                  </span>
                </h2>
                ${
                  unitGroup.unitNumber > 0
                    ? `<a href="#/syllabus/unit/${escapeHtml(unitGroup.unitId)}" class="btn btn-ghost btn-sm">
                        View Unit Overview <i class="fa-solid fa-arrow-right"></i>
                      </a>`
                    : ''
                }
              </div>
              <div class="grid grid-3">
                ${unitGroup.items.map(renderLessonCard).join('')}
              </div>
            </div>
          `
        )
        .join('');
    })
    .join('');
}

export function renderLessonsPage({ grade = null, searchQuery = '' } = {}) {
  const activeGrade = grade === 10 || grade === 11 ? grade : 'all';
  const published = INITIAL_LESSONS.filter((l) => l.published);
  const scoped =
    activeGrade === 'all' ? published : published.filter((l) => l.grade === activeGrade);

  const g10Count = published.filter((l) => l.grade === 10).length;
  const g11Count = published.filter((l) => l.grade === 11).length;

  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Lessons</span>
          ${
            activeGrade !== 'all'
              ? `<i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i><span>Grade ${activeGrade}</span>`
              : ''
          }
        </nav>
        <h1 class="page-header__title">YouTube Video Lessons</h1>
        <p class="page-header__desc">
          Watch structured GCE O/L ICT Tamil Medium video lessons organized by Grade and Syllabus Unit.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="filter-pills" role="tablist" aria-label="Filter lessons by grade">
            <a href="#/lessons" class="filter-pill ${activeGrade === 'all' ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 'all'}">
              <i class="fa-solid fa-layer-group"></i> All Lessons (${published.length})
            </a>
            <a href="#/lessons/grade-10" class="filter-pill ${activeGrade === 10 ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 10}">
              <i class="fa-solid fa-graduation-cap"></i> Grade 10 (${g10Count})
            </a>
            <a href="#/lessons/grade-11" class="filter-pill ${activeGrade === 11 ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 11}">
              <i class="fa-solid fa-graduation-cap"></i> Grade 11 (${g11Count})
            </a>
          </div>

          <div class="search-field">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <label for="lessons-search" class="sr-only">Search video lessons</label>
            <input
              id="lessons-search"
              type="search"
              class="form-control"
              placeholder="Search lessons or topics..."
              value="${escapeHtml(searchQuery)}"
            />
          </div>
        </div>

        <div id="lessons-results">
          ${renderGroupedLessons(scoped, searchQuery)}
        </div>
      </div>
    </section>
  `;
}

export function bindLessonsPageEvents(container, { grade = null } = {}) {
  const input = container.querySelector('#lessons-search');
  const resultsEl = container.querySelector('#lessons-results');
  if (!input || !resultsEl) return;

  const activeGrade = grade === 10 || grade === 11 ? grade : 'all';
  const published = INITIAL_LESSONS.filter((l) => l.published);
  const scoped =
    activeGrade === 'all' ? published : published.filter((l) => l.grade === activeGrade);

  const rerender = () => {
    resultsEl.innerHTML = renderGroupedLessons(scoped, input.value);
    resultsEl.querySelectorAll('[data-clear-lesson-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = '';
        rerender();
        input.focus();
      });
    });
  };

  input.addEventListener('input', rerender);
}
