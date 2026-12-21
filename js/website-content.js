(function () {
  'use strict';

  const CONTENT_CACHE_PREFIX = 'ripplegames-website-content-v2:';
  const CONFIG_CACHE_KEY = 'ripplegames-public-content-v2:config';
  const CONFIG_CACHE_MAX_AGE = 24 * 60 * 60 * 1000;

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
    const response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/get_published_website_content`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        apikey: config.supabasePublishableKey,
      },
      body: JSON.stringify({ requested_locale: locale }),
    });
    if (!response.ok) throw new Error(`Website content request failed (${response.status}).`);
    const rows = await response.json();
    writeCache(cacheKey, rows);
    applyRows(rows, true);
  }

  const locale = currentLocale();
  const cacheKey = `${CONTENT_CACHE_PREFIX}${locale}`;
  const baseMessages = clone(window.RippleTranslations?.[locale]);
  const cachedRows = readCache(cacheKey);
  if (cachedRows) applyRows(cachedRows);

  if (!window.RipplePublicConfigPromise) window.RipplePublicConfigPromise = loadConfig();
  refreshContent().catch(() => {
    // Cached CMS content or the bundled translations remain in place while offline.
  });
}());
