/**
 * IWA Animated Lifetime Visitor Counter
 *
 * Shared global visitor counter for static GitHub Pages hosting (https://ictwithahshaan.edu.lk/):
 * - Uses an atomic server-side persistent counter backend (Abacus API by default;
 *   optionally switchable to CounterAPI v2 or first-party Firebase Firestore REST atomic increment).
 * - Prevents duplicate counting on page refresh using sessionStorage (NOT used as a visitor database).
 * - Smoothly animates from 0 to the actual server total using requestAnimationFrame ease-out.
 * - Respects prefers-reduced-motion and never fabricates/hardcodes fake visitor counts.
 */

export const VISITOR_COUNTER_CONFIG = {
  // Active backend provider: 'abacus' (works immediately, zero setup) | 'counterapi' | 'firestore'
  provider: 'abacus',
  sessionStorageKey: 'iwa_visitor_counted_session_v1',
  requestTimeoutMs: 7000,

  abacus: {
    baseUrl: 'https://abacus.jasoncameron.dev',
    namespace: 'ictwithahshaan.edu.lk',
    key: 'lifetime-visitors',
  },

  // Optional: CounterAPI v2 (requires creating a free workspace at counterapi.dev)
  counterapi: {
    baseUrl: 'https://api.counterapi.dev/v2',
    workspace: 'ictwithahshaan',
    counter: 'lifetime-visitors',
  },

  // Optional: First-party Firebase Firestore atomic increment (uses existing iwa-digital-academy project)
  firestore: {
    projectId: 'iwa-digital-academy',
    collection: 'siteStats',
    documentId: 'lifetimeVisitors',
    field: 'count',
  },
};

/* ---------- Pure Helpers (Unit-Testable in Node) ---------- */

export function resolveCounterEndpoints(config = VISITOR_COUNTER_CONFIG) {
  const provider = config.provider || 'abacus';

  if (provider === 'counterapi') {
    const { baseUrl, workspace, counter } = config.counterapi;
    const base = `${baseUrl.replace(/\/+$/, '')}/${encodeURIComponent(workspace)}/${encodeURIComponent(counter)}`;
    return {
      provider,
      hitUrl: `${base}/up`,
      getUrl: base,
    };
  }

  if (provider === 'firestore') {
    const { projectId, collection, documentId } = config.firestore;
    const docPath = `projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${encodeURIComponent(collection)}/${encodeURIComponent(documentId)}`;
    return {
      provider,
      docPath,
      hitUrl: `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents:commit`,
      getUrl: `https://firestore.googleapis.com/v1/${docPath}`,
    };
  }

  const { baseUrl, namespace, key } = config.abacus;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const ns = encodeURIComponent(namespace);
  const k = encodeURIComponent(key);
  return {
    provider: 'abacus',
    hitUrl: `${cleanBase}/hit/${ns}/${k}`,
    getUrl: `${cleanBase}/get/${ns}/${k}`,
  };
}

export function extractCountFromPayload(payload, provider = 'abacus', firestoreField = 'count') {
  if (!payload || typeof payload !== 'object') return null;

  if (provider === 'counterapi') {
    const candidate = payload.data?.up_count ?? payload.data?.value ?? payload.value ?? payload.count;
    return isValidCount(candidate) ? Math.floor(Number(candidate)) : null;
  }

  if (provider === 'firestore') {
    // Handles both GET document response and :commit transformResults response
    const transformVal = payload.writeResults?.[0]?.transformResults?.[0]?.integerValue;
    const fieldVal = payload.fields?.[firestoreField]?.integerValue;
    const candidate = transformVal ?? fieldVal;
    return isValidCount(candidate) ? Math.floor(Number(candidate)) : null;
  }

  // Abacus API: { "value": 346 }
  const candidate = payload.value ?? payload.count;
  return isValidCount(candidate) ? Math.floor(Number(candidate)) : null;
}

function isValidCount(value) {
  if (value === null || value === undefined || value === '') return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0;
}

export function shouldIncrementSession(storage, key = VISITOR_COUNTER_CONFIG.sessionStorageKey) {
  try {
    if (!storage || typeof storage.getItem !== 'function') return true;
    return storage.getItem(key) !== '1';
  } catch {
    // If sessionStorage is blocked by strict browser privacy settings, fall back to read/increment safely
    return true;
  }
}

