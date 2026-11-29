/**
 * Phase 02 — Past Papers Library Page
 * Route: #/past-papers
 * Supports Google Drive preview/download & direct PDF links; displays a clean empty state until real PDFs are added.
 */

import { INITIAL_PAST_PAPERS, PAST_PAPER_CATEGORIES } from '../data/siteData.js';
import { getGoogleDriveDownloadUrl, getGoogleDrivePreviewUrl } from '../utils/media.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';

function openPdfPreviewModal(paper) {
  const previewUrl = getGoogleDrivePreviewUrl(paper.pdfUrl);
  const downloadUrl = getGoogleDriveDownloadUrl(paper.pdfUrl);

  if (!previewUrl) {
    showToast('PDF link is unavailable for this paper.', 'error');
    return;
  }

  openModal({
    title: `${paper.title} (${paper.year})`,
    size: 'lg',
    bodyHtml: `
      <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.9rem;">
        <span class="badge badge-navy">${escapeHtml(paper.grade)}</span>
        <span class="badge badge-soft">${escapeHtml(paper.paperType)}</span>
        <span class="badge badge-accent">${escapeHtml(paper.language || 'Tamil Medium')}</span>
      </div>
      <iframe
        class="pdf-frame"
        src="${escapeHtml(previewUrl)}"
        title="${escapeHtml(paper.title)}"
        allow="autoplay"
      ></iframe>
      <p style="font-size:0.78rem;color:var(--iwa-text-muted);margin-top:0.65rem;">
        If the embedded preview does not load on your device, use the Download PDF button below.
      </p>
    `,
    footerHtml: `
      <a href="${escapeHtml(downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm">
        <i class="fa-solid fa-download"></i> Download PDF
      </a>
      <button type="button" class="btn btn-primary btn-sm" data-modal-close>Close</button>
    `,
  });
}

function renderPaperCard(paper) {
  const downloadUrl = getGoogleDriveDownloadUrl(paper.pdfUrl);
  return `
    <article class="card card-interactive paper-card">
      <div class="paper-card__top">
        <div>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.45rem;">
            <span class="badge badge-navy">${escapeHtml(paper.grade)}</span>
            <span class="badge badge-soft">${escapeHtml(paper.year)}</span>
          </div>
          <h3 style="font-size:1.05rem;font-weight:700;color:var(--iwa-text-primary);">
            ${escapeHtml(paper.title)}
          </h3>
        </div>
        <div class="unit-card__icon" style="width:42px;height:42px;font-size:1.1rem;" aria-hidden="true">
          <i class="fa-solid fa-file-pdf"></i>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;font-size:0.8rem;color:var(--iwa-text-muted);">
        <span><i class="fa-solid fa-tag"></i> ${escapeHtml(paper.paperType)}</span>
        <span><i class="fa-solid fa-language"></i> ${escapeHtml(paper.language || 'Tamil Medium')}</span>
      </div>

      <div class="paper-card__actions">
        <button type="button" class="btn btn-primary btn-sm" data-preview-paper="${escapeHtml(paper.id)}">
          <i class="fa-solid fa-eye"></i> Preview PDF
        </button>
        <a
          href="${escapeHtml(downloadUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-accent btn-sm"
        >
          <i class="fa-solid fa-download"></i> Download PDF
        </a>
      </div>
    </article>
  `;
}

