/**
 * Phase 02 — Contact Page
 * Route: #/contact
 * Displays HM. AHSHAAN, Phone 0742663484, WhatsApp, YouTube, and existing social links.
 * Does NOT display an email address.
 * Functional contact form using WhatsApp message generation with validation & success feedback.
 */

import { BRAND, EDUCATOR } from '../data/siteData.js';
import { escapeHtml, showToast } from '../utils/ui.js';

export function buildContactWhatsAppMessage({ name, phone, subject, message }) {
  return [
    'IWA Digital Academy — Contact Inquiry',
    '-------------------------------------',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Subject: ${subject}`,
    '-------------------------------------',
    message,
  ].join('\n');
}

export function renderContactPage() {
  return `
    <section class="page-header">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.65rem;"></i>
          <span>Contact</span>
        </nav>
        <h1 class="page-header__title">Contact IWA Digital Academy</h1>
        <p class="page-header__desc">
          Have a question about Grade 10 or Grade 11 ICT lessons, Zoom classes, or IWA Notes Books? Reach out directly to ${escapeHtml(EDUCATOR.name)}.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="contact-grid">
          <!-- Direct Contact Channels -->
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <div class="card">
              <span class="eyebrow"><i class="fa-solid fa-headset"></i> Direct Support</span>
              <h2 style="font-size:1.35rem;font-weight:700;margin-top:0.65rem;">${escapeHtml(EDUCATOR.name)}</h2>
              <p style="font-size:0.88rem;color:var(--iwa-text-secondary);margin-top:0.35rem;">
                "${escapeHtml(EDUCATOR.tagline)}"
              </p>

              <div style="display:flex;flex-direction:column;gap:0.85rem;margin-top:1.35rem;">
                <a href="tel:${BRAND.phone}" class="contact-channel-card">
                  <div class="contact-channel-card__icon">
                    <i class="fa-solid fa-phone"></i>
                  </div>
                  <div>
                    <div style="font-size:0.75rem;color:var(--iwa-text-muted);font-weight:600;text-transform:uppercase;">Phone</div>
                    <div style="font-size:1rem;font-weight:700;color:var(--iwa-text-primary);">${BRAND.phone}</div>
                  </div>
                </a>

                <a href="${BRAND.socials.whatsapp}" target="_blank" rel="noopener noreferrer" class="contact-channel-card">
                  <div class="contact-channel-card__icon" style="color:#0F9D58;background:#E6F7EE;">
                    <i class="fa-brands fa-whatsapp"></i>
                  </div>
                  <div>
                    <div style="font-size:0.75rem;color:var(--iwa-text-muted);font-weight:600;text-transform:uppercase;">WhatsApp</div>
                    <div style="font-size:0.95rem;font-weight:700;color:var(--iwa-text-primary);">Message ${BRAND.phone}</div>
                  </div>
                </a>

                <a href="${BRAND.socials.youtube}" target="_blank" rel="noopener noreferrer" class="contact-channel-card">
                  <div class="contact-channel-card__icon" style="color:#DC2626;background:#FEE2E2;">
                    <i class="fa-brands fa-youtube"></i>
                  </div>
                  <div>
                    <div style="font-size:0.75rem;color:var(--iwa-text-muted);font-weight:600;text-transform:uppercase;">YouTube Channel</div>
                    <div style="font-size:0.95rem;font-weight:700;color:var(--iwa-text-primary);">ICT With Ahshaan</div>
                  </div>
                </a>
              </div>

              <div style="margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--iwa-border);">
                <div style="font-size:0.78rem;font-weight:600;color:var(--iwa-text-muted);text-transform:uppercase;margin-bottom:0.75rem;">
                  Official Social Channels
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
                  <a href="${BRAND.socials.telegram}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                    <i class="fa-brands fa-telegram"></i> Telegram
                  </a>
                  <a href="${BRAND.socials.facebook}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                    <i class="fa-brands fa-facebook"></i> Facebook
                  </a>
                  <a href="${BRAND.socials.tiktok}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                    <i class="fa-brands fa-tiktok"></i> TikTok
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact Form (WhatsApp Message Generation) -->
          <div class="card">
            <span class="eyebrow"><i class="fa-solid fa-paper-plane"></i> Send a Message</span>
            <h2 style="font-size:1.4rem;font-weight:700;margin-top:0.65rem;">Student &amp; Parent Inquiry Form</h2>
            <p style="font-size:0.88rem;color:var(--iwa-text-secondary);margin-top:0.3rem;margin-bottom:1.35rem;">
              Complete the form below to send your message directly to HM. Ahshaan via WhatsApp.
            </p>

            <div id="contact-success-banner" class="alert alert-info" style="display:none;margin-bottom:1.25rem;">
              <i class="fa-solid fa-circle-check" style="color:var(--iwa-success);margin-top:2px;"></i>
              <div>
                <strong>Message Prepared Successfully!</strong>
                <p style="font-size:0.82rem;margin-top:0.2rem;">
                  WhatsApp has been opened with your formatted inquiry. If the tab did not open automatically,
                  <a id="contact-wa-fallback" href="#" target="_blank" rel="noopener noreferrer" style="font-weight:600;text-decoration:underline;">click here to open WhatsApp</a>.
                </p>
              </div>
            </div>

            <form id="iwa-contact-form" novalidate>
              <div class="grid grid-2" style="gap:1rem;">
                <div class="form-group">
                  <label class="form-label" for="ct-name">Your Name <span class="required">*</span></label>
                  <input class="form-control" id="ct-name" name="name" type="text" placeholder="Enter your full name" required />
                  <span class="form-error" data-err="name"></span>
                </div>

                <div class="form-group">
                  <label class="form-label" for="ct-phone">Phone / WhatsApp Number <span class="required">*</span></label>
                  <input class="form-control" id="ct-phone" name="phone" type="tel" placeholder="07X XXX XXXX" required />
                  <span class="form-error" data-err="phone"></span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="ct-subject">Subject <span class="required">*</span></label>
                <input class="form-control" id="ct-subject" name="subject" type="text" placeholder="e.g. Grade 10 Class Inquiry, ICT Doubt, Book Delivery" required />
                <span class="form-error" data-err="subject"></span>
              </div>

              <div class="form-group">
                <label class="form-label" for="ct-message">Message <span class="required">*</span></label>
                <textarea class="form-control" id="ct-message" name="message" rows="5" placeholder="Write your question or message in Tamil or English..." required></textarea>
                <span class="form-error" data-err="message"></span>
              </div>

              <button type="submit" class="btn btn-accent btn-lg btn-block">
                <i class="fa-brands fa-whatsapp"></i> Send Message via WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindContactPageEvents(container) {
  const form = container.querySelector('#iwa-contact-form');
  const successBanner = container.querySelector('#contact-success-banner');
  const fallbackLink = container.querySelector('#contact-wa-fallback');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();

    const errors = {};
    if (name.length < 2) errors.name = 'Please enter your name.';
    if (!/^[0-9+\s-]{9,15}$/.test(phone)) errors.phone = 'Enter a valid phone number (e.g. 0742663484).';
    if (subject.length < 3) errors.subject = 'Please enter a short subject.';
    if (message.length < 8) errors.message = 'Please enter a message of at least 8 characters.';

    form.querySelectorAll('[data-err]').forEach((el) => {
      const key = el.getAttribute('data-err');
      el.textContent = errors[key] || '';
      const field = form.querySelector(`[name="${key}"]`);
      field?.classList.toggle('is-invalid', Boolean(errors[key]));
    });

    if (Object.keys(errors).length > 0) {
      showToast('Please correct the highlighted form fields.', 'warning');
      return;
    }

    const formatted = buildContactWhatsAppMessage({ name, phone, subject, message });
    const waUrl = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(formatted)}`;

    if (fallbackLink) fallbackLink.setAttribute('href', waUrl);
    if (successBanner) successBanner.style.display = 'flex';

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast('Inquiry prepared — opening WhatsApp!', 'success');
    form.reset();
  });
}
