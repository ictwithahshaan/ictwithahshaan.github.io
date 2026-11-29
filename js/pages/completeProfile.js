/**
 * Phase 03 — First-Time Student Profile Completion Page
 * Route: #/complete-profile (Protected: authenticated users with incomplete profile)
 * Required Fields: First Name, Last Name, Email, Grade (Grade 10 / Grade 11), School, City
 */

import {
  ALLOWED_GRADES,
  formatAuthError,
  getAuthState,
  logoutUser,
  saveStudentProfile,
  splitDisplayName,
  validateProfileInput,
} from '../services/authService.js';
import { escapeHtml, showToast } from '../utils/ui.js';

export function renderCompleteProfilePage() {
  const { user, profile } = getAuthState();
  const parsedName = splitDisplayName(user?.displayName || '');

  const firstName = profile?.firstName || parsedName.firstName || '';
  const lastName = profile?.lastName || parsedName.lastName || '';
  const email = user?.email || profile?.email || '';
  const grade = profile?.grade || '';
  const school = profile?.school || '';
  const city = profile?.city || '';
  const photoURL = user?.photoURL || profile?.photoURL || null;

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
    (email.charAt(0) || 'S').toUpperCase();

  return `
    <section class="auth-section">
      <div class="auth-layout auth-layout--single" style="max-width:640px;">
        <div class="auth-card-body">
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;">
            <div class="avatar-circle avatar-circle--lg">
              ${
                photoURL
                  ? `<img src="${escapeHtml(photoURL)}" alt="Student profile picture" referrerpolicy="no-referrer" />`
                  : `<span>${escapeHtml(initials)}</span>`
              }
            </div>
            <div>
              <span class="eyebrow"><i class="fa-solid fa-user-check"></i> One-Time Setup</span>
              <h1 style="font-size:1.5rem;font-weight:700;margin-top:0.35rem;">Complete Your Student Profile</h1>
              <p style="font-size:0.84rem;color:var(--iwa-text-secondary);">
                Tell us your grade and school so we can personalize your IWA Learning Dashboard.
              </p>
            </div>
          </div>

          <div id="profile-error" class="auth-error-box" style="display:none;" role="alert">
            <i class="fa-solid fa-circle-exclamation" style="margin-top:2px;"></i>
            <span id="profile-error-text"></span>
          </div>

          <form id="iwa-profile-completion-form" novalidate>
            <div class="grid grid-2" style="gap:1rem;">
              <div class="form-group">
                <label class="form-label" for="prof-first">First Name <span class="required">*</span></label>
                <input class="form-control" id="prof-first" name="firstName" type="text" value="${escapeHtml(firstName)}" placeholder="e.g. Mohamed" required />
                <span class="form-error" data-err="firstName"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-last">Last Name <span class="required">*</span></label>
                <input class="form-control" id="prof-last" name="lastName" type="text" value="${escapeHtml(lastName)}" placeholder="e.g. Ashfaq" required />
                <span class="form-error" data-err="lastName"></span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-email">Email Address <span class="required">*</span></label>
              <input class="form-control" id="prof-email" name="email" type="email" value="${escapeHtml(email)}" ${user?.email ? 'readonly' : ''} style="${user?.email ? 'background:var(--iwa-surface-alt);' : ''}" required />
              <span class="form-help">Verified via your Firebase sign-in account.</span>
              <span class="form-error" data-err="email"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-grade">Grade <span class="required">*</span></label>
              <select class="form-control" id="prof-grade" name="grade" required>
                <option value="">Select your GCE O/L grade</option>
                ${ALLOWED_GRADES.map(
                  (g) => `<option value="${escapeHtml(g)}" ${grade === g ? 'selected' : ''}>${escapeHtml(g)}</option>`
                ).join('')}
              </select>
              <span class="form-error" data-err="grade"></span>
            </div>

            <div class="grid grid-2" style="gap:1rem;">
              <div class="form-group">
                <label class="form-label" for="prof-school">School <span class="required">*</span></label>
                <input class="form-control" id="prof-school" name="school" type="text" value="${escapeHtml(school)}" placeholder="Enter your school name" required />
                <span class="form-error" data-err="school"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-city">City <span class="required">*</span></label>
                <input class="form-control" id="prof-city" name="city" type="text" value="${escapeHtml(city)}" placeholder="Enter your city" required />
                <span class="form-error" data-err="city"></span>
              </div>
            </div>

            <button type="submit" class="btn btn-accent btn-lg btn-block" id="btn-save-profile">
              <i class="fa-solid fa-check-circle"></i> Save Profile &amp; Go to Dashboard
            </button>
          </form>

          <div style="text-align:center;margin-top:1.25rem;">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-profile-logout">
              <i class="fa-solid fa-right-from-bracket"></i> Sign out &amp; switch account
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindCompleteProfileEvents(container) {
  const form = container.querySelector('#iwa-profile-completion-form');
  const submitBtn = container.querySelector('#btn-save-profile');
  const errorBox = container.querySelector('#profile-error');
  const errorText = container.querySelector('#profile-error-text');
  const logoutBtn = container.querySelector('#btn-profile-logout');

  logoutBtn?.addEventListener('click', async () => {
    await logoutUser();
    showToast('Signed out successfully.', 'info');
    window.location.hash = '#/login';
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.style.display = 'none';

    const data = new FormData(form);
    const input = {
      firstName: data.get('firstName'),
      lastName: data.get('lastName'),
      email: data.get('email'),
      grade: data.get('grade'),
      school: data.get('school'),
      city: data.get('city'),
    };

    const { valid, errors } = validateProfileInput(input);
    form.querySelectorAll('[data-err]').forEach((el) => {
      const key = el.getAttribute('data-err');
      el.textContent = errors[key] || '';
      const field = form.querySelector(`[name="${key}"]`);
      field?.classList.toggle('is-invalid', Boolean(errors[key]));
    });

    if (!valid) {
      showToast('Please complete all required fields.', 'warning');
      return;
    }

    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> <span>Saving your profile...</span>`;

    try {
      await saveStudentProfile(input);
      showToast('Student profile saved! Welcome to IWA Digital Academy.', 'success');
      window.location.hash = '#/dashboard';
    } catch (err) {
      if (errorText) errorText.textContent = formatAuthError(err);
      if (errorBox) errorBox.style.display = 'flex';
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
}
