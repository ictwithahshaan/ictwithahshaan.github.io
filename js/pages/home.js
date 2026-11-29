/**
 * Phase 01 — Home Page
 * Hero, Feature Cards, Grade Selection, Latest Lessons, Latest Tutorials, Featured Books, Live Schedule
 */

import {
  BRAND,
  COURSES,
  FEATURE_CARDS,
  INITIAL_BOOKS,
  INITIAL_LESSONS,
  INITIAL_TUTORIALS,
} from '../data/siteData.js';
import { renderHeroIllustration } from '../components/heroIllustration.js';
import { formatLkr, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../utils/media.js';
import { closeModal, escapeHtml, openModal, showToast } from '../utils/ui.js';

function openLessonPreviewModal(lesson) {
  const embedUrl = getYouTubeEmbedUrl(lesson.youtubeVideoId || lesson.youtubeUrl);
  if (!embedUrl) {
    showToast('Invalid YouTube video URL.', 'error');
    return;
  }

  openModal({
    title: lesson.title,
    size: 'lg',
    bodyHtml: `
      <div class="embed-16x9">
        <iframe
          src="${embedUrl}"
          title="${escapeHtml(lesson.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          loading="lazy"
        ></iframe>
      </div>
      <div style="margin-top:1.25rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
        <span class="badge badge-navy">Grade ${lesson.grade} ICT</span>
        <span class="badge badge-soft">${escapeHtml(lesson.unitName)}</span>
      </div>
      <p style="margin-top:0.85rem;font-size:0.9rem;color:var(--iwa-text-secondary);">
        ${escapeHtml(lesson.description)}
      </p>
    `,
    footerHtml: `
      <a href="${escapeHtml(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
        <i class="fa-brands fa-youtube"></i> Open on YouTube
      </a>
      <button type="button" class="btn btn-primary btn-sm" data-modal-close>Close</button>
    `,
  });
}

export function openEnrollModal(contextLabel = 'Zoom Live Class') {
  openModal({
    title: `Enroll / Inquiry — ${contextLabel}`,
    bodyHtml: `
      <p style="font-size:0.875rem;color:var(--iwa-text-secondary);margin-bottom:1.1rem;">
        Submit your details to connect directly via WhatsApp with HM. Ahshaan (<strong>${BRAND.phone}</strong>).
      </p>
      <form id="iwa-enroll-form" novalidate>
        <div class="form-group">
          <label class="form-label" for="enr-name">Student Name <span class="required">*</span></label>
          <input class="form-control" id="enr-name" name="name" type="text" placeholder="Enter your full name" required />
        </div>
        <div class="grid grid-2" style="gap:0.85rem;">
          <div class="form-group">
            <label class="form-label" for="enr-grade">Grade <span class="required">*</span></label>
            <select class="form-control" id="enr-grade" name="grade" required>
              <option value="">Select Grade</option>
              <option value="Grade 10" ${contextLabel.includes('10') ? 'selected' : ''}>Grade 10</option>
              <option value="Grade 11" ${contextLabel.includes('11') ? 'selected' : ''}>Grade 11</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="enr-phone">WhatsApp Number <span class="required">*</span></label>
            <input class="form-control" id="enr-phone" name="phone" type="tel" placeholder="07X XXX XXXX" required />
          </div>
        </div>
        <div class="grid grid-2" style="gap:0.85rem;">
          <div class="form-group">
            <label class="form-label" for="enr-school">School <span class="required">*</span></label>
            <input class="form-control" id="enr-school" name="school" type="text" placeholder="Your school name" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="enr-city">City <span class="required">*</span></label>
            <input class="form-control" id="enr-city" name="city" type="text" placeholder="Your city / district" required />
          </div>
        </div>
        <button type="submit" class="btn btn-accent btn-block">
          <i class="fa-brands fa-whatsapp"></i> Send via WhatsApp
        </button>
      </form>
    `,
    onMount(backdrop) {
      const form = backdrop.querySelector('#iwa-enroll-form');
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const name = String(data.get('name') || '').trim();
        const grade = String(data.get('grade') || '').trim();
        const phone = String(data.get('phone') || '').trim();
        const school = String(data.get('school') || '').trim();
        const city = String(data.get('city') || '').trim();

        if (!name || !grade || !phone || !school || !city) {
          showToast('Please fill in all required fields.', 'warning');
          return;
        }

        const message = [
          'IWA Digital Academy — Student Request',
          `Topic: ${contextLabel}`,
          `Name: ${name}`,
          `Grade: ${grade}`,
          `School: ${school}`,
          `City: ${city}`,
          `WhatsApp: ${phone}`,
        ].join('\n');

        window.open(
          `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`,
          '_blank',
          'noopener,noreferrer'
        );
        closeModal();
        showToast('Opening WhatsApp with your enrollment request.', 'success');
      });
    },
  });
}

