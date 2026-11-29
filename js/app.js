/**
 * IWA Digital Academy — Application Entry Point (Phase 01–03)
 */

import { bindNavbarEvents, renderNavbar, updateNavbarAuth } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { initRouter, renderRoute, resolveRoute } from './router.js';
import { initAuth, subscribeAuth } from './services/authService.js';
import { initTheme } from './utils/ui.js';

function bootstrap() {
  const appShell = document.getElementById('app-shell');
  if (!appShell) return;

  appShell.innerHTML = `
    <a href="#page-root" class="skip-link">Skip to main content</a>
    ${renderNavbar()}
    <main id="page-root" tabindex="-1"></main>
    ${renderFooter()}
  `;

  initTheme();
  bindNavbarEvents();
  initRouter();

  // Reactively sync navbar and guarded routes whenever Firebase Auth state updates
  subscribeAuth((authState) => {
    updateNavbarAuth(authState);
    const current = resolveRoute(window.location.hash);
    if (
      current.guard?.guestOnly ||
      current.guard?.requiresAuth ||
      current.guard?.requiresAdmin
    ) {
      renderRoute();
    }
  });

  // Start Firebase Auth listener (gracefully resolves as unconfigured if keys not added yet)
  initAuth();
}

document.addEventListener('DOMContentLoaded', bootstrap);