export function markSessionCounted(storage, key = VISITOR_COUNTER_CONFIG.sessionStorageKey) {
  try {
    if (storage && typeof storage.setItem === 'function') {
      storage.setItem(key, '1');
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function computeEasedCount(target, progress, start = 1) {
  const safeTarget = Math.max(0, Math.floor(Number(target) || 0));
  if (safeTarget === 0) return 0;
  const safeStart = Math.min(safeTarget, Math.max(0, Math.floor(Number(start) || 0)));
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) return safeTarget;
  // Smooth ease-out cubic curve from start (01) to safeTarget
  const eased = 1 - Math.pow(1 - clamped, 3);
  return Math.min(safeTarget, safeStart + Math.floor((safeTarget - safeStart) * eased));
}

export function formatVisitorCount(count) {
  if (!isValidCount(count)) return '—';
  const n = Math.floor(Number(count));
  if (n >= 1 && n <= 9) {
    return `0${n}`;
  }
  return String(n);
}

/* ---------- Persistent Backend Fetcher (Concurrency-Safe Atomic Increment) ---------- */

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 7000, fetchImpl = fetch) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetchImpl(url, {
      cache: 'no-store',
      ...options,
      signal: controller ? controller.signal : undefined,
    });
    if (!response.ok) {
      const err = new Error(`Visitor counter request failed with HTTP ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchGlobalVisitorCount({
  config = VISITOR_COUNTER_CONFIG,
  storage = typeof window !== 'undefined' ? window.sessionStorage : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
} = {}) {
  if (!fetchImpl) return null;

  const endpoints = resolveCounterEndpoints(config);
  const shouldHit = shouldIncrementSession(storage, config.sessionStorageKey);
  const timeoutMs = config.requestTimeoutMs || 7000;

  if (endpoints.provider === 'firestore') {
    const fieldName = config.firestore.field || 'count';
    if (shouldHit) {
      const body = JSON.stringify({
        writes: [
          {
            transform: {
              document: endpoints.docPath,
              fieldTransforms: [
                {
                  fieldPath: fieldName,
                  increment: { integerValue: '1' },
                },
              ],
            },
          },
        ],
      });
      const data = await fetchJsonWithTimeout(
        endpoints.hitUrl,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body },
        timeoutMs,
        fetchImpl
      );
      const count = extractCountFromPayload(data, 'firestore', fieldName);
      if (count !== null) {
        markSessionCounted(storage, config.sessionStorageKey);
      }
      return count;
    }

    const data = await fetchJsonWithTimeout(endpoints.getUrl, { method: 'GET' }, timeoutMs, fetchImpl);
    return extractCountFromPayload(data, 'firestore', fieldName);
  }

  // Abacus or CounterAPI v2
  if (shouldHit) {
    const data = await fetchJsonWithTimeout(endpoints.hitUrl, { method: 'GET' }, timeoutMs, fetchImpl);
    const count = extractCountFromPayload(data, endpoints.provider);
    if (count !== null) {
      markSessionCounted(storage, config.sessionStorageKey);
    }
    return count;
  }

  try {
    const data = await fetchJsonWithTimeout(endpoints.getUrl, { method: 'GET' }, timeoutMs, fetchImpl);
    const count = extractCountFromPayload(data, endpoints.provider);
    if (count !== null) return count;
  } catch (err) {
    // If counter has not been initialized on the backend yet (HTTP 404), initialize once via /hit
    if (err && err.status === 404) {
      const initData = await fetchJsonWithTimeout(endpoints.hitUrl, { method: 'GET' }, timeoutMs, fetchImpl);
      return extractCountFromPayload(initData, endpoints.provider);
    }
    throw err;
  }

  return null;
}

/* ---------- Accessible 01 → Total Counting Animation ---------- */

export function animateCountValue(el, targetCount, { reducedMotion = false } = {}) {
  if (!el || !isValidCount(targetCount)) return;
  const finalValue = Math.floor(Number(targetCount));

  if (reducedMotion || finalValue <= 1 || typeof requestAnimationFrame !== 'function') {
    el.textContent = formatVisitorCount(finalValue);
    return;
  }

  // Smooth duration scaled gently to magnitude (900ms – 1600ms)
  const durationMs = Math.min(1600, Math.max(900, 750 + Math.round(Math.log10(finalValue + 1) * 260)));
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let lastRendered = 1;

  el.textContent = formatVisitorCount(1);

  function tick(now) {
    const elapsed = Math.max(0, now - startTime);
    const progress = Math.min(1, elapsed / durationMs);
    const current = computeEasedCount(finalValue, progress, 1);

    if (current !== lastRendered) {
      el.textContent = formatVisitorCount(current);
      lastRendered = current;
    }

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      // Always guarantee landing on the exact retrieved total
      el.textContent = formatVisitorCount(finalValue);
    }
  }

  requestAnimationFrame(tick);
}

/* ---------- Browser Initialization ---------- */

let activeInitPromise = null;

export function initVisitorCounter() {
  if (typeof document === 'undefined') return null;
  const valueEl = document.getElementById('iwa-visitor-count');
  const containerEl = document.getElementById('iwa-visitor-counter');
  if (!valueEl || !containerEl) return null;

  // Prevent duplicate concurrent requests if init is triggered more than once
  if (activeInitPromise) return activeInitPromise;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  activeInitPromise = fetchGlobalVisitorCount()
    .then((count) => {
      if (count === null) {
        valueEl.textContent = '—';
        return null;
      }
      containerEl.classList.add('is-loaded');
      animateCountValue(valueEl, count, { reducedMotion: prefersReducedMotion });
      return count;
    })
    .catch(() => {
      // Never fabricate a fake visitor count if offline or blocked by a privacy extension
      valueEl.textContent = '—';
      return null;
    });

  return activeInitPromise;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisitorCounter);
  } else {
    initVisitorCounter();
  }
}
