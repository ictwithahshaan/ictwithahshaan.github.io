/**
 * IWA Book Store — Floating Store Icon, Slide-Out Drawer, Shopping Cart & WhatsApp Ordering
 *
 * Uses verified existing book covers (images/g10book.jpg, images/g11book.jpg)
 * and verified prices (LKR 2,500) from the repository.
 * Pure client-side module — no backend, no login, no online payment processing.
 */

export const BOOK_STORE_CONFIG = {
  whatsappNumber: '94742663484',
  currency: 'LKR',
  books: [
    {
      id: 'grade-10-ict-notes',
      name: 'Grade 10 ICT Notes Book',
      grade: 'Grade 10',
      medium: 'Tamil Medium',
      units: '09 Units',
      priceLkr: 2500,
      available: true,
      coverImage: './images/g10book.jpg',
      isSpreadCover: true,
      tamilSummary:
        'தரம் 10 பாடப்பரப்பிலுள்ள 09 அலகுகளையும் Short Notes ஆக மாற்றி இந்த புத்தகம் வடிவமைக்கப்பட்டுள்ளது.',
      description:
        'Complete GCE O/L Grade 10 ICT short notes book in Tamil Medium covering all 09 syllabus units with clear diagrams and exam-focused summaries.',
      features: [
        'Covers all 09 Grade 10 ICT syllabus units completely',
        'Simple Tamil Medium explanations with visual diagrams',
        'Exam-focused short notes for fast term & O/L revision',
        'Authored by HM. Ahshaan for Sri Lankan GCE O/L students',
      ],
    },
    {
      id: 'grade-11-ict-notes',
      name: 'Grade 11 ICT Notes Book',
      grade: 'Grade 11',
      medium: 'Tamil Medium',
      units: '06 Units',
      priceLkr: 2500,
      available: true,
      coverImage: './images/g11book.jpg',
      isSpreadCover: true,
      tamilSummary:
        'தரம் 11 பாடப்பரப்பிலுள்ள 06 அலகுகளையும் Short Notes ஆக மாற்றி இந்த புத்தகம் வடிவமைக்கப்பட்டுள்ளது.',
      description:
        'Complete GCE O/L Grade 11 ICT short notes book in Tamil Medium covering all 06 units including Pascal programming, SDLC, Multimedia, and HTML.',
      features: [
        'Covers all 06 Grade 11 ICT syllabus units completely',
        'Clear Pascal programming & HTML examples',
        'Structured exam answer presentation tips',
        'Authored by HM. Ahshaan for Sri Lankan GCE O/L students',
      ],
    },
  ],
};

/* ---------- Pure Helper & Validation Functions (Testable in Node) ---------- */

export function isBookOrderable(book) {
  return Boolean(
    book &&
      book.available === true &&
      typeof book.priceLkr === 'number' &&
      Number.isFinite(book.priceLkr) &&
      book.priceLkr > 0
  );
}

