/**
 * Phase 02 — Interactive Syllabus Page
 * Routes: #/syllabus, #/syllabus/grade-10, #/syllabus/grade-11
 */

import {
  COURSES,
  getCourseByGrade,
  getLessonsForUnit,
  getTutorialsForUnit,
} from '../data/siteData.js';
import { escapeHtml } from '../utils/ui.js';

function renderUnitCard(unit) {
  const lessons = getLessonsForUnit(unit.id);
  const tutorials = getTutorialsForUnit(unit.id);

  const lessonMeta =
    lessons.length > 0
      ? `<span class="badge badge-soft"><i class="fa-solid fa-circle-play"></i> ${lessons.length} ${lessons.length === 1 ? 'Lesson' : 'Lessons'} Available</span>`
      : `<span class="badge" style="background:var(--iwa-surface-alt);color:var(--iwa-text-muted);"><i class="fa-regular fa-clock"></i> Lessons Coming Soon</span>`;

  const tutorialMeta =
    tutorials.length > 0
      ? `<span class="badge badge-success"><i class="fa-solid fa-file-pdf"></i> ${tutorials.length} ${tutorials.length === 1 ? 'Tutorial' : 'Tutorials'}</span>`
      : `<span class="badge" style="background:var(--iwa-surface-alt);color:var(--iwa-text-muted);"><i class="fa-regular fa-file-pdf"></i> Tutorials Pending</span>`;

  return `
    <article class="card card-interactive unit-card">
      <div class="unit-card__head">
        <div class="unit-card__icon" aria-hidden="true">
          <i class="fa-solid ${escapeHtml(unit.icon)}"></i>
        </div>
        <span class="unit-card__num">Unit ${String(unit.number).padStart(2, '0')}</span>
      </div>

      <h3 class="unit-card__title">${escapeHtml(unit.title)}</h3>
      <p class="unit-card__tamil">${escapeHtml(unit.tamilTitle)}</p>
      <p class="unit-card__desc">${escapeHtml(unit.description)}</p>

      <div class="unit-card__meta">
        ${lessonMeta}
        ${tutorialMeta}
      </div>

      <div class="unit-card__footer">
        <a href="#/syllabus/unit/${escapeHtml(unit.id)}" class="btn btn-primary btn-block btn-sm">
          View Unit <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
    </article>
  `;
}

function renderGradeSection(course, query = '') {
  const normalizedQuery = query.trim().toLowerCase();
  const filteredUnits = normalizedQuery
    ? course.units.filter(
        (u) =>
          u.title.toLowerCase().includes(normalizedQuery) ||
          u.tamilTitle.toLowerCase().includes(normalizedQuery) ||
          u.description.toLowerCase().includes(normalizedQuery) ||
          `unit ${u.number}`.includes(normalizedQuery)
      )
    : course.units;

  const unitsContent =
    filteredUnits.length > 0
      ? `<div class="grid grid-3">${filteredUnits.map(renderUnitCard).join('')}</div>`
      : `
        <div class="empty-state">
          <div class="empty-state__icon"><i class="fa-solid fa-magnifying-glass"></i></div>
          <h3 class="empty-state__title">No matching units found</h3>
          <p class="empty-state__desc">No units in ${escapeHtml(course.shortTitle)} matched "${escapeHtml(query)}". Try another keyword or clear your search.</p>
          <button type="button" class="btn btn-outline btn-sm" data-clear-syllabus-search>Clear Search</button>
        </div>
      `;

  return `
    <div style="margin-bottom:3rem;">
      <div class="grade-banner ${course.accent ? 'grade-banner--accent' : ''}">
        <div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <span class="badge ${course.accent ? 'badge-accent' : 'badge-navy'}">${escapeHtml(course.unitCountLabel)}</span>
            <span class="badge badge-soft">Tamil Medium</span>
          </div>
          <h2 style="font-size:1.45rem;font-weight:700;color:var(--iwa-text-primary);">${escapeHtml(course.title)}</h2>
          <p style="font-size:0.88rem;color:var(--iwa-text-secondary);margin-top:0.25rem;max-width:640px;">
            ${escapeHtml(course.description)}
          </p>
        </div>
        <a href="#/lessons/grade-${course.grade}" class="btn btn-outline btn-sm">
          <i class="fa-solid fa-circle-play"></i> Grade ${course.grade} Lessons
        </a>
      </div>
      ${unitsContent}
    </div>
  `;
}

export function renderSyllabusPage({ grade = null, searchQuery = '' } = {}) {
  const activeGrade = grade === 10 || grade === 11 ? grade : 'all';
  const coursesToRender =
    activeGrade === 'all' ? COURSES : [getCourseByGrade(activeGrade)].filter(Boolean);

  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Syllabus</span>
          ${
            activeGrade !== 'all'
              ? `<i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i><span>Grade ${activeGrade} ICT</span>`
              : ''
          }
        </nav>
        <h1 class="page-header__title">GCE O/L ICT Syllabus</h1>
        <p class="page-header__desc">
          Complete Tamil Medium syllabus roadmap covering Grade 10 (09 Units) and Grade 11 (06 Units). Select any unit to explore available lessons and tutorials.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="filter-pills" role="tablist" aria-label="Filter syllabus by grade">
            <a href="#/syllabus" class="filter-pill ${activeGrade === 'all' ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 'all'}">
              <i class="fa-solid fa-layer-group"></i> All Grades (15 Units)
            </a>
            <a href="#/syllabus/grade-10" class="filter-pill ${activeGrade === 10 ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 10}">
              <i class="fa-solid fa-graduation-cap"></i> Grade 10 ICT (09 Units)
            </a>
            <a href="#/syllabus/grade-11" class="filter-pill ${activeGrade === 11 ? 'is-active' : ''}" role="tab" aria-selected="${activeGrade === 11}">
              <i class="fa-solid fa-graduation-cap"></i> Grade 11 ICT (06 Units)
            </a>
          </div>

          <div class="search-field">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <label for="syllabus-search" class="sr-only">Search syllabus units</label>
            <input
              id="syllabus-search"
              type="search"
              class="form-control"
              placeholder="Search units (e.g. Pascal, Logic Gates)..."
              value="${escapeHtml(searchQuery)}"
            />
          </div>
        </div>

        <div id="syllabus-results">
          ${coursesToRender.map((c) => renderGradeSection(c, searchQuery)).join('')}
        </div>
      </div>
    </section>
  `;
}

export function bindSyllabusPageEvents(container, { grade = null } = {}) {
  const input = container.querySelector('#syllabus-search');
  const resultsEl = container.querySelector('#syllabus-results');
  if (!input || !resultsEl) return;

  const activeGrade = grade === 10 || grade === 11 ? grade : 'all';
  const coursesToRender =
    activeGrade === 'all' ? COURSES : [getCourseByGrade(activeGrade)].filter(Boolean);

  const rerender = () => {
    resultsEl.innerHTML = coursesToRender
      .map((c) => renderGradeSection(c, input.value))
      .join('');
    resultsEl.querySelectorAll('[data-clear-syllabus-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = '';
        rerender();
        input.focus();
      });
    });
  };

  input.addEventListener('input', rerender);
}
