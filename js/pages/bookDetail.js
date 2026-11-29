/**
 * Phase 02 — Dedicated Book Details Page
 * Route: #/books/:bookId
 */

import { INITIAL_BOOKS, getBookById } from '../data/siteData.js';
import { formatLkr } from '../utils/media.js';
import { escapeHtml } from '../utils/ui.js';
import { openBookOrderModal } from '../components/bookOrderModal.js';

export function renderBookDetailPage(bookId) {
  const book = getBookById(bookId);

  if (!book) {
    return `
      <section class="page-header">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <a href="#/books">Books</a>
            <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
            <span>Not Found</span>
          </nav>
          <h1 class="page-header__title">Book Not Found</h1>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="empty-state">
            <div class="empty-state__icon"><i class="fa-solid fa-book-open"></i></div>
            <h2 class="empty-state__title">We couldn't find that book</h2>
            <p class="empty-state__desc">Browse our available Grade 10 &amp; Grade 11 ICT Notes Books in the IWA Book Store.</p>
            <a href="#/books" class="btn btn-primary btn-sm">
              <i class="fa-solid fa-arrow-left"></i> Back to Book Store
            </a>
          </div>
        </div>
      </section>
    `;
  }

  const otherBooks = INITIAL_BOOKS.filter((b) => b.id !== book.id);

  return `
    <section class="page-header" style="padding:2rem 0;">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <a href="#/books">IWA Learning Books</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>${escapeHtml(book.name)}</span>
        </nav>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-top:0.75rem;">
          <h1 class="page-header__title" style="margin-top:0;">${escapeHtml(book.name)}</h1>
          <a href="#/books" class="btn btn-outline-light btn-sm">
            <i class="fa-solid fa-arrow-left"></i> Back to Bookstore
          </a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="book-detail-grid">
          <!-- Large Cover Stage -->
          <div class="book-cover-stage">
            <img
              src="${escapeHtml(book.coverImage)}"
              alt="${escapeHtml(book.name)} full cover"
              class="book-cover-stage__img"
              id="book-detail-cover-img"
            />
            <div class="book-cover-stage__caption">
              <span>Full Print Cover Spread (Back &amp; Front)</span>
              <span class="badge badge-soft">${escapeHtml(book.grade)}</span>
            </div>
          </div>

          <!-- Product Information & Order Controls -->
          <div class="card">
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
              <span class="badge badge-navy">${escapeHtml(book.grade)}</span>
              <span class="badge badge-success">${book.available ? 'In Stock' : 'Out of Stock'}</span>
              ${book.badge ? `<span class="badge badge-accent">${escapeHtml(book.badge)}</span>` : ''}
            </div>

            <h2 style="font-size:1.6rem;font-weight:700;color:var(--iwa-text-primary);line-height:1.25;">
              ${escapeHtml(book.subtitle)}
            </h2>

            <p style="font-size:0.9rem;color:var(--iwa-navy-600);font-weight:500;margin-top:0.65rem;">
              ${escapeHtml(book.tamilSummary)}
            </p>

            <p style="font-size:0.94rem;color:var(--iwa-text-secondary);margin-top:0.75rem;">
              ${escapeHtml(book.description)}
            </p>

            <div style="margin:1.5rem 0;padding:1.15rem;border-radius:var(--radius-md);background:var(--iwa-navy-50);border:1px solid var(--iwa-border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
              <div>
                <span style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--iwa-text-muted);font-weight:600;display:block;">
                  Total Price
                </span>
                <span id="book-detail-total" style="font-size:1.75rem;font-weight:700;color:var(--iwa-navy-800);">
                  ${formatLkr(book.priceLkr)}
                </span>
                <span style="font-size:0.78rem;color:var(--iwa-text-muted);display:block;">
                  ${formatLkr(book.priceLkr)} per copy
                </span>
              </div>

              <div>
                <span style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--iwa-text-muted);font-weight:600;display:block;margin-bottom:0.35rem;">
                  Quantity
                </span>
                <div class="qty-selector" role="group" aria-label="Select book quantity">
                  <button type="button" class="qty-selector__btn" id="qty-dec" aria-label="Decrease quantity">
                    <i class="fa-solid fa-minus"></i>
                  </button>
                  <span class="qty-selector__val" id="qty-value" aria-live="polite">1</span>
                  <button type="button" class="qty-selector__btn" id="qty-inc" aria-label="Increase quantity">
                    <i class="fa-solid fa-plus"></i>
                  </button>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
              <button type="button" class="btn btn-accent btn-lg" id="book-detail-order-btn" style="flex:1;" ${book.available ? '' : 'disabled'}>
                <i class="fa-brands fa-whatsapp"></i> Order Now via WhatsApp
              </button>
            </div>

            <div style="margin-top:1.75rem;padding-top:1.5rem;border-top:1px solid var(--iwa-border);">
              <h3 style="font-size:1rem;font-weight:700;color:var(--iwa-text-primary);">Book Highlights &amp; Features</h3>
              <ul class="feature-check-list">
                ${book.features
                  .map(
                    (f) => `
                      <li>
                        <i class="fa-solid fa-circle-check"></i>
                        <span>${escapeHtml(f)}</span>
                      </li>
                    `
                  )
                  .join('')}
              </ul>
            </div>
          </div>
        </div>

        ${
          otherBooks.length > 0
            ? `
              <div style="margin-top:4rem;">
                <div class="section-header">
                  <div>
                    <span class="eyebrow"><i class="fa-solid fa-book-open"></i> More from IWA</span>
                    <h2 class="section-title">Also in the IWA Book Store</h2>
                  </div>
                </div>
                <div class="grid grid-2">
                  ${otherBooks
                    .map(
                      (b) => `
                        <article class="card card-interactive book-card">
                          <div class="book-card__cover">
                            <img src="${escapeHtml(b.coverImage)}" alt="${escapeHtml(b.name)}" loading="lazy" />
                          </div>
                          <div class="book-card__body">
                            <span class="badge badge-soft" style="align-self:flex-start;">${escapeHtml(b.grade)}</span>
                            <h3 class="book-card__title">${escapeHtml(b.name)}</h3>
                            <p class="book-card__desc">${escapeHtml(b.description)}</p>
                            <div class="book-card__price-row">
                              <span class="book-card__price">${formatLkr(b.priceLkr)}</span>
                            </div>
                            <div class="book-card__actions">
                              <a href="#/books/${escapeHtml(b.id)}" class="btn btn-primary btn-sm">View Book Details</a>
                            </div>
                          </div>
                        </article>
                      `
                    )
                    .join('')}
                </div>
              </div>
            `
            : ''
        }
      </div>
    </section>
  `;
}

export function bindBookDetailEvents(container, bookId) {
  const book = getBookById(bookId);
  if (!book) return;

  let qty = 1;
  const qtyEl = container.querySelector('#qty-value');
  const totalEl = container.querySelector('#book-detail-total');
  const decBtn = container.querySelector('#qty-dec');
  const incBtn = container.querySelector('#qty-inc');
  const orderBtn = container.querySelector('#book-detail-order-btn');

  const sync = () => {
    if (qtyEl) qtyEl.textContent = String(qty);
    if (totalEl) totalEl.textContent = formatLkr(book.priceLkr * qty);
    if (decBtn) decBtn.disabled = qty <= 1;
    if (incBtn) incBtn.disabled = qty >= 20;
  };

  decBtn?.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      sync();
    }
  });

  incBtn?.addEventListener('click', () => {
    if (qty < 20) {
      qty += 1;
      sync();
    }
  });

  orderBtn?.addEventListener('click', () => {
    openBookOrderModal(book, qty);
  });

  sync();
}
