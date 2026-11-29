/**
 * Phase 02 — About HM. Ahshaan Page
 * Route: #/about
 * Uses verified real photograph (images/sir.jpg) and verified credentials only.
 */

import { BRAND, EDUCATOR } from '../data/siteData.js';
import { escapeHtml } from '../utils/ui.js';

export function renderAboutPage() {
  const approachCards = EDUCATOR.teachingApproach
    .map(
      (item) => `
        <article class="card card-interactive approach-card">
          <span class="approach-card__num" aria-hidden="true">${escapeHtml(item.number)}</span>
          <div class="feature-card__icon">
            <i class="fa-solid ${escapeHtml(item.icon)}"></i>
          </div>
          <h3 class="feature-card__title">${escapeHtml(item.title)}</h3>
          <p class="feature-card__desc">${escapeHtml(item.description)}</p>
        </article>
      `
    )
    .join('');

  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>About</span>
        </nav>
        <h1 class="page-header__title">About ${escapeHtml(EDUCATOR.name)}</h1>
        <p class="page-header__desc">
          Founder &amp; Lead ICT Educator at ${escapeHtml(BRAND.name)} (${escapeHtml(BRAND.platformName)}).
        </p>
      </div>
    </section>

    <!-- Educator Profile Section -->
    <section class="section">
      <div class="container">
        <div class="about-hero-card">
          <div class="educator-portrait">
            <img
              src="${escapeHtml(EDUCATOR.photoPath)}"
              alt="${escapeHtml(EDUCATOR.name)} — ICT Educator"
              loading="eager"
            />
          </div>

          <div>
            <span class="eyebrow"><i class="fa-solid fa-chalkboard-user"></i> ICT Educator &amp; Founder</span>
            <h2 style="font-size:clamp(1.65rem,2.8vw,2.2rem);font-weight:700;color:var(--iwa-text-primary);margin-top:0.65rem;">
              ${escapeHtml(EDUCATOR.name)}
            </h2>
            <p style="font-size:1rem;font-weight:600;color:var(--iwa-navy-600);margin-top:0.25rem;">
              "${escapeHtml(EDUCATOR.tagline)}"
            </p>

            <p style="font-size:0.95rem;color:var(--iwa-text-secondary);margin-top:1rem;">
              ${escapeHtml(EDUCATOR.introduction)}
            </p>

            <div class="educator-meta-grid">
              <div class="educator-meta-box">
                <div class="educator-meta-box__label">Academic Qualification</div>
                <div class="educator-meta-box__value">${escapeHtml(EDUCATOR.qualification)}</div>
              </div>
              <div class="educator-meta-box">
                <div class="educator-meta-box__label">University</div>
                <div class="educator-meta-box__value">${escapeHtml(EDUCATOR.university)}</div>
              </div>
              <div class="educator-meta-box">
                <div class="educator-meta-box__label">Focus Area</div>
                <div class="educator-meta-box__value">GCE O/L ICT &middot; Grade 10 &amp; 11 (Tamil Medium)</div>
              </div>
              <div class="educator-meta-box">
                <div class="educator-meta-box__label">Direct Contact</div>
                <div class="educator-meta-box__value">
                  <a href="tel:${BRAND.phone}" style="color:var(--iwa-navy-800);text-decoration:underline;">
                    ${BRAND.phone}
                  </a>
                </div>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.5rem;">
              <a href="${BRAND.socials.whatsapp}" target="_blank" rel="noopener noreferrer" class="btn btn-accent">
                <i class="fa-brands fa-whatsapp"></i> Chat on WhatsApp
              </a>
              <a href="${BRAND.socials.youtube}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                <i class="fa-brands fa-youtube"></i> YouTube Channel
              </a>
              <a href="#/contact" class="btn btn-outline">
                <i class="fa-solid fa-envelope"></i> Contact Page
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Educational Mission & Teaching Approach -->
    <section class="section section--alt">
      <div class="container">
        <div class="section-header section-header--center">
          <span class="eyebrow"><i class="fa-solid fa-compass"></i> Teaching Philosophy</span>
          <h2 class="section-title">Teaching Approach</h2>
          <p class="section-subtitle">
            ${escapeHtml(EDUCATOR.mission)}
          </p>
        </div>

        <div class="grid grid-4">
          ${approachCards}
        </div>
      </div>
    </section>

    <!-- Connect & Social Channels -->
    <section class="section section--compact">
      <div class="container">
        <div class="schedule-banner" style="grid-template-columns:1.3fr 0.9fr;">
          <div>
            <span class="badge badge-accent" style="margin-bottom:0.75rem;">Connect with IWA</span>
            <h2 style="font-size:clamp(1.4rem,2.4vw,1.85rem);font-weight:700;">
              Follow ICT With Ahshaan &amp; Stay Updated
            </h2>
            <p style="margin-top:0.6rem;font-size:0.9rem;color:rgba(255,255,255,0.82);">
              Join our YouTube, WhatsApp, Telegram, Facebook, and TikTok channels for new video lessons, class announcements, and O/L exam tips.
            </p>
            <div class="footer-socials" style="margin-top:1.25rem;">
              <a class="footer-social-btn" href="${BRAND.socials.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <i class="fa-brands fa-youtube"></i>
              </a>
              <a class="footer-social-btn" href="${BRAND.socials.whatsapp}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <i class="fa-brands fa-whatsapp"></i>
              </a>
              <a class="footer-social-btn" href="${BRAND.socials.telegram}" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                <i class="fa-brands fa-telegram"></i>
              </a>
              <a class="footer-social-btn" href="${BRAND.socials.facebook}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <i class="fa-brands fa-facebook-f"></i>
              </a>
              <a class="footer-social-btn" href="${BRAND.socials.tiktok}" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                <i class="fa-brands fa-tiktok"></i>
              </a>
            </div>
          </div>

          <div class="schedule-tile" style="text-align:center;">
            <p style="font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--iwa-yellow-400);font-weight:600;">
              Direct Educator Line
            </p>
            <p style="font-size:1.65rem;font-weight:700;margin:0.4rem 0;">${BRAND.phone}</p>
            <p style="font-size:0.82rem;color:rgba(255,255,255,0.76);margin-bottom:1.1rem;">
              ${escapeHtml(EDUCATOR.name)} &middot; IWA Digital Academy
            </p>
            <a href="#/contact" class="btn btn-accent btn-block btn-sm">
              <i class="fa-solid fa-paper-plane"></i> Send a Message
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}