export function renderHomePage() {
  const featuresHtml = FEATURE_CARDS.map(
    (feat) => `
      <a href="${feat.route}" class="card card-interactive feature-card">
        <div class="feature-card__icon">
          <i class="fa-solid ${feat.icon}"></i>
        </div>
        <h3 class="feature-card__title">${escapeHtml(feat.title)}</h3>
        <p class="feature-card__desc">${escapeHtml(feat.description)}</p>
        <span class="feature-card__link">
          ${escapeHtml(feat.cta)} <i class="fa-solid fa-arrow-right"></i>
        </span>
      </a>
    `
  ).join('');

  const gradesHtml = COURSES.map((course) => {
    const chips = course.units
      .slice(0, 5)
      .map((u) => `<span class="topic-chip">U${String(u.number).padStart(2, '0')}: ${escapeHtml(u.title)}</span>`)
      .join('');
    const remaining = course.units.length - 5;

    return `
      <article class="card card-interactive course-card ${course.accent ? 'course-card--accent' : ''}">
        <div class="course-card__stripe"></div>
        <div class="course-card__top">
          <div>
            <span class="badge ${course.accent ? 'badge-accent' : 'badge-navy'}">Tamil Medium</span>
            <h3 class="course-card__title">${escapeHtml(course.title)}</h3>
            <p class="course-card__subtitle">${escapeHtml(course.subtitle)}</p>
          </div>
          <div class="course-card__units-pill">
            <span class="course-card__units-num">${String(course.unitCount).padStart(2, '0')}</span>
            <span class="course-card__units-label">Units</span>
          </div>
        </div>

        <p style="font-size:0.9rem;color:var(--iwa-text-secondary);">
          ${escapeHtml(course.description)}
        </p>

        <div class="course-card__topics">
          ${chips}
          ${remaining > 0 ? `<span class="topic-chip">+${remaining} more units</span>` : ''}
        </div>

        <div class="course-card__actions">
          <a href="#/syllabus?grade=${course.grade}" class="btn btn-primary">
            <i class="fa-solid fa-list-check"></i> View Syllabus
          </a>
          <a href="#/lessons?grade=${course.grade}" class="btn btn-outline">
            <i class="fa-solid fa-circle-play"></i> Explore Lessons
          </a>
        </div>
      </article>
    `;
  }).join('');

  const lessonsHtml = INITIAL_LESSONS.map((lesson) => {
    const thumb = lesson.thumbnail || getYouTubeThumbnailUrl(lesson.youtubeVideoId);
    return `
      <article class="card card-flush card-interactive lesson-card">
        <div class="lesson-card__thumb">
          <img src="${escapeHtml(thumb)}" alt="${escapeHtml(lesson.title)}" loading="lazy" />
          <span class="badge badge-navy lesson-card__badge">Grade ${lesson.grade}</span>
          <button
            type="button"
            class="lesson-card__play"
            data-play-lesson="${escapeHtml(lesson.id)}"
            aria-label="Play ${escapeHtml(lesson.title)}"
          >
            <span class="lesson-card__play-circle">
              <i class="fa-solid fa-play" style="margin-left:2px;"></i>
            </span>
          </button>
        </div>
        <div class="lesson-card__body">
          <div class="lesson-card__meta">
            ${lesson.unitNumber > 0 ? `Unit ${String(lesson.unitNumber).padStart(2, '0')} &middot; ` : ''}${escapeHtml(lesson.unitName)}
          </div>
          <h3 class="lesson-card__title">${escapeHtml(lesson.title)}</h3>
          <p class="lesson-card__desc">${escapeHtml(lesson.description)}</p>
          <div class="lesson-card__footer">
            <button type="button" class="btn btn-primary btn-sm" data-play-lesson="${escapeHtml(lesson.id)}">
              <i class="fa-solid fa-play"></i> Watch Lesson
            </button>
            <a href="${escapeHtml(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
              <i class="fa-brands fa-youtube" style="color:#DC2626;"></i> YouTube
            </a>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const tutorialsHtml =
    INITIAL_TUTORIALS.length > 0
      ? ''
      : `
        <div class="empty-state">
          <div class="empty-state__icon">
            <i class="fa-solid fa-file-pdf"></i>
          </div>
          <h3 class="empty-state__title">PDF Tutorials Coming Soon</h3>
          <p class="empty-state__desc">
            Unit-wise Tamil Medium PDF tutorials and study sheets linked from Google Drive will appear here once published.
          </p>
          <a href="#/syllabus" class="btn btn-outline btn-sm">
            <i class="fa-solid fa-list-check"></i> Explore Syllabus Units
          </a>
        </div>
      `;

  const booksHtml = INITIAL_BOOKS.map(
    (book) => `
      <article class="card card-interactive book-card">
        <div class="book-card__cover">
          <img src="${escapeHtml(book.coverImage)}" alt="${escapeHtml(book.name)}" loading="lazy" />
        </div>
        <div class="book-card__body">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="badge badge-soft">${escapeHtml(book.grade)}</span>
            <span class="badge badge-success">${book.available ? 'Available' : 'Out of Stock'}</span>
          </div>
          <h3 class="book-card__title">${escapeHtml(book.name)}</h3>
          <p class="book-card__desc">${escapeHtml(book.description)}</p>
          <div class="book-card__price-row">
            <span class="book-card__price">${formatLkr(book.priceLkr)}</span>
            <span style="font-size:0.75rem;color:var(--iwa-text-muted);">Tamil Medium</span>
          </div>
          <div class="book-card__actions">
            <a href="#/books/${escapeHtml(book.id)}" class="btn btn-outline btn-sm">View Details</a>
            <button type="button" class="btn btn-accent btn-sm" data-enroll-trigger="${escapeHtml(book.name)}">
              <i class="fa-solid fa-bag-shopping"></i> Order Now
            </button>
          </div>
        </div>
      </article>
    `
  ).join('');

  return `
    <!-- Hero Section -->
    <section class="hero">
      <div class="container hero__grid">
        <div>
          <span class="hero__pill">
            <i class="fa-solid fa-graduation-cap"></i>
            IWA Digital Academy &middot; Sri Lanka GCE O/L
          </span>
          <h1 class="hero__title">
            Learn ICT the Smart Way.
            <span class="hero__highlight">Unlock Your A Grade.</span>
          </h1>
          <p class="hero__desc">
            Complete ICT Learning Platform for Grade 10 &amp; Grade 11 – Tamil Medium.
          </p>
          <p class="hero__tagline">"${escapeHtml(BRAND.tagline)}"</p>

          <div class="hero__actions">
            <a href="#/lessons" class="btn btn-accent btn-lg">
              <i class="fa-solid fa-circle-play"></i> Explore Lessons
            </a>
            <a href="#/syllabus" class="btn btn-outline-light btn-lg">
              <i class="fa-solid fa-list-check"></i> View Syllabus
            </a>
          </div>

          <div class="hero__meta">
            <div class="hero__meta-item">
              <div class="hero__meta-icon"><i class="fa-solid fa-layer-group"></i></div>
              <div>
                <span class="hero__meta-label">Complete Syllabus</span>
                <span class="hero__meta-value">15 Structured Units</span>
              </div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-icon"><i class="fa-solid fa-language"></i></div>
              <div>
                <span class="hero__meta-label">Instruction Medium</span>
                <span class="hero__meta-value">Tamil Medium O/L</span>
              </div>
            </div>
            <div class="hero__meta-item">
              <div class="hero__meta-icon"><i class="fa-solid fa-code"></i></div>
              <div>
                <span class="hero__meta-label">Hands-on Focus</span>
                <span class="hero__meta-value">Pascal, HTML &amp; Practicals</span>
              </div>
            </div>
          </div>
        </div>

        <div class="hero__visual">
          <div class="hero__illustration-wrap">
            ${renderHeroIllustration()}
          </div>
        </div>
      </div>
    </section>

    <!-- Feature Cards -->
    <section class="section">
      <div class="container">
        <div class="section-header section-header--center">
          <span class="eyebrow"><i class="fa-solid fa-sparkles"></i> Everything You Need</span>
          <h2 class="section-title">One Digital Academy for O/L ICT Success</h2>
          <p class="section-subtitle">
            Structured video lessons, PDF tutorials, past papers, and printed notes designed around the Sri Lankan GCE O/L ICT curriculum.
          </p>
        </div>

        <div class="grid grid-4">
          ${featuresHtml}
        </div>
      </div>
    </section>

    <!-- Grade Selection -->
    <section class="section section--alt">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-book-bookmark"></i> Choose Your Grade</span>
            <h2 class="section-title">GCE O/L ICT Courses</h2>
            <p class="section-subtitle">
              Select your grade to access unit-by-unit syllabus outlines, video classes, and revision materials.
            </p>
          </div>
          <a href="#/syllabus" class="btn btn-outline btn-sm">
            Full Syllabus Overview <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <div class="grid grid-2">
          ${gradesHtml}
        </div>
      </div>
    </section>

    <!-- Latest Lessons -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow"><i class="fa-brands fa-youtube"></i> Video Learning</span>
            <h2 class="section-title">Latest Lessons</h2>
            <p class="section-subtitle">
              Watch recently published Tamil Medium ICT lessons directly inside IWA Digital Academy.
            </p>
          </div>
          <a href="#/lessons" class="btn btn-outline btn-sm">
            View All Lessons <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <div class="grid grid-3">
          ${lessonsHtml}
        </div>
      </div>
    </section>

    <!-- Latest Tutorials -->
    <section class="section section--alt">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-file-pdf"></i> Study Materials</span>
            <h2 class="section-title">Latest Tutorials &amp; Notes</h2>
            <p class="section-subtitle">
              Downloadable PDF tutorials organized by grade and syllabus unit.
            </p>
          </div>
          <a href="#/past-papers" class="btn btn-outline btn-sm">
            Past Papers Library <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        ${tutorialsHtml}
      </div>
    </section>

    <!-- Featured IWA Books -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow"><i class="fa-solid fa-book-open"></i> IWA Book Store</span>
            <h2 class="section-title">Featured ICT Books</h2>
            <p class="section-subtitle">
              Original Tamil Medium Short Notes Books authored by HM. Ahshaan for Grade 10 &amp; Grade 11 students.
            </p>
          </div>
          <a href="#/books" class="btn btn-outline btn-sm">
            Open Book Store <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <div class="grid grid-2">
          ${booksHtml}
        </div>
      </div>
    </section>

    <!-- Preserved Live Zoom Class Schedule Banner -->
    <section class="section section--compact">
      <div class="container">
        <div class="schedule-banner">
          <div>
            <span class="badge badge-accent" style="margin-bottom:0.85rem;">Live Online Classes</span>
            <h2 style="font-size:clamp(1.45rem,2.5vw,1.95rem);font-weight:700;line-height:1.25;">
              Weekly Zoom Live Classes &amp; Paper Discussions
            </h2>
            <p style="margin-top:0.75rem;font-size:0.92rem;color:rgba(255,255,255,0.82);max-width:480px;">
              Interactive Tamil Medium classes with live software practicals, assessments, past paper analysis, and WhatsApp doubt support.
            </p>
            <div style="margin-top:1.4rem;display:flex;flex-wrap:wrap;gap:0.75rem;">
              <button type="button" class="btn btn-accent" data-enroll-trigger="Zoom Live ICT Class">
                <i class="fa-solid fa-user-plus"></i> Enroll in Live Class
              </button>
              <a href="#/contact" class="btn btn-outline-light">
                <i class="fa-solid fa-phone"></i> Call ${BRAND.phone}
              </a>
            </div>
          </div>

          <div class="schedule-cards">
            ${COURSES.map(
              (c) => `
                <div class="schedule-tile">
                  <div class="schedule-tile__grade">
                    <i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(c.title)}
                  </div>
                  ${c.schedule
                    .map(
                      (s) => `
                        <div class="schedule-tile__slot">
                          <strong>${escapeHtml(s.day)}:</strong> ${escapeHtml(s.time)}
                        </div>
                      `
                    )
                    .join('')}
                </div>
              `
            ).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindHomePageEvents(container) {
  container.querySelectorAll('[data-play-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-play-lesson');
      const lesson = INITIAL_LESSONS.find((l) => l.id === id);
      if (lesson) openLessonPreviewModal(lesson);
    });
  });

  container.querySelectorAll('[data-enroll-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-enroll-trigger') || 'IWA Inquiry';
      openEnrollModal(label);
    });
  });
}
