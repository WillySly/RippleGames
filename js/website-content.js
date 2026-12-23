(function () {
  'use strict';

  const CONTENT_CACHE_PREFIX = 'ripplegames-website-content-v2:';
  const CONFIG_CACHE_KEY = 'ripplegames-public-content-v2:config';
  const CONFIG_CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
  const PREVIEW_SESSION_KEY = 'ripplegames-cms-preview-session';

  function currentLocale() {
    const pathLocale = window.location.pathname.match(/^\/(en|ka)(?=\/|$)/)?.[1];
    if (pathLocale) return pathLocale;
    if (window.location.protocol === 'file:') {
      const queryLocale = new URLSearchParams(window.location.search).get('lang');
      if (['en', 'ka'].includes(queryLocale)) return queryLocale;
    }
    return 'en';
  }

  function readCache(key, maxAge = Infinity) {
    try {
      const cached = JSON.parse(window.localStorage.getItem(key));
      if (!cached || Date.now() - cached.savedAt > maxAge) return null;
      return cached.data;
    } catch {
      return null;
    }
  }

  function writeCache(key, data) {
    try {
      window.localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
    } catch {
      // Hardcoded translations remain available when storage is unavailable.
    }
  }

  function previewSession() {
    try {
      const session = JSON.parse(window.localStorage.getItem(PREVIEW_SESSION_KEY));
      if (!session?.accessToken || Number(session.expiresAt) <= Date.now()) return null;
      return session;
    } catch {
      return null;
    }
  }

  function showPreviewBanner(message, isError = false) {
    const render = () => {
      let banner = document.querySelector('.cms-preview-banner');
      if (!banner) {
        banner = document.createElement('div');
        banner.className = 'cms-preview-banner';
        document.body.prepend(banner);
      }
      banner.textContent = message;
      banner.classList.toggle('cms-preview-banner--error', isError);
    };
    if (document.body) render();
    else document.addEventListener('DOMContentLoaded', render, { once: true });
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value || {}));
  }

  function sanitizeRichText(html) {
    const template = document.createElement('template');
    template.innerHTML = html || '';
    const allowedTags = new Set(['P', 'BR', 'STRONG', 'EM', 'B', 'I', 'A', 'UL', 'OL', 'LI']);
    [...template.content.querySelectorAll('*')].forEach((node) => {
      if (!allowedTags.has(node.tagName)) {
        node.replaceWith(...node.childNodes);
        return;
      }
      const href = node.tagName === 'A' ? node.getAttribute('href') : '';
      [...node.attributes].forEach((attribute) => node.removeAttribute(attribute.name));
      if (node.tagName === 'A' && href) {
        try {
          const url = new URL(href, window.location.origin);
          if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) throw new Error('Invalid link');
          node.setAttribute('href', href);
          node.setAttribute('rel', 'noopener noreferrer');
        } catch {
          node.replaceWith(...node.childNodes);
        }
      }
    });
    return template.innerHTML.trim();
  }

  function setTranslation(messages, key, value) {
    const parts = String(key || '').split('.').filter(Boolean);
    if (!parts.length) return;
    let target = messages;
    parts.slice(0, -1).forEach((part) => {
      if (!target[part] || typeof target[part] !== 'object') target[part] = {};
      target = target[part];
    });
    target[parts[parts.length - 1]] = value;
  }

  function applyRows(rows, refreshDocument = false) {
    const targetMessages = clone(baseMessages);
    (rows || []).forEach((row) => {
      const content = row?.content || {};
      (row?.field_definitions || []).forEach((field) => {
        if (!field.translationKey || typeof content[field.key] !== 'string') return;
        const value = field.type === 'richtext' ? sanitizeRichText(content[field.key]) : content[field.key];
        setTranslation(targetMessages, field.translationKey, value);
      });
    });
    window.RippleTranslations[locale] = targetMessages;
    if (refreshDocument) window.RippleI18n?.refresh?.();
  }

  async function loadConfig() {
    const cached = readCache(CONFIG_CACHE_KEY, CONFIG_CACHE_MAX_AGE);
    if (cached?.supabaseUrl && cached?.supabasePublishableKey) return cached;
    const response = await fetch('/api/admin-config', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Supabase is not configured.');
    const config = await response.json();
    if (!config.supabaseUrl || !config.supabasePublishableKey) throw new Error('Supabase is not configured.');
    writeCache(CONFIG_CACHE_KEY, config);
    return config;
  }

  async function refreshContent() {
    const config = await window.RipplePublicConfigPromise;
    const session = isPreview ? previewSession() : null;
    if (isPreview && !session) throw new Error('Private preview session is missing or expired.');
    const functionName = isPreview ? 'get_website_content_preview' : 'get_published_website_content';
    const headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      apikey: config.supabasePublishableKey,
    };
    if (session) headers.Authorization = `Bearer ${session.accessToken}`;
    const response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/${functionName}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(isPreview
        ? { requested_locale: locale, preview_section_id: previewSectionId || null }
        : { requested_locale: locale }),
    });
    if (!response.ok) throw new Error(`Website content request failed (${response.status}).`);
    const rows = await response.json();
    if (!isPreview) writeCache(cacheKey, rows);
    applyRows(rows, true);
  }

  const locale = currentLocale();
  const parameters = new URLSearchParams(window.location.search);
  const isPreview = parameters.get('cms-preview') === '1';
  const previewSectionId = parameters.get('cms-preview-section') || '';
  const cacheKey = `${CONTENT_CACHE_PREFIX}${locale}`;
  const baseMessages = clone(window.RippleTranslations?.[locale]);
  const cachedRows = isPreview ? null : readCache(cacheKey);
  if (cachedRows) applyRows(cachedRows);
  if (isPreview) {
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex,nofollow';
    showPreviewBanner(`DRAFT PREVIEW · ${locale.toUpperCase()} · NOT PUBLIC`);
  }

  if (!window.RipplePublicConfigPromise) window.RipplePublicConfigPromise = loadConfig();
  window.RippleWebsiteContentReady = refreshContent().catch((error) => {
    if (isPreview) showPreviewBanner(error.message || 'Private draft preview is unavailable.', true);
    // Cached CMS content or the bundled translations remain in place while offline.
  });
}());