export function formatPriceLkr(priceLkr) {
  if (typeof priceLkr !== 'number' || !Number.isFinite(priceLkr) || priceLkr <= 0) {
    return 'Price to be updated';
  }
  return `LKR ${priceLkr.toLocaleString('en-LK')}`;
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createCartStore(books = BOOK_STORE_CONFIG.books) {
  const quantities = new Map();

  const findBook = (bookId) => books.find((b) => b.id === bookId) || null;

  const addItem = (bookId, qty = 1) => {
    const book = findBook(bookId);
    if (!isBookOrderable(book)) {
      return { ok: false, reason: 'This book cannot be added until its price and availability are confirmed.' };
    }
    const delta = Math.max(1, Math.min(20, parseInt(String(qty), 10) || 1));
    const current = quantities.get(bookId) || 0;
    quantities.set(bookId, Math.min(20, current + delta));
    return { ok: true, quantity: quantities.get(bookId) };
  };

  const setQuantity = (bookId, qty) => {
    const book = findBook(bookId);
    if (!isBookOrderable(book)) {
      quantities.delete(bookId);
      return { ok: false, reason: 'Unpriced or unavailable item removed.' };
    }
    const parsed = parseInt(String(qty), 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      quantities.delete(bookId);
      return { ok: true, quantity: 0 };
    }
    const clamped = Math.min(20, parsed);
    quantities.set(bookId, clamped);
    return { ok: true, quantity: clamped };
  };

  const increment = (bookId) => setQuantity(bookId, (quantities.get(bookId) || 0) + 1);
  const decrement = (bookId) => setQuantity(bookId, (quantities.get(bookId) || 0) - 1);

  const removeItem = (bookId) => {
    quantities.delete(bookId);
  };

  const clear = () => {
    quantities.clear();
  };

  const getSummary = () => {
    const items = [];
    let totalItems = 0;
    let totalAmount = 0;
    let hasInvalidItems = false;

    for (const [bookId, quantity] of quantities.entries()) {
      const book = findBook(bookId);
      if (!book || quantity <= 0) continue;
      if (!isBookOrderable(book)) {
        hasInvalidItems = true;
        continue;
      }
      const subtotal = book.priceLkr * quantity;
      items.push({
        book,
        quantity,
        unitPrice: book.priceLkr,
        subtotal,
      });
      totalItems += quantity;
      totalAmount += subtotal;
    }

    return {
      items,
      totalItems,
      totalAmount,
      hasInvalidItems,
      canCheckout: items.length > 0 && !hasInvalidItems && totalAmount > 0,
    };
  };

  return {
    addItem,
    setQuantity,
    increment,
    decrement,
    removeItem,
    clear,
    getSummary,
  };
}

export function validateOrderForm(customer = {}, cartSummary) {
  const fullName = String(customer.fullName || '').trim();
  const contactNumber = String(customer.contactNumber || '').trim();
  const deliveryAddress = String(customer.deliveryAddress || '').trim();

  const errors = {};
  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digitsOnly = contactNumber.replace(/[^0-9]/g, '');
  if (!/^[0-9+\s()-]{9,18}$/.test(contactNumber) || digitsOnly.length < 9 || digitsOnly.length > 15) {
    errors.contactNumber = 'Enter a valid WhatsApp / contact number (e.g. 074 2663484).';
  }

  if (deliveryAddress.length < 8) {
    errors.deliveryAddress = 'Please enter your complete delivery address (house/street & city).';
  }

  if (!cartSummary || !cartSummary.items || cartSummary.items.length === 0) {
    errors.cart = 'Please add at least one book to your cart before ordering.';
  } else if (!cartSummary.canCheckout) {
    errors.cart = 'Checkout is unavailable for books without a configured price.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { fullName, contactNumber, deliveryAddress },
  };
}

export function buildWhatsAppOrderMessage(customer, cartSummary) {
  const orderBlocks = cartSummary.items
    .map((item) =>
      [
        item.book.name,
        `Quantity: ${item.quantity}`,
        `Unit Price: LKR ${item.unitPrice.toLocaleString('en-LK')}`,
        `Subtotal: LKR ${item.subtotal.toLocaleString('en-LK')}`,
      ].join('\n')
    )
    .join('\n\n');

  return [
    'Hello ICT With Ahshaan!',
    '',
    'I would like to place an order for ICT books.',
    '',
    'Customer Details:',
    `Name: ${customer.fullName}`,
    `Contact Number: ${customer.contactNumber}`,
    `Delivery Address: ${customer.deliveryAddress}`,
    '',
    'Order Details:',
    orderBlocks,
    '',
    `Total Order Amount: LKR ${cartSummary.totalAmount.toLocaleString('en-LK')}`,
    '',
    'Please confirm the availability and delivery details.',
    '',
    'Thank you!',
  ].join('\n');
}

export function buildWhatsAppOrderUrl(
  customer,
  cartSummary,
  whatsappNumber = BOOK_STORE_CONFIG.whatsappNumber
) {
  const message = buildWhatsAppOrderMessage(customer, cartSummary);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ---------- Lucide-Style Crisp SVG Icons ---------- */

const ICON_BOOK_OPEN = `
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 7v14" />
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
  </svg>
`;

const ICON_CLOSE = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
`;

const ICON_BAG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
`;

const ICON_TRASH = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
`;

/* ---------- Interactive Floating Store & Drawer Controller ---------- */

export function initIwaBookStore() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('iwa-store-fab')) return;

  const cart = createCartStore(BOOK_STORE_CONFIG.books);
  const cardQuantities = new Map(BOOK_STORE_CONFIG.books.map((b) => [b.id, 1]));

  let isOpen = false;
  let activeView = 'catalog'; // 'catalog' | 'details' | 'cart' | 'checkout'
  let detailBookId = null;
  let lastPreparedUrl = '';
  let customerDraft = { fullName: '', contactNumber: '', deliveryAddress: '' };
  let formErrors = {};

  // Mount root container cleanly at end of body without touching existing DOM
  const mount = document.createElement('div');
  mount.id = 'iwa-bookstore-root';
  mount.innerHTML = `
    <!-- Floating IWA Book Store Icon -->
    <div class="iwa-fab-wrap">
      <button
        type="button"
        id="iwa-store-fab"
        class="iwa-fab"
        aria-label="Open IWA Book Store"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="iwa-store-drawer"
      >
        ${ICON_BOOK_OPEN}
        <span class="iwa-fab__badge" id="iwa-fab-badge" hidden>0</span>
        <span class="iwa-fab__tooltip" role="tooltip">IWA Book Store</span>
      </button>
    </div>

    <!-- Drawer Backdrop -->
    <div id="iwa-store-backdrop" class="iwa-store-backdrop" aria-hidden="true"></div>

    <!-- Compact Slide-Out Book Store Drawer (Hidden by Default) -->
    <aside
      id="iwa-store-drawer"
      class="iwa-store-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iwa-store-title"
      aria-hidden="true"
      tabindex="-1"
    >
      <div class="iwa-store__header">
        <div>
          <h2 id="iwa-store-title" class="iwa-store__title">IWA Book Store</h2>
          <p class="iwa-store__subtitle">Choose Your ICT Learning Books</p>
        </div>
        <button
          type="button"
          id="iwa-store-close"
          class="iwa-store__close"
          aria-label="Close IWA Book Store"
        >
          ${ICON_CLOSE}
        </button>
      </div>

      <div class="iwa-store__tabs" role="tablist" aria-label="Book Store Views">
        <button type="button" class="iwa-store__tab" data-store-tab="catalog" role="tab">
          Books
        </button>
        <button type="button" class="iwa-store__tab" data-store-tab="cart" role="tab">
          ${ICON_BAG} <span id="iwa-tab-cart-label">Cart (0)</span>
        </button>
        <button type="button" class="iwa-store__tab" data-store-tab="checkout" role="tab">
          Order Now
        </button>
      </div>

      <div id="iwa-store-feedback" class="iwa-store__toast" role="status" aria-live="polite" hidden></div>

      <div id="iwa-store-body" class="iwa-store__body"></div>

      <div id="iwa-store-footer" class="iwa-store__footer"></div>
    </aside>
  `;
  document.body.appendChild(mount);

  const fabBtn = document.getElementById('iwa-store-fab');
  const fabBadge = document.getElementById('iwa-fab-badge');
  const backdrop = document.getElementById('iwa-store-backdrop');
  const drawer = document.getElementById('iwa-store-drawer');
  const closeBtn = document.getElementById('iwa-store-close');
  const bodyEl = document.getElementById('iwa-store-body');
  const footerEl = document.getElementById('iwa-store-footer');
  const feedbackEl = document.getElementById('iwa-store-feedback');
  const cartTabLabel = document.getElementById('iwa-tab-cart-label');

  let feedbackTimer = null;
  function showFeedback(text) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.hidden = false;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackEl.hidden = true;
    }, 3000);
  }

  function renderCoverMarkup(book, fullSpread = false) {
    if (book.coverImage) {
      const descriptiveAlt = `${book.name} (${book.medium}, ${book.units}) — iWA ICT With Ahshaan`;
      if (fullSpread) {
        return `
          <img
            src="${escapeHtml(book.coverImage)}"
            alt="${escapeHtml(descriptiveAlt)} full cover"
            class="iwa-book-detail__img"
            loading="lazy"
          />
        `;
      }
      const spreadClass = book.isSpreadCover ? ' iwa-book-cover--spread' : '';
      return `
        <div class="iwa-book-cover${spreadClass}">
          <img
            src="${escapeHtml(book.coverImage)}"
            alt="${escapeHtml(descriptiveAlt)} front cover"
            class="iwa-book-item__img"
            loading="lazy"
          />
        </div>
      `;
    }
    return `
      <div class="iwa-book-placeholder" role="img" aria-label="${escapeHtml(book.name)} cover placeholder">
        <span>${escapeHtml(book.grade)}</span>
        <small>Cover Coming Soon</small>
      </div>
    `;
  }

  function syncChrome(summary) {
    if (fabBadge) {
      fabBadge.textContent = String(summary.totalItems);
      fabBadge.hidden = summary.totalItems === 0;
    }
    if (cartTabLabel) {
      cartTabLabel.textContent = `Cart (${summary.totalItems})`;
    }
    drawer.querySelectorAll('[data-store-tab]').forEach((tabBtn) => {
      const target = tabBtn.getAttribute('data-store-tab');
      const isCurrent =
        target === activeView || (activeView === 'details' && target === 'catalog');
      tabBtn.classList.toggle('is-active', isCurrent);
      tabBtn.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function renderCatalogView() {
    const cardsHtml = BOOK_STORE_CONFIG.books
      .map((book) => {
        const orderable = isBookOrderable(book);
        const qty = cardQuantities.get(book.id) || 1;
        return `
          <article class="iwa-book-item">
            <div class="iwa-book-item__media">
              ${renderCoverMarkup(book, false)}
            </div>
            <div class="iwa-book-item__content">
              <div class="iwa-book-item__badges">
                <span class="iwa-pill iwa-pill--blue">${escapeHtml(book.grade)}</span>
                <span class="iwa-pill iwa-pill--dark">${escapeHtml(book.units)}</span>
              </div>
              <h3 class="iwa-book-item__name">${escapeHtml(book.name)}</h3>
              <p class="iwa-book-item__meta">${escapeHtml(book.medium)} &middot; ${escapeHtml(book.units)}</p>
              <div class="iwa-book-item__price ${orderable ? '' : 'is-unpriced'}">
                ${escapeHtml(formatPriceLkr(book.priceLkr))}
              </div>

              <div class="iwa-book-item__actions">
                <div class="iwa-qty iwa-qty--card" role="group" aria-label="Quantity for ${escapeHtml(book.name)}">
                  <button type="button" class="iwa-qty__btn" data-card-dec="${escapeHtml(book.id)}" aria-label="Decrease quantity" ${qty <= 1 || !orderable ? 'disabled' : ''}>&minus;</button>
                  <span class="iwa-qty__val">${qty}</span>
                  <button type="button" class="iwa-qty__btn" data-card-inc="${escapeHtml(book.id)}" aria-label="Increase quantity" ${qty >= 20 || !orderable ? 'disabled' : ''}>+</button>
                </div>

                <button
                  type="button"
                  class="iwa-btn iwa-btn--blue iwa-book-item__add"
                  data-add-to-cart="${escapeHtml(book.id)}"
                  ${orderable ? '' : 'disabled'}
                >
                  ${orderable ? 'Add to Cart' : 'Unavailable'}
                </button>

                <button type="button" class="iwa-link-btn iwa-book-item__details" data-view-details="${escapeHtml(book.id)}">
                  View Details &rarr;
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `<div class="iwa-book-list">${cardsHtml}</div>`;
  }

  function renderDetailsView() {
    const book = BOOK_STORE_CONFIG.books.find((b) => b.id === detailBookId);
    if (!book) {
      activeView = 'catalog';
      return renderCatalogView();
    }
    const orderable = isBookOrderable(book);
    const qty = cardQuantities.get(book.id) || 1;

    return `
      <div class="iwa-book-detail">
        <button type="button" class="iwa-back-btn" data-store-tab="catalog">
          &larr; Back to Books
        </button>

        <div class="iwa-book-detail__media">
          ${renderCoverMarkup(book, true)}
        </div>

        <div class="iwa-book-item__badges" style="margin-top:0.85rem;">
          <span class="iwa-pill iwa-pill--blue">${escapeHtml(book.grade)}</span>
          <span class="iwa-pill iwa-pill--dark">${escapeHtml(book.medium)}</span>
          <span class="iwa-pill iwa-pill--yellow">${escapeHtml(book.units)}</span>
        </div>

        <h3 class="iwa-book-detail__title">${escapeHtml(book.name)}</h3>
        <div class="iwa-book-item__price ${orderable ? '' : 'is-unpriced'}" style="font-size:1.25rem;margin-top:0.35rem;">
          ${escapeHtml(formatPriceLkr(book.priceLkr))}
        </div>

        <p class="iwa-book-detail__tamil" lang="ta">${escapeHtml(book.tamilSummary)}</p>
        <p class="iwa-book-detail__desc">${escapeHtml(book.description)}</p>

        <ul class="iwa-book-detail__features">
          ${book.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>

        <div class="iwa-book-detail__actions">
          <div class="iwa-qty" role="group" aria-label="Quantity for ${escapeHtml(book.name)}">
            <button type="button" class="iwa-qty__btn" data-card-dec="${escapeHtml(book.id)}" aria-label="Decrease quantity" ${qty <= 1 || !orderable ? 'disabled' : ''}>&minus;</button>
            <span class="iwa-qty__val">${qty}</span>
            <button type="button" class="iwa-qty__btn" data-card-inc="${escapeHtml(book.id)}" aria-label="Increase quantity" ${qty >= 20 || !orderable ? 'disabled' : ''}>+</button>
          </div>
          <button type="button" class="iwa-btn iwa-btn--blue" data-add-to-cart="${escapeHtml(book.id)}" ${orderable ? '' : 'disabled'}>
            Add to Cart
          </button>
          <button type="button" class="iwa-btn iwa-btn--whatsapp" data-buy-now="${escapeHtml(book.id)}" ${orderable ? '' : 'disabled'}>
            Order Now
          </button>
        </div>
      </div>
    `;
  }

  function renderCartView(summary) {
    if (summary.items.length === 0) {
      return `
        <div class="iwa-empty">
          <div class="iwa-empty__icon">${ICON_BAG}</div>
          <h3 class="iwa-empty__title">Your Cart is Empty</h3>
          <p class="iwa-empty__desc">Select Grade 10 or Grade 11 ICT Notes Books to start your WhatsApp order.</p>
          <button type="button" class="iwa-btn iwa-btn--blue" data-store-tab="catalog">
            Browse IWA Books
          </button>
        </div>
      `;
    }

    const rowsHtml = summary.items
      .map(
        ({ book, quantity, unitPrice, subtotal }) => `
          <div class="iwa-cart-row">
            <div class="iwa-cart-row__thumb">
              ${renderCoverMarkup(book, false)}
            </div>
            <div class="iwa-cart-row__info">
              <div class="iwa-cart-row__name">${escapeHtml(book.name)}</div>
              <div class="iwa-cart-row__unit">${escapeHtml(formatPriceLkr(unitPrice))} each</div>
              <div class="iwa-cart-row__bottom">
                <div class="iwa-qty" role="group" aria-label="Cart quantity for ${escapeHtml(book.name)}">
                  <button type="button" class="iwa-qty__btn" data-cart-dec="${escapeHtml(book.id)}" aria-label="Decrease cart quantity">&minus;</button>
                  <span class="iwa-qty__val">${quantity}</span>
                  <button type="button" class="iwa-qty__btn" data-cart-inc="${escapeHtml(book.id)}" aria-label="Increase cart quantity" ${quantity >= 20 ? 'disabled' : ''}>+</button>
                </div>
                <span class="iwa-cart-row__sub">${escapeHtml(formatPriceLkr(subtotal))}</span>
              </div>
            </div>
            <button type="button" class="iwa-icon-del" data-cart-remove="${escapeHtml(book.id)}" aria-label="Remove ${escapeHtml(book.name)}">
              ${ICON_TRASH}
            </button>
          </div>
        `
      )
      .join('');

    return `
      <div class="iwa-cart-list">${rowsHtml}</div>
      <div class="iwa-summary-box">
        <div class="iwa-summary-row">
          <span>Selected Books</span>
          <span>${summary.totalItems} ${summary.totalItems === 1 ? 'copy' : 'copies'}</span>
        </div>
        <div class="iwa-summary-row iwa-summary-row--total">
          <span>Total Amount</span>
          <span>${escapeHtml(formatPriceLkr(summary.totalAmount))}</span>
        </div>
      </div>
    `;
  }

  function renderCheckoutView(summary) {
    if (!summary.canCheckout) {
      return `
        <div class="iwa-empty">
          <div class="iwa-empty__icon">${ICON_BAG}</div>
          <h3 class="iwa-empty__title">Add Books Before Ordering</h3>
          <p class="iwa-empty__desc">Please add at least one available, priced ICT Notes Book to your cart before filling out the WhatsApp order form.</p>
          <button type="button" class="iwa-btn iwa-btn--blue" data-store-tab="catalog">
            Select Books
          </button>
        </div>
      `;
    }

    const orderSummaryLines = summary.items
      .map(
        ({ book, quantity, unitPrice, subtotal }) => `
          <div class="iwa-checkout-line">
            <div>
              <strong>${escapeHtml(book.name)}</strong>
              <small>${quantity} &times; ${escapeHtml(formatPriceLkr(unitPrice))}</small>
            </div>
            <span>${escapeHtml(formatPriceLkr(subtotal))}</span>
          </div>
        `
      )
      .join('');

    const fallbackBanner = lastPreparedUrl
      ? `
        <div class="iwa-wa-ready" role="status">
          <strong>WhatsApp Order Draft Ready</strong>
          <p>Please send the pre-filled WhatsApp message so HM. Ahshaan can confirm stock availability and delivery details.
            <a href="${escapeHtml(lastPreparedUrl)}" target="_blank" rel="noopener noreferrer">Open WhatsApp again</a>
          </p>
        </div>
      `
      : '';

    return `
      ${fallbackBanner}

      <div class="iwa-summary-box" style="margin-top:0;">
        <div class="iwa-summary-title">Order Summary</div>
        ${orderSummaryLines}
        <div class="iwa-summary-row iwa-summary-row--total" style="margin-top:0.6rem;padding-top:0.6rem;border-top:1px solid rgba(30,136,249,0.28);">
          <span>Total Order Amount</span>
          <span>${escapeHtml(formatPriceLkr(summary.totalAmount))}</span>
        </div>
      </div>

      <form id="iwa-store-order-form" class="iwa-order-form" novalidate>
        ${formErrors.cart ? `<p class="iwa-field-err">${escapeHtml(formErrors.cart)}</p>` : ''}

        <div class="iwa-field">
          <label for="iwa-ord-name">Full Name <span class="iwa-req">*</span></label>
          <input
            id="iwa-ord-name"
            name="fullName"
            type="text"
            autocomplete="name"
            placeholder="Enter your full name"
            value="${escapeHtml(customerDraft.fullName)}"
            class="${formErrors.fullName ? 'is-invalid' : ''}"
            required
          />
          ${formErrors.fullName ? `<span class="iwa-field-err">${escapeHtml(formErrors.fullName)}</span>` : ''}
        </div>

        <div class="iwa-field">
          <label for="iwa-ord-phone">WhatsApp / Contact Number <span class="iwa-req">*</span></label>
          <input
            id="iwa-ord-phone"
            name="contactNumber"
            type="tel"
            autocomplete="tel"
            placeholder="07X XXX XXXX"
            value="${escapeHtml(customerDraft.contactNumber)}"
            class="${formErrors.contactNumber ? 'is-invalid' : ''}"
            required
          />
          ${formErrors.contactNumber ? `<span class="iwa-field-err">${escapeHtml(formErrors.contactNumber)}</span>` : ''}
        </div>

        <div class="iwa-field">
          <label for="iwa-ord-address">Delivery Address <span class="iwa-req">*</span></label>
          <textarea
            id="iwa-ord-address"
            name="deliveryAddress"
            rows="3"
            placeholder="House No, Street, Town / City"
            class="${formErrors.deliveryAddress ? 'is-invalid' : ''}"
            required
          >${escapeHtml(customerDraft.deliveryAddress)}</textarea>
          ${formErrors.deliveryAddress ? `<span class="iwa-field-err">${escapeHtml(formErrors.deliveryAddress)}</span>` : ''}
        </div>

        <p class="iwa-order-note">
          Clicking below opens WhatsApp with your pre-filled order for <strong>074 2663484</strong>. Send the message so HM. Ahshaan can confirm availability and delivery details. No online payment is collected here.
        </p>

        <button type="submit" class="iwa-btn iwa-btn--whatsapp iwa-btn--block">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          <span>Send Order via WhatsApp</span>
        </button>
      </form>
    `;
  }

  function renderFooter(summary) {
    if (activeView === 'checkout') {
      return `
        <button type="button" class="iwa-btn iwa-btn--ghost iwa-btn--block" data-store-tab="cart">
          &larr; Edit Cart (${summary.totalItems})
        </button>
      `;
    }

    if (summary.items.length === 0) {
      return `
        <div class="iwa-footer-bar">
          <span class="iwa-footer-bar__hint">Add books to order directly on WhatsApp</span>
          <span class="iwa-footer-bar__total">LKR 0</span>
        </div>
      `;
    }

    return `
      <div class="iwa-footer-bar">
        <div>
          <span class="iwa-footer-bar__hint">${summary.totalItems} ${summary.totalItems === 1 ? 'book' : 'books'} in cart</span>
          <div class="iwa-footer-bar__total">${escapeHtml(formatPriceLkr(summary.totalAmount))}</div>
        </div>
        <button type="button" class="iwa-btn iwa-btn--whatsapp" data-store-tab="checkout">
          ${activeView === 'cart' ? 'Proceed to Order' : 'Checkout'} &rarr;
        </button>
      </div>
    `;
  }

  function render() {
    const summary = cart.getSummary();
    syncChrome(summary);

    if (activeView === 'details') {
      bodyEl.innerHTML = renderDetailsView();
    } else if (activeView === 'cart') {
      bodyEl.innerHTML = renderCartView(summary);
    } else if (activeView === 'checkout') {
      bodyEl.innerHTML = renderCheckoutView(summary);
    } else {
      bodyEl.innerHTML = renderCatalogView();
    }

    footerEl.innerHTML = renderFooter(summary);
  }

  // Single delegated event handlers on drawer (prevents duplicate listeners across re-renders)
  drawer.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || !drawer.contains(btn) || btn.disabled) return;

    const cardDec = btn.getAttribute('data-card-dec');
    if (cardDec) {
      const next = Math.max(1, (cardQuantities.get(cardDec) || 1) - 1);
      cardQuantities.set(cardDec, next);
      render();
      return;
    }

    const cardInc = btn.getAttribute('data-card-inc');
    if (cardInc) {
      const next = Math.min(20, (cardQuantities.get(cardInc) || 1) + 1);
      cardQuantities.set(cardInc, next);
      render();
      return;
    }

    const addId = btn.getAttribute('data-add-to-cart');
    if (addId) {
      const qty = cardQuantities.get(addId) || 1;
      const res = cart.addItem(addId, qty);
      if (res.ok) {
        const book = BOOK_STORE_CONFIG.books.find((b) => b.id === addId);
        cardQuantities.set(addId, 1);
        lastPreparedUrl = '';
        showFeedback(`Added ${qty} × ${book?.name || 'Book'} to cart.`);
        render();
      } else {
        showFeedback(res.reason);
      }
      return;
    }

    const buyId = btn.getAttribute('data-buy-now');
    if (buyId) {
      const qty = cardQuantities.get(buyId) || 1;
      const res = cart.addItem(buyId, qty);
      if (res.ok) {
        cardQuantities.set(buyId, 1);
        lastPreparedUrl = '';
        activeView = 'checkout';
        formErrors = {};
        render();
        bodyEl.scrollTop = 0;
      } else {
        showFeedback(res.reason);
      }
      return;
    }

    const detailsId = btn.getAttribute('data-view-details');
    if (detailsId) {
      detailBookId = detailsId;
      activeView = 'details';
      render();
      bodyEl.scrollTop = 0;
      return;
    }

    const cartDec = btn.getAttribute('data-cart-dec');
    if (cartDec) {
      cart.decrement(cartDec);
      lastPreparedUrl = '';
      render();
      return;
    }

    const cartInc = btn.getAttribute('data-cart-inc');
    if (cartInc) {
      cart.increment(cartInc);
      lastPreparedUrl = '';
      render();
      return;
    }

    const cartRemove = btn.getAttribute('data-cart-remove');
    if (cartRemove) {
      cart.removeItem(cartRemove);
      lastPreparedUrl = '';
      render();
      return;
    }

    const nextView = btn.getAttribute('data-store-tab');
    if (nextView) {
      activeView = nextView;
      formErrors = {};
      render();
      bodyEl.scrollTop = 0;
    }
  });

  drawer.addEventListener('input', (e) => {
    const field = e.target;
    if (field && field.matches('#iwa-store-order-form input, #iwa-store-order-form textarea')) {
      customerDraft[field.name] = field.value;
      lastPreparedUrl = '';
    }
  });

  drawer.addEventListener('submit', (e) => {
    const orderForm = e.target;
    if (!orderForm || orderForm.id !== 'iwa-store-order-form') return;
    e.preventDefault();

    const formData = new FormData(orderForm);
    customerDraft = {
      fullName: String(formData.get('fullName') || ''),
      contactNumber: String(formData.get('contactNumber') || ''),
      deliveryAddress: String(formData.get('deliveryAddress') || ''),
    };

    const summary = cart.getSummary();
    const check = validateOrderForm(customerDraft, summary);
    formErrors = check.errors;

    if (!check.valid) {
      render();
      const firstInvalid = drawer.querySelector('.is-invalid');
      firstInvalid?.focus();
      return;
    }

    const waUrl = buildWhatsAppOrderUrl(check.sanitized, summary);
    lastPreparedUrl = waUrl;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showFeedback('WhatsApp opened with your pre-filled book order.');
    render();
    bodyEl.scrollTop = 0;
  });

  function openDrawer() {
    if (isOpen) return;
    isOpen = true;
    render();
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    drawer.setAttribute('aria-hidden', 'false');
    fabBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtn?.focus(), 60);
  }

  function closeDrawer() {
    if (!isOpen) return;
    isOpen = false;
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-hidden', 'true');
    fabBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    fabBtn?.focus();
  }

  fabBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = drawer.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIwaBookStore);
  } else {
    initIwaBookStore();
  }
}
