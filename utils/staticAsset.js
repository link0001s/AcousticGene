const {
  OSS_BASE_URL,
  CDN_BASE_URL,
  FORCE_CDN_FOR_MEDIA,
  CDN_MEDIA_PATH_PREFIXES,
  CDN_MEDIA_EXTENSIONS,
  CDN_ASSET_SIZE_MAP,
  CDN_THRESHOLD_BYTES,
} = require('../data/cdnManifest');

function normalizePath(rawPath) {
  const value = String(rawPath || '').trim();
  if (!value) {
    return '';
  }
  return value.replace(/^\/+/, '');
}

function isRemoteUrl(value) {
  return /^https?:\/\//i.test(String(value || '').trim());
}

function trimTrailingSlash(value) {
  return String(value || '').replace(/\/+$/, '');
}

function trimLeadingSlash(value) {
  return String(value || '').replace(/^\/+/, '');
}

function joinUrl(base, relativePath) {
  const left = trimTrailingSlash(base);
  const right = trimLeadingSlash(relativePath);
  if (!left || !right) {
    return '';
  }
  return `${left}/${right}`;
}

function toLocalUrl(normalizedPath) {
  if (!normalizedPath) {
    return '';
  }
  return `/${trimLeadingSlash(normalizedPath)}`;
}

function getRemoteBaseUrl() {
  const cdn = trimTrailingSlash(CDN_BASE_URL);
  if (cdn) {
    return cdn;
  }
  const oss = trimTrailingSlash(OSS_BASE_URL);
  return oss || '';
}

function getFileExt(normalizedPath) {
  const value = String(normalizedPath || '');
  const idx = value.lastIndexOf('.');
  if (idx < 0) {
    return '';
  }
  return value.slice(idx).toLowerCase();
}

function isMediaByPrefix(normalizedPath) {
  const prefixes = Array.isArray(CDN_MEDIA_PATH_PREFIXES) ? CDN_MEDIA_PATH_PREFIXES : [];
  return prefixes.some((prefix) => normalizedPath.startsWith(trimLeadingSlash(prefix)));
}

function isMediaByExt(normalizedPath) {
  const ext = getFileExt(normalizedPath);
  if (!ext) {
    return false;
  }
  const exts = Array.isArray(CDN_MEDIA_EXTENSIONS) ? CDN_MEDIA_EXTENSIONS : [];
  return exts.some((item) => String(item || '').toLowerCase() === ext);
}

function shouldUseRemote(normalizedPath, remoteBaseUrl) {
  if (!normalizedPath) {
    return false;
  }
  if (!remoteBaseUrl) {
    return false;
  }

  if (FORCE_CDN_FOR_MEDIA && (isMediaByPrefix(normalizedPath) || isMediaByExt(normalizedPath))) {
    return true;
  }

  const size = Number(CDN_ASSET_SIZE_MAP[normalizedPath] || 0);
  if (!Number.isFinite(size) || size <= CDN_THRESHOLD_BYTES) {
    return false;
  }
  return true;
}

function resolveStaticAsset(rawPath) {
  const value = String(rawPath || '').trim();
  if (!value) {
    return '';
  }
  if (isRemoteUrl(value)) {
    return value;
  }

  const normalizedPath = normalizePath(value);
  const remoteBaseUrl = getRemoteBaseUrl();
  if (shouldUseRemote(normalizedPath, remoteBaseUrl)) {
    const remoteUrl = joinUrl(remoteBaseUrl, normalizedPath);
    if (remoteUrl) {
      return remoteUrl;
    }
  }
  return toLocalUrl(normalizedPath);
}

function resolveGalleryImageByKey(imageKey, ext = 'png') {
  const key = String(imageKey || '').trim();
  const safeExt = String(ext || 'png').trim() || 'png';
  if (!key) {
    return '';
  }
  return resolveStaticAsset(`assets/gallery/${key}.${safeExt}`);
}

module.exports = {
  resolveStaticAsset,
  resolveGalleryImageByKey,
  getRemoteBaseUrl,
};