function renderPaperResults(categoryId = 'all', searchQuery = '') {
  const activeCat = PAST_PAPER_CATEGORIES.find((c) => c.id === categoryId) || PAST_PAPER_CATEGORIES[0];
  const q = searchQuery.trim().toLowerCase();

  const filtered = INITIAL_PAST_PAPERS.filter((paper) => {
    const matchesCat = categoryId === 'all' || paper.categoryId === categoryId;
    const matchesQuery =
      !q ||
      paper.title.toLowerCase().includes(q) ||
      String(paper.year).includes(q) ||
      paper.grade.toLowerCase().includes(q) ||
      paper.paperType.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  if (filtered.length > 0) {
    return `<div class="grid grid-3">${filtered.map(renderPaperCard).join('')}</div>`;
  }

  return `
    <div class="empty-state">
      <div class="empty-state__icon">
        <i class="fa-solid fa-file-pdf"></i>
      </div>
      <span class="badge badge-soft" style="margin-bottom:0.75rem;">${escapeHtml(activeCat.label)}</span>
      <h2 class="empty-state__title">No Verified PDF Papers Uploaded Yet</h2>
      <p class="empty-state__desc">
        ${
          q
            ? `No papers matched "${escapeHtml(searchQuery)}" in ${escapeHtml(activeCat.label)}.`
            : `Real Google Drive PDF links for ${escapeHtml(activeCat.label)} will appear here as soon as they are uploaded by HM. Ahshaan. Every paper will support instant in-app PDF preview and direct download.`
        }
      </p>
      <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
        ${
          q
            ? `<button type="button" class="btn btn-outline btn-sm" data-clear-paper-search>Clear Search</button>`
            : ''
        }
        <a href="#/lessons" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-circle-play"></i> Watch Video Lessons
        </a>
        <a href="#/syllabus" class="btn btn-outline btn-sm">
          <i class="fa-solid fa-list-check"></i> Browse Syllabus
        </a>
      </div>
    </div>
  `;
}

export function renderPastPapersPage() {
  const categoryPills = PAST_PAPER_CATEGORIES.map(
    (cat, idx) => `
      <button
        type="button"
        class="filter-pill ${idx === 0 ? 'is-active' : ''}"
        data-paper-cat="${escapeHtml(cat.id)}"
        role="tab"
        aria-selected="${idx === 0}"
      >
        <i class="fa-solid ${escapeHtml(cat.icon)}"></i>
        <span>${escapeHtml(cat.label)}</span>
      </button>
    `
  ).join('');

  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Past Papers</span>
        </nav>
        <h1 class="page-header__title">Past Papers &amp; Marking Schemes Library</h1>
        <p class="page-header__desc">
          Organized GCE O/L ICT exam archive covering Grade 10 &amp; Grade 11 practice sets, national past papers, model papers, and official marking schemes with instant PDF preview and download.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="filter-pills" role="tablist" aria-label="Past paper categories">
            ${categoryPills}
          </div>

          <div class="search-field">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <label for="papers-search" class="sr-only">Search past papers</label>
            <input
              id="papers-search"
              type="search"
              class="form-control"
              placeholder="Search by year, grade, or title..."
            />
          </div>
        </div>

        <div id="past-papers-results">
          ${renderPaperResults('all', '')}
        </div>

        <!-- Category Overview Cards -->
        <div style="margin-top:3.5rem;">
          <div class="section-header">
            <div>
              <span class="eyebrow"><i class="fa-solid fa-folder-open"></i> Library Structure</span>
              <h2 class="section-title">Paper Collections</h2>
              <p class="section-subtitle">Select any collection above to filter papers once uploaded via Google Drive.</p>
            </div>
          </div>

          <div class="grid grid-3">
            ${PAST_PAPER_CATEGORIES.filter((c) => c.id !== 'all')
              .map(
                (cat) => `
                  <button
                    type="button"
                    class="card card-interactive"
                    style="text-align:left;"
                    data-paper-cat-card="${escapeHtml(cat.id)}"
                  >
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
                      <div class="unit-card__icon" style="width:44px;height:44px;">
                        <i class="fa-solid ${escapeHtml(cat.icon)}"></i>
                      </div>
                      <span class="badge badge-soft">PDF Ready</span>
                    </div>
                    <h3 style="font-size:1.05rem;font-weight:700;color:var(--iwa-text-primary);">${escapeHtml(cat.label)}</h3>
                    <p style="font-size:0.84rem;color:var(--iwa-text-secondary);margin-top:0.35rem;">
                      Supports Google Drive PDF preview and one-click direct PDF downloads.
                    </p>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindPastPapersPageEvents(container) {
  let activeCategory = 'all';
  const searchInput = container.querySelector('#papers-search');
  const resultsEl = container.querySelector('#past-papers-results');
  const catButtons = container.querySelectorAll('[data-paper-cat]');

  const updateView = () => {
    if (!resultsEl) return;
    resultsEl.innerHTML = renderPaperResults(activeCategory, searchInput?.value || '');

    resultsEl.querySelectorAll('[data-preview-paper]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const paper = INITIAL_PAST_PAPERS.find((p) => p.id === btn.getAttribute('data-preview-paper'));
        if (paper) openPdfPreviewModal(paper);
      });
    });

    resultsEl.querySelectorAll('[data-clear-paper-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          updateView();
          searchInput.focus();
        }
      });
    });
  };

  const selectCategory = (catId) => {
    activeCategory = catId;
    catButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-paper-cat') === catId;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    updateView();
  };

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectCategory(btn.getAttribute('data-paper-cat')));
  });

  container.querySelectorAll('[data-paper-cat-card]').forEach((card) => {
    card.addEventListener('click', () => {
      selectCategory(card.getAttribute('data-paper-cat-card'));
      window.scrollTo({ top: 180, behavior: 'smooth' });
    });
  });

  searchInput?.addEventListener('input', updateView);
}
