/**
 * Phase 02 — IWA Book Store Page
 * Route: #/books
 */

import { INITIAL_BOOKS } from '../data/siteData.js';
import { formatLkr } from '../utils/media.js';
import { escapeHtml } from '../utils/ui.js';
import { openBookOrderModal } from '../components/bookOrderModal.js';

function renderBookProductCard(book) {
  return `
    <article class="card card-interactive book-card">
      <div class="book-card__cover">
        <img src="${escapeHtml(book.coverImage)}" alt="${escapeHtml(book.name)}" loading="lazy" />
      </div>
      <div class="book-card__body">
        <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
          <span class="badge badge-navy">${escapeHtml(book.grade)}</span>
          <span class="badge badge-success">${book.available ? 'In Stock' : 'Out of Stock'}</span>
          ${book.badge ? `<span class="badge badge-accent">${escapeHtml(book.badge)}</span>` : ''}
        </div>

        <h3 class="book-card__title">${escapeHtml(book.name)}</h3>
        <p style="font-size:0.8rem;color:var(--iwa-navy-600);font-weight:500;margin-top:0.25rem;">
          ${escapeHtml(book.tamilSummary)}
        </p>
        <p class="book-card__desc">${escapeHtml(book.description)}</p>

        <div class="book-card__price-row">
          <span class="book-card__price">${formatLkr(book.priceLkr)}</span>
          <span style="font-size:0.75rem;color:var(--iwa-text-muted);">Tamil Medium Print Edition</span>
        </div>

        <div class="book-card__actions">
          <a href="#/books/${escapeHtml(book.id)}" class="btn btn-outline btn-sm">
            <i class="fa-solid fa-eye"></i> View Details
          </a>
          <button
            type="button"
            class="btn btn-accent btn-sm"
            data-order-book="${escapeHtml(book.id)}"
            ${book.available ? '' : 'disabled'}
          >
            <i class="fa-brands fa-whatsapp"></i> Order Now
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderBooksPage() {
  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Books</span>
        </nav>
        <h1 class="page-header__title">IWA Learning Books</h1>
        <p class="page-header__desc">
          Specially Designed ICT Learning Materials for GCE Ordinary Level Students. Complete Tamil Medium short notes books authored by HM. Ahshaan.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filter-bar">
          <div class="filter-pills" role="tablist" aria-label="Filter books by grade">
            <button type="button" class="filter-pill is-active" data-book-grade="all" role="tab" aria-selected="true">
              All Books (${INITIAL_BOOKS.length})
            </button>
            <button type="button" class="filter-pill" data-book-grade="10" role="tab" aria-selected="false">
              Grade 10
            </button>
            <button type="button" class="filter-pill" data-book-grade="11" role="tab" aria-selected="false">
              Grade 11
            </button>
          </div>
          <span style="font-size:0.84rem;color:var(--iwa-text-muted);">
            <i class="fa-brands fa-whatsapp" style="color:var(--iwa-success);"></i> Direct WhatsApp Ordering &middot; Islandwide Delivery
          </span>
        </div>

        <div id="books-catalog-grid" class="grid grid-2">
          ${INITIAL_BOOKS.map(renderBookProductCard).join('')}
        </div>

        <!-- Ordering How-It-Works Info Strip -->
        <div class="card" style="margin-top:3rem;background:var(--iwa-navy-50);">
          <div class="grid grid-3">
            <div style="display:flex;gap:0.85rem;align-items:flex-start;">
              <div class="unit-card__icon" style="width:42px;height:42px;"><i class="fa-solid fa-book"></i></div>
              <div>
                <h3 style="font-size:0.95rem;font-weight:700;">1. Select Your Book</h3>
                <p style="font-size:0.82rem;color:var(--iwa-text-secondary);margin-top:0.2rem;">
                  Choose Grade 10 or Grade 11 ICT Short Notes Book and inspect full details.
                </p>
              </div>
            </div>
            <div style="display:flex;gap:0.85rem;align-items:flex-start;">
              <div class="unit-card__icon" style="width:42px;height:42px;"><i class="fa-brands fa-whatsapp"></i></div>
              <div>
                <h3 style="font-size:0.95rem;font-weight:700;">2. Confirm via WhatsApp</h3>
                <p style="font-size:0.82rem;color:var(--iwa-text-secondary);margin-top:0.2rem;">
                  Enter your name, quantity, and delivery address to send a formatted order to 0742663484.
                </p>
              </div>
            </div>
            <div style="display:flex;gap:0.85rem;align-items:flex-start;">
              <div class="unit-card__icon" style="width:42px;height:42px;"><i class="fa-solid fa-truck-fast"></i></div>
              <div>
                <h3 style="font-size:0.95rem;font-weight:700;">3. Fast Dispatch</h3>
                <p style="font-size:0.82rem;color:var(--iwa-text-secondary);margin-top:0.2rem;">
                  Receive delivery confirmation and dispatch updates directly on WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindBooksPageEvents(container) {
  const grid = container.querySelector('#books-catalog-grid');
  const filterBtns = container.querySelectorAll('[data-book-grade]');

  const attachOrderHandlers = () => {
    grid?.querySelectorAll('[data-order-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const book = INITIAL_BOOKS.find((b) => b.id === btn.getAttribute('data-order-book'));
        if (book) openBookOrderModal(book, 1);
      });
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const gradeFilter = btn.getAttribute('data-book-grade');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      const list =
        gradeFilter === 'all'
          ? INITIAL_BOOKS
          : INITIAL_BOOKS.filter((b) => String(b.gradeNumber) === gradeFilter);

      if (grid) {
        grid.innerHTML = list.map(renderBookProductCard).join('');
        attachOrderHandlers();
      }
    });
  });

  attachOrderHandlers();
}
