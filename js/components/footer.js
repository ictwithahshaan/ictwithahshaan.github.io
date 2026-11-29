/**
 * Site Footer Component
 */

import { BRAND, EDUCATOR } from '../data/siteData.js';
import { escapeHtml } from '../utils/ui.js';

export function renderFooter() {
  const year = new Date().getFullYear();

  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <!-- Brand Column -->
          <div>
            <a href="#/" class="brand">
              <img src="${BRAND.logo}" alt="IWA Logo" class="brand__logo" width="44" height="44" />
              <div class="brand__text">
                <span class="brand__name" style="color:#FFFFFF;">${escapeHtml(BRAND.name)}</span>
                <span class="brand__sub" style="color:rgba(255,255,255,0.65);">${escapeHtml(BRAND.platformName)}</span>
              </div>
            </a>
            <p class="footer-brand__tagline">"${escapeHtml(BRAND.tagline)}"</p>
            <p class="footer-brand__desc">
              Complete GCE Ordinary Level ICT Digital Learning Academy for Grade 10 &amp; Grade 11 Tamil Medium students in Sri Lanka.
            </p>
            <div class="footer-socials">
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

          <!-- Platform Links -->
          <div>
            <h4 class="footer-heading">Platform</h4>
            <ul class="footer-list">
              <li><a href="#/">Home</a></li>
              <li><a href="#/syllabus">O/L ICT Syllabus</a></li>
              <li><a href="#/lessons">Video Lessons</a></li>
              <li><a href="#/past-papers">Past Papers Library</a></li>
              <li><a href="#/books">IWA Book Store</a></li>
            </ul>
          </div>

          <!-- Student Portal -->
          <div>
            <h4 class="footer-heading">Academy</h4>
            <ul class="footer-list">
              <li><a href="#/about">About HM. Ahshaan</a></li>
              <li><a href="#/contact">Contact &amp; Doubts</a></li>
              <li><a href="#/login">Student Login</a></li>
              <li><a href="#/signup">Create Account</a></li>
              <li><a href="#/dashboard">Student Dashboard</a></li>
            </ul>
          </div>

          <!-- Contact Details -->
          <div>
            <h4 class="footer-heading">Contact Educator</h4>
            <ul class="footer-list">
              <li>
                <a href="#/about">
                  <i class="fa-solid fa-user-tie" style="color:var(--iwa-yellow-500);"></i>
                  <span>${escapeHtml(EDUCATOR.name)}</span>
                </a>
              </li>
              <li>
                <a href="tel:${BRAND.phone}">
                  <i class="fa-solid fa-phone" style="color:var(--iwa-yellow-500);"></i>
                  <span>${BRAND.phone}</span>
                </a>
              </li>
              <li>
                <a href="${BRAND.socials.youtube}" target="_blank" rel="noopener noreferrer">
                  <i class="fa-brands fa-youtube" style="color:var(--iwa-yellow-500);"></i>
                  <span>YouTube: ICT With Ahshaan</span>
                </a>
              </li>
              <li>
                <a href="${BRAND.socials.whatsapp}" target="_blank" rel="noopener noreferrer">
                  <i class="fa-brands fa-whatsapp" style="color:var(--iwa-yellow-500);"></i>
                  <span>WhatsApp Support</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; ${year} ${escapeHtml(BRAND.name)} (${escapeHtml(BRAND.platformName)}). All rights reserved.</p>
          <p>GCE O/L ICT &middot; Grade 10 &amp; Grade 11 &middot; Tamil Medium &middot; Sri Lanka</p>
        </div>
      </div>
    </footer>
  `;
}
