/**
 * Phase 03 — Authentication Pages
 * Routes: #/login, #/signup, #/forgot-password
 */

import { BRAND } from '../data/siteData.js';
import {
  formatAuthError,
  getAuthState,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../services/authService.js';
import { isFirebaseConfigured } from '../config/firebaseConfig.js';
import { escapeHtml, showToast } from '../utils/ui.js';

const GOOGLE_ICON_SVG = `
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
`;

function renderFirebaseConfigBanner() {
  if (isFirebaseConfigured()) return '';
  return `
    <div class="alert alert-warning" style="margin-bottom:1.25rem;" role="status">
      <i class="fa-solid fa-wrench" style="margin-top:2px;"></i>
      <div>
        <strong>Firebase Setup Required</strong>
        <p style="font-size:0.78rem;margin-top:0.2rem;">
          Add your Firebase Web App configuration in <code>js/config/firebaseConfig.js</code> to activate Google Sign-In, Email Login, and Firestore student profiles.
        </p>
      </div>
    </div>
  `;
}

function renderBrandAside(headline, subtext) {
  return `
    <div class="auth-brand-panel">
      <div>
        <a href="#/" class="brand">
          <img src="${BRAND.logo}" alt="IWA Logo" class="brand__logo" width="42" height="42" />
          <div class="brand__text">
            <span class="brand__name" style="color:#FFFFFF;">${escapeHtml(BRAND.name)}</span>
            <span class="brand__sub" style="color:rgba(255,255,255,0.7);">${escapeHtml(BRAND.platformName)}</span>
          </div>
        </a>

        <h2 style="font-size:1.55rem;font-weight:700;line-height:1.25;margin-top:2rem;">
          ${escapeHtml(headline)}
        </h2>
        <p style="font-size:0.88rem;color:rgba(255,255,255,0.8);margin-top:0.65rem;">
          ${escapeHtml(subtext)}
        </p>

        <ul class="auth-brand-panel__list">
          <li><i class="fa-solid fa-circle-check"></i> Personalized Grade 10 &amp; 11 Learning Dashboard</li>
          <li><i class="fa-solid fa-circle-check"></i> Track watched YouTube lessons &amp; completed units</li>
          <li><i class="fa-solid fa-circle-check"></i> Instant access to tutorials, past papers &amp; announcements</li>
          <li><i class="fa-solid fa-circle-check"></i> Secure Google &amp; Email Firebase Authentication</li>
        </ul>
      </div>

      <p style="font-size:0.8rem;color:var(--iwa-yellow-400);font-style:italic;">
        "${escapeHtml(BRAND.tagline)}"
      </p>
    </div>
  `;
}

function bindPasswordToggles(container) {
  container.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = container.querySelector(`#${targetId}`);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = showing ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
      }
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });
}

function navigateAfterAuth(nextPath = null) {
  const { profileComplete } = getAuthState();
  if (!profileComplete) {
    window.location.hash = '#/complete-profile';
    return;
  }
  if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('/login') && !nextPath.startsWith('/signup')) {
    window.location.hash = `#${nextPath}`;
    return;
  }
  window.location.hash = '#/dashboard';
}

/* ---------- LOGIN PAGE (#/login) ---------- */

export function renderLoginPage() {
  return `
    <section class="auth-section">
      <div class="auth-layout">
        ${renderBrandAside(
          'Welcome Back to IWA Digital Academy',
          'Sign in to continue your GCE O/L ICT Tamil Medium learning journey.'
        )}

        <div class="auth-card-body">
          <span class="eyebrow"><i class="fa-solid fa-right-to-bracket"></i> Student Portal</span>
          <h1 style="font-size:1.6rem;font-weight:700;margin-top:0.6rem;">Sign In to Your Account</h1>
          <p style="font-size:0.86rem;color:var(--iwa-text-secondary);margin-top:0.25rem;margin-bottom:1.35rem;">
            New to IWA? <a href="#/signup" style="color:var(--iwa-navy-600);font-weight:600;text-decoration:underline;">Create a student account</a>
          </p>

          ${renderFirebaseConfigBanner()}

          <div id="auth-error" class="auth-error-box" style="display:none;" role="alert">
            <i class="fa-solid fa-circle-exclamation" style="margin-top:2px;"></i>
            <span id="auth-error-text"></span>
          </div>

          <button type="button" class="btn-google" id="btn-google-signin">
            ${GOOGLE_ICON_SVG}
            <span>Continue with Google</span>
          </button>

          <div class="auth-divider">or sign in with email</div>

          <form id="iwa-login-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="login-email">Email Address <span class="required">*</span></label>
              <input class="form-control" id="login-email" name="email" type="email" autocomplete="email" placeholder="student@example.com" required />
            </div>

            <div class="form-group">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <label class="form-label" for="login-password">Password <span class="required">*</span></label>
                <a href="#/forgot-password" style="font-size:0.78rem;font-weight:600;color:var(--iwa-navy-600);">Forgot password?</a>
              </div>
              <div class="password-wrap">
                <input class="form-control" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required />
                <button type="button" class="password-toggle" data-toggle-password="login-password" aria-label="Show password">
                  <i class="fa-regular fa-eye"></i>
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="btn-login-submit">
              <span>Sign In</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  `;
}

