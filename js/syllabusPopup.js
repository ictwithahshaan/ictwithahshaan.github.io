/**
 * IWA Interactive Grade Syllabus Popup
 * Opens dedicated syllabus modals for Grade 10 (09 Units) and Grade 11 (06 Units)
 * without navigating away from the homepage.
 */

export const GRADE_SYLLABUS_DATA = {
  '10': {
    grade: 10,
    heading: 'GRADE 10 – ICT SYLLABUS',
    subtitle: 'Explore All 09 Learning Units',
    unitCountLabel: '09 UNITS',
    units: [
      'தகவல் மற்றும் தொடர்பாடல் தொழில்நுட்பவியல்',
      'கணினியை இனங்காண்போம்',
      'கணினியில் தரவுகள் எடுத்துக்காட்டப்படும் முறைகள்',
      'தருக்க வாயில்களும் பூலியன் தர்க்கங்களும்',
      'பணிசெயல் முறைகள்',
      'சொல் முறைவழிப்படுத்தல்',
      'இலத்திரனியல் விரிதாள்கள்',
      'இலத்திரனியல் நிகழ்த்துகை',
      'தரவுத்தளம்',
    ],
  },
  '11': {
    grade: 11,
    heading: 'GRADE 11 – ICT SYLLABUS',
    subtitle: 'Explore All 06 Learning Units',
    unitCountLabel: '06 UNITS',
    units: [
      'பிரச்சினைகளைத் தீர்ப்பதற்கான செயல்முறைகளை எழுதுதல்',
      'முறைமை விருத்தி வாழ்க்கை வட்டம்',
      'இணையம் மற்றும் மின்னஞ்சல்',
      'பல்லூடகப் பயன்பாடு',
      'இணையத்தளங்களை வடிவமைத்தல்',
      'சமூகமும் தகவல் மற்றும் தொடர்பாடல் தொழில்நுட்பமும்',
    ],
  },
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getSyllabusByGrade(grade) {
  const key = String(grade ?? '').trim();
  return GRADE_SYLLABUS_DATA[key] || null;
}

export function renderUnitRowsHtml(units) {
  if (!Array.isArray(units)) return '';
  return units
    .map((unitName, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return `
        <li class="syllabus-unit">
          <span class="syllabus-unit__num" aria-hidden="true">${num}</span>
          <span class="syllabus-unit__name" lang="ta">${escapeHtml(unitName)}</span>
        </li>
      `;
    })
    .join('');
}

const ICON_CLOSE = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
`;

export function initSyllabusPopup() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('iwa-syllabus-overlay')) return;

  const triggers = Array.from(document.querySelectorAll('[data-syllabus-grade]'));
  if (triggers.length === 0) return;

  const overlay = document.createElement('div');
  overlay.id = 'iwa-syllabus-overlay';
  overlay.className = 'syllabus-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div
      id="iwa-syllabus-modal"
      class="syllabus-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iwa-syllabus-title"
      aria-describedby="iwa-syllabus-subtitle"
      tabindex="-1"
    >
      <div class="syllabus-modal__header">
        <div class="syllabus-modal__heading-group">
          <span id="iwa-syllabus-badge" class="syllabus-modal__badge"></span>
          <h2 id="iwa-syllabus-title" class="syllabus-modal__title"></h2>
          <p id="iwa-syllabus-subtitle" class="syllabus-modal__subtitle"></p>
        </div>
        <button
          type="button"
          id="iwa-syllabus-close"
          class="syllabus-modal__close"
          aria-label="Close syllabus popup"
        >
          ${ICON_CLOSE}
        </button>
      </div>
      <div class="syllabus-modal__body">
        <ol id="iwa-syllabus-list" class="syllabus-list"></ol>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const modalEl = document.getElementById('iwa-syllabus-modal');
  const badgeEl = document.getElementById('iwa-syllabus-badge');
  const titleEl = document.getElementById('iwa-syllabus-title');
  const subtitleEl = document.getElementById('iwa-syllabus-subtitle');
  const listEl = document.getElementById('iwa-syllabus-list');
  const closeBtn = document.getElementById('iwa-syllabus-close');

  let isOpen = false;
  let activeTrigger = null;

  function openModal(grade, triggerEl) {
    const data = getSyllabusByGrade(grade);
    if (!data) return;

    badgeEl.textContent = data.unitCountLabel;
    titleEl.textContent = data.heading;
    subtitleEl.textContent = data.subtitle;
    listEl.innerHTML = renderUnitRowsHtml(data.units);

    if (activeTrigger && activeTrigger !== triggerEl) {
      activeTrigger.setAttribute('aria-expanded', 'false');
    }
    activeTrigger = triggerEl || null;
    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'true');
    }

    isOpen = true;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const bodyContainer = modalEl.querySelector('.syllabus-modal__body');
    if (bodyContainer) bodyContainer.scrollTop = 0;

    setTimeout(() => closeBtn?.focus(), 60);
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');

    // Keep body locked only if the Book Store drawer happens to be open
    const bookStoreOpen = document.getElementById('iwa-store-drawer')?.classList.contains('is-open');
    if (!bookStoreOpen) {
      document.body.style.overflow = '';
    }

    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger.focus();
      activeTrigger = null;
    }
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const grade = btn.getAttribute('data-syllabus-grade');
      openModal(grade, btn);
    });
  });

  closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = modalEl.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
    document.addEventListener('DOMContentLoaded', initSyllabusPopup);
  } else {
    initSyllabusPopup();
  }
}
