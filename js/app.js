/**
 * IWA Digital Academy — Application Entry Point (Phase 01 Foundation)
 */

import { bindNavbarEvents, renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { initRouter } from './router.js';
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
}

document.addEventListener('DOMContentLoaded', bootstrap);