export function bindLoginPageEvents(container, { nextPath = null } = {}) {
  bindPasswordToggles(container);

  const errorBox = container.querySelector('#auth-error');
  const errorText = container.querySelector('#auth-error-text');
  const googleBtn = container.querySelector('#btn-google-signin');
  const form = container.querySelector('#iwa-login-form');
  const submitBtn = container.querySelector('#btn-login-submit');

  const showError = (msg) => {
    if (errorText) errorText.textContent = msg;
    if (errorBox) errorBox.style.display = 'flex';
  };
  const clearError = () => {
    if (errorBox) errorBox.style.display = 'none';
  };

  googleBtn?.addEventListener('click', async () => {
    clearError();
    const original = googleBtn.innerHTML;
    googleBtn.disabled = true;
    googleBtn.innerHTML = `<span class="spinner"></span> <span>Connecting to Google...</span>`;
    try {
      await signInWithGoogle();
      showToast('Signed in with Google successfully.', 'success');
      // Auth listener updates profileComplete; wait one tick before routing
      setTimeout(() => navigateAfterAuth(nextPath), 150);
    } catch (err) {
      showError(formatAuthError(err));
      googleBtn.disabled = false;
      googleBtn.innerHTML = original;
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters.');
      return;
    }

    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> <span>Signing in...</span>`;

    try {
      await signInWithEmail(email, password);
      showToast('Welcome back to IWA Digital Academy!', 'success');
      setTimeout(() => navigateAfterAuth(nextPath), 150);
    } catch (err) {
      showError(formatAuthError(err));
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
}

/* ---------- SIGN UP PAGE (#/signup) ---------- */

export function renderSignUpPage() {
  return `
    <section class="auth-section">
      <div class="auth-layout">
        ${renderBrandAside(
          'Start Learning ICT the Smart Way',
          'Create your free student account for Grade 10 & Grade 11 GCE O/L ICT (Tamil Medium).'
        )}

        <div class="auth-card-body">
          <span class="eyebrow"><i class="fa-solid fa-user-plus"></i> Student Registration</span>
          <h1 style="font-size:1.6rem;font-weight:700;margin-top:0.6rem;">Create Your Student Account</h1>
          <p style="font-size:0.86rem;color:var(--iwa-text-secondary);margin-top:0.25rem;margin-bottom:1.35rem;">
            Already have an account? <a href="#/login" style="color:var(--iwa-navy-600);font-weight:600;text-decoration:underline;">Sign in here</a>
          </p>

          ${renderFirebaseConfigBanner()}

          <div id="auth-error" class="auth-error-box" style="display:none;" role="alert">
            <i class="fa-solid fa-circle-exclamation" style="margin-top:2px;"></i>
            <span id="auth-error-text"></span>
          </div>

          <button type="button" class="btn-google" id="btn-google-signup">
            ${GOOGLE_ICON_SVG}
            <span>Sign Up with Google</span>
          </button>

          <div class="auth-divider">or register with email</div>

          <form id="iwa-signup-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="signup-email">Email Address <span class="required">*</span></label>
              <input class="form-control" id="signup-email" name="email" type="email" autocomplete="email" placeholder="student@example.com" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="signup-password">Password <span class="required">*</span></label>
              <div class="password-wrap">
                <input class="form-control" id="signup-password" name="password" type="password" autocomplete="new-password" placeholder="Minimum 6 characters" required />
                <button type="button" class="password-toggle" data-toggle-password="signup-password" aria-label="Show password">
                  <i class="fa-regular fa-eye"></i>
                </button>
              </div>
              <span class="form-help">Use at least 6 characters with letters and numbers.</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="signup-confirm">Confirm Password <span class="required">*</span></label>
              <div class="password-wrap">
                <input class="form-control" id="signup-confirm" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Re-enter your password" required />
                <button type="button" class="password-toggle" data-toggle-password="signup-confirm" aria-label="Show password">
                  <i class="fa-regular fa-eye"></i>
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-accent btn-block" id="btn-signup-submit">
              <span>Create Account &amp; Continue</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  `;
}

export function bindSignUpPageEvents(container) {
  bindPasswordToggles(container);

  const errorBox = container.querySelector('#auth-error');
  const errorText = container.querySelector('#auth-error-text');
  const googleBtn = container.querySelector('#btn-google-signup');
  const form = container.querySelector('#iwa-signup-form');
  const submitBtn = container.querySelector('#btn-signup-submit');

  const showError = (msg) => {
    if (errorText) errorText.textContent = msg;
    if (errorBox) errorBox.style.display = 'flex';
  };
  const clearError = () => {
    if (errorBox) errorBox.style.display = 'none';
  };

  googleBtn?.addEventListener('click', async () => {
    clearError();
    const original = googleBtn.innerHTML;
    googleBtn.disabled = true;
    googleBtn.innerHTML = `<span class="spinner"></span> <span>Connecting to Google...</span>`;
    try {
      await signInWithGoogle();
      showToast('Google account connected!', 'success');
      setTimeout(() => navigateAfterAuth(), 150);
    } catch (err) {
      showError(formatAuthError(err));
      googleBtn.disabled = false;
      googleBtn.innerHTML = original;
    }
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    const confirmPassword = String(data.get('confirmPassword') || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      showError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> <span>Creating account...</span>`;

    try {
      await signUpWithEmail(email, password);
      showToast('Account created! Please complete your student profile.', 'success');
      setTimeout(() => {
        window.location.hash = '#/complete-profile';
      }, 150);
    } catch (err) {
      showError(formatAuthError(err));
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
}

/* ---------- FORGOT PASSWORD PAGE (#/forgot-password) ---------- */

export function renderForgotPasswordPage() {
  return `
    <section class="auth-section">
      <div class="auth-layout auth-layout--single">
        <div class="auth-card-body">
          <span class="eyebrow"><i class="fa-solid fa-key"></i> Password Recovery</span>
          <h1 style="font-size:1.55rem;font-weight:700;margin-top:0.6rem;">Reset Your Password</h1>
          <p style="font-size:0.86rem;color:var(--iwa-text-secondary);margin-top:0.3rem;margin-bottom:1.35rem;">
            Enter the email address associated with your IWA account and we'll send you a secure Firebase password reset link.
          </p>

          ${renderFirebaseConfigBanner()}

          <div id="auth-error" class="auth-error-box" style="display:none;" role="alert">
            <i class="fa-solid fa-circle-exclamation" style="margin-top:2px;"></i>
            <span id="auth-error-text"></span>
          </div>

          <div id="auth-success" class="auth-success-box" style="display:none;" role="status">
            <i class="fa-solid fa-circle-check" style="margin-top:2px;"></i>
            <span id="auth-success-text"></span>
          </div>

          <form id="iwa-forgot-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="reset-email">Email Address <span class="required">*</span></label>
              <input class="form-control" id="reset-email" name="email" type="email" autocomplete="email" placeholder="student@example.com" required />
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="btn-reset-submit">
              <i class="fa-solid fa-paper-plane"></i> Send Reset Link
            </button>
          </form>

          <div style="text-align:center;margin-top:1.25rem;">
            <a href="#/login" style="font-size:0.85rem;font-weight:600;color:var(--iwa-navy-600);">
              <i class="fa-solid fa-arrow-left"></i> Back to Sign In
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindForgotPasswordPageEvents(container) {
  const form = container.querySelector('#iwa-forgot-form');
  const submitBtn = container.querySelector('#btn-reset-submit');
  const errorBox = container.querySelector('#auth-error');
  const errorText = container.querySelector('#auth-error-text');
  const successBox = container.querySelector('#auth-success');
  const successText = container.querySelector('#auth-success-text');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.style.display = 'none';
    if (successBox) successBox.style.display = 'none';

    const data = new FormData(form);
    const email = String(data.get('email') || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errorText) errorText.textContent = 'Please enter a valid email address.';
      if (errorBox) errorBox.style.display = 'flex';
      return;
    }

    const original = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> <span>Sending reset link...</span>`;

    try {
      await sendPasswordReset(email);
      if (successText) {
        successText.textContent = `Password reset email sent to ${email}. Check your inbox (and spam folder).`;
      }
      if (successBox) successBox.style.display = 'flex';
      showToast('Password reset link sent!', 'success');
      form.reset();
    } catch (err) {
      if (errorText) errorText.textContent = formatAuthError(err);
      if (errorBox) errorBox.style.display = 'flex';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
}
