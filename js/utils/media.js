/**
 * Media Utilities — YouTube URL Parsing & Google Drive PDF Conversion
 */

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extract an 11-character YouTube Video ID from standard, short, embed, or shorts URLs.
 * @param {string} input
 * @param {{ allowRawId?: boolean }} [options]
 * @returns {string|null}
 */
export function extractYouTubeId(input, { allowRawId = true } = {}) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  if (allowRawId && YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        const id = url.searchParams.get('v');
        return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
      }
      const segments = url.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live', 'v'].includes(segments[0]) && segments[1]) {
        return YOUTUBE_ID_REGEX.test(segments[1]) ? segments[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isValidYouTubeUrl(input) {
  return Boolean(extractYouTubeId(input, { allowRawId: false }));
}

export function getYouTubeEmbedUrl(videoId) {
  const id = extractYouTubeId(videoId);
  return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : null;
}

export function getYouTubeThumbnailUrl(videoId, quality = 'hqdefault') {
  const id = extractYouTubeId(videoId);
  return id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : null;
}

/**
 * Extract a Google Drive File ID from common Drive share/view/open URLs.
 * @param {string} input
 * @returns {string|null}
 */
export function extractGoogleDriveFileId(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch) return fileMatch[1];

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('drive.google.com')) {
      const idParam = url.searchParams.get('id');
      if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
        return idParam;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getGoogleDrivePreviewUrl(url) {
  const fileId = extractGoogleDriveFileId(url);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return url || null;
}

export function getGoogleDriveDownloadUrl(url) {
  const fileId = extractGoogleDriveFileId(url);
  if (fileId) {
    return `https://drive.google.com/uc?export=download&id=${fileId}`;
  }
  return url || null;
}

export function formatLkr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'LKR 0';
  return `LKR ${num.toLocaleString('en-LK')}`;
}
