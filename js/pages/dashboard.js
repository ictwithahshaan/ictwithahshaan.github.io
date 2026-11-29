/**
 * Phase 03 — Protected Student Dashboard Shell
 * Routes: #/dashboard, #/dashboard/profile
 * Full learning analytics, progress tracking, and announcements will expand here in Phase 04.
 */

import {
  ALLOWED_GRADES,
  formatAuthError,
  getAuthState,
  logoutUser,
  saveStudentProfile,
  validateProfileInput,
} from '../services/authService.js';
import { escapeHtml, showToast } from '../utils/ui.js';

export function renderStudentDashboardPage({ tab = 'overview' } = {}) {
  const { user, profile, isAdmin } = getAuthState();
  const firstName = profile?.firstName || 'Student';
  const fullName = `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || 'IWA Student';
  const grade = profile?.grade || 'Grade 10';
  const gradeSlug = grade === 'Grade 11' ? 'grade-11' : 'grade-10';
  const photoURL = profile?.photoURL || user?.photoURL || null;
  const initials = `${(profile?.firstName || 'S').charAt(0)}${(profile?.lastName || '').charAt(0)}`.toUpperCase();

  const sidebarItems = [
    { label: 'Dashboard', href: '#/dashboard', icon: 'fa-gauge-high', active: tab === 'overview' },
    { label: 'My Courses', href: `#/syllabus/${gradeSlug}`, icon: 'fa-book-bookmark', active: false },
    { label: 'Lessons', href: `#/lessons/${gradeSlug}`, icon: 'fa-circle-play', active: false },
    { label: 'Syllabus', href: '#/syllabus', icon: 'fa-list-check', active: false },
    { label: 'Past Papers', href: '#/past-papers', icon: 'fa-file-lines', active: false },
    { label: 'Books', href: '#/books', icon: 'fa-book-open', active: false },
    { label: 'Profile', href: '#/dashboard/profile', icon: 'fa-user-pen', active: tab === 'profile' },
  ];

  const mainContent =
    tab === 'profile'
      ? `
        <div class="card" style="max-width:680px;">
          <span class="eyebrow"><i class="fa-solid fa-user-pen"></i> Student Profile</span>
          <h2 style="font-size:1.4rem;font-weight:700;margin-top:0.5rem;">Manage Your Details</h2>
          <p style="font-size:0.86rem;color:var(--iwa-text-secondary);margin-top:0.25rem;margin-bottom:1.25rem;">
            Your profile is securely stored in Cloud Firestore. Account roles are managed strictly by administrators.
          </p>

          <form id="iwa-edit-profile-form" novalidate>
            <div class="grid grid-2" style="gap:1rem;">
              <div class="form-group">
                <label class="form-label" for="ep-first">First Name <span class="required">*</span></label>
                <input class="form-control" id="ep-first" name="firstName" type="text" value="${escapeHtml(profile?.firstName || '')}" required />
                <span class="form-error" data-err="firstName"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="ep-last">Last Name <span class="required">*</span></label>
                <input class="form-control" id="ep-last" name="lastName" type="text" value="${escapeHtml(profile?.lastName || '')}" required />
                <span class="form-error" data-err="lastName"></span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="ep-email">Email</label>
              <input class="form-control" id="ep-email" name="email" type="email" value="${escapeHtml(profile?.email || user?.email || '')}" readonly style="background:var(--iwa-surface-alt);" />
            </div>

            <div class="form-group">
              <label class="form-label" for="ep-grade">Grade <span class="required">*</span></label>
              <select class="form-control" id="ep-grade" name="grade" required>
                ${ALLOWED_GRADES.map(
                  (g) => `<option value="${escapeHtml(g)}" ${grade === g ? 'selected' : ''}>${escapeHtml(g)}</option>`
                ).join('')}
              </select>
              <span class="form-error" data-err="grade"></span>
            </div>

            <div class="grid grid-2" style="gap:1rem;">
              <div class="form-group">
                <label class="form-label" for="ep-school">School <span class="required">*</span></label>
                <input class="form-control" id="ep-school" name="school" type="text" value="${escapeHtml(profile?.school || '')}" required />
                <span class="form-error" data-err="school"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="ep-city">City <span class="required">*</span></label>
                <input class="form-control" id="ep-city" name="city" type="text" value="${escapeHtml(profile?.city || '')}" required />
                <span class="form-error" data-err="city"></span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" id="btn-update-profile">
              <i class="fa-solid fa-floppy-disk"></i> Save Changes
            </button>
          </form>
        </div>
      `
      : `
        <!-- Personalized Greeting Banner -->
        <div class="schedule-banner" style="grid-template-columns:1.3fr 0.7fr;margin-bottom:2rem;">
          <div>
            <span class="badge badge-accent" style="margin-bottom:0.65rem;">${escapeHtml(grade)} &middot; Tamil Medium</span>
            <h1 style="font-size:clamp(1.5rem,2.6vw,2rem);font-weight:700;">
              Hello, ${escapeHtml(firstName)}! 👋
            </h1>
            <p style="font-size:0.94rem;color:rgba(255,255,255,0.84);margin-top:0.35rem;">
              Welcome to your IWA Learning Dashboard.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:1.25rem;">
              <a href="#/lessons/${gradeSlug}" class="btn btn-accent btn-sm">
                <i class="fa-solid fa-circle-play"></i> Start ${escapeHtml(grade)} Lessons
              </a>
              <a href="#/syllabus/${gradeSlug}" class="btn btn-outline-light btn-sm">
                <i class="fa-solid fa-list-check"></i> View ${escapeHtml(grade)} Syllabus
              </a>
            </div>
          </div>
          <div class="schedule-tile" style="display:flex;align-items:center;gap:0.9rem;">
            <div class="avatar-circle avatar-circle--lg" style="width:56px;height:56px;font-size:1.15rem;">
              ${
                photoURL
                  ? `<img src="${escapeHtml(photoURL)}" alt="${escapeHtml(fullName)}" referrerpolicy="no-referrer" />`
                  : `<span>${escapeHtml(initials)}</span>`
              }
            </div>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(fullName)}</div>
              <div style="font-size:0.78rem;color:rgba(255,255,255,0.78);">${escapeHtml(profile?.school || '')}</div>
              <div style="font-size:0.75rem;color:var(--iwa-yellow-400);">${escapeHtml(profile?.city || '')}</div>
            </div>
          </div>
        </div>

        <!-- Zero-initialized Real Activity Statistics (Populated dynamically in Phase 04) -->
        <div class="grid grid-4" style="margin-bottom:2rem;">
          <div class="card lms-stat-card">
            <div class="lms-stat-card__icon"><i class="fa-solid fa-circle-play"></i></div>
            <div>
              <div class="lms-stat-card__val">0</div>
              <div class="lms-stat-card__label">Lessons Watched</div>
            </div>
          </div>
          <div class="card lms-stat-card">
            <div class="lms-stat-card__icon"><i class="fa-solid fa-check-double"></i></div>
            <div>
              <div class="lms-stat-card__val">0</div>
              <div class="lms-stat-card__label">Units Completed</div>
            </div>
          </div>
          <div class="card lms-stat-card">
            <div class="lms-stat-card__icon"><i class="fa-solid fa-chart-line"></i></div>
            <div>
              <div class="lms-stat-card__val">0%</div>
              <div class="lms-stat-card__label">Learning Progress</div>
            </div>
          </div>
          <div class="card lms-stat-card">
            <div class="lms-stat-card__icon"><i class="fa-solid fa-file-arrow-down"></i></div>
            <div>
              <div class="lms-stat-card__val">0</div>
              <div class="lms-stat-card__label">PDFs Downloaded</div>
            </div>
          </div>
        </div>

        <div class="alert alert-info">
          <i class="fa-solid fa-rocket" style="color:var(--iwa-navy-600);margin-top:2px;"></i>
          <div>
            <strong>Authentication &amp; Profile Protection Active (Phase 03)</strong>
            <p style="font-size:0.84rem;color:var(--iwa-text-secondary);margin-top:0.2rem;">
              Your account is signed in and protected by Firebase Authentication and Firestore Security Rules. Live lesson completion tracking, Continue Learning, Grade 10/11 progress bars, and announcements will activate in <strong>Phase 04 (Student LMS)</strong>.
            </p>
          </div>
        </div>
      `;

  return `
    <div class="lms-shell">
      <aside class="lms-sidebar" aria-label="Student Dashboard Navigation">
        <div style="display:flex;align-items:center;gap:0.7rem;padding:0.4rem 0.5rem 1rem;border-bottom:1px solid var(--iwa-border);margin-bottom:0.5rem;">
          <div class="avatar-circle">
            ${
              photoURL
                ? `<img src="${escapeHtml(photoURL)}" alt="${escapeHtml(fullName)}" referrerpolicy="no-referrer" />`
                : `<span>${escapeHtml(initials)}</span>`
            }
          </div>
          <div style="min-width:0;">
            <div style="font-size:0.88rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(fullName)}</div>
            <div style="font-size:0.74rem;color:var(--iwa-text-muted);">${escapeHtml(grade)}</div>
          </div>
        </div>

        ${sidebarItems
          .map(
            (item) => `
              <a href="${item.href}" class="lms-nav-item ${item.active ? 'is-active' : ''}">
                <i class="fa-solid ${item.icon}"></i>
                <span>${escapeHtml(item.label)}</span>
              </a>
            `
          )
          .join('')}

        ${
          isAdmin
            ? `<a href="#/admin" class="lms-nav-item" style="margin-top:0.5rem;border:1px dashed var(--iwa-border-strong);">
                <i class="fa-solid fa-shield-halved"></i>
                <span>Admin Panel (Phase 05)</span>
              </a>`
            : ''
        }

        <div style="margin-top:auto;padding-top:1rem;border-top:1px solid var(--iwa-border);">
          <button type="button" class="lms-nav-item lms-nav-item--danger" data-dashboard-logout>
            <i class="fa-solid fa-right-from-bracket"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div class="lms-main">
        ${mainContent}
      </div>
    </div>
  `;
}

export function bindStudentDashboardEvents(container) {
  container.querySelectorAll('[data-dashboard-logout]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await logoutUser();
      showToast('You have been logged out.', 'info');
      window.location.hash = '#/';
    });
  });

  const editForm = container.querySelector('#iwa-edit-profile-form');
  const saveBtn = container.querySelector('#btn-update-profile');
  editForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(editForm);
    const input = {
      firstName: data.get('firstName'),
      lastName: data.get('lastName'),
      email: data.get('email'),
      grade: data.get('grade'),
      school: data.get('school'),
      city: data.get('city'),
    };

    const { valid, errors } = validateProfileInput(input);
    editForm.querySelectorAll('[data-err]').forEach((el) => {
      const key = el.getAttribute('data-err');
      el.textContent = errors[key] || '';
      editForm.querySelector(`[name="${key}"]`)?.classList.toggle('is-invalid', Boolean(errors[key]));
    });

    if (!valid) return;

    const original = saveBtn.innerHTML;
    saveBtn.disabled = true;
    saveBtn.innerHTML = `<span class="spinner"></span> <span>Saving...</span>`;
    try {
      await saveStudentProfile(input);
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(formatAuthError(err), 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = original;
    }
  });
}
