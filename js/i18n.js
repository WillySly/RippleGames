(function () {
  'use strict';

  const DEFAULT_LOCALE = 'en';
  const SUPPORTED_LOCALES = ['en', 'ka'];
  const LANGUAGE_LABELS = { en: 'EN', ka: 'KA' };
  const messages = window.RippleTranslations || { en: {}, ka: {} };

  function stripLocaleFromPath(pathname) {
    const stripped = String(pathname || '/').replace(/^\/(?:en|ka)(?=\/|$)/, '');
    return stripped || '/';
  }

  function localeFromLocation() {
    const pathLocale = window.location.pathname.match(/^\/(en|ka)(?=\/|$)/)?.[1];
    if (pathLocale) return pathLocale;
    if (window.location.protocol === 'file:') {
      const queryLocale = new URLSearchParams(window.location.search).get('lang');
      if (SUPPORTED_LOCALES.includes(queryLocale)) return queryLocale;
    }
    return DEFAULT_LOCALE;
  }

  function routeFromUrl(url) {
    let path = stripLocaleFromPath(url.pathname).replace(/\/$/, '') || '/';
    if (window.location.protocol === 'file:') path = `/${path.split('/').pop() || 'index.html'}`;

    if (path === '/' || path === '/index.html') return { name: 'home' };
    if (path === '/games' || path === '/games.html') return { name: 'games' };
    if (path === '/projects' || path === '/projects.html') return { name: 'projects' };
    if (path === '/news' || path === '/news.html') return { name: 'news' };
    if (path === '/what-we-do' || path === '/what-we-do.html') return { name: 'what-we-do' };
    if (path === '/search' || path === '/search.html') return { name: 'search' };
    if (path === '/game-chompo-calypse' || path === '/game-chompo-calypse.html') return { name: 'chompo' };

    const projectMatch = path.match(/^\/projects\/(.+)$/);
    if (projectMatch) return { name: 'project', slug: decodeURIComponent(projectMatch[1]) };
    if (path === '/project.html' && url.searchParams.get('slug')) {
      return { name: 'project', slug: url.searchParams.get('slug') };
    }

    const newsMatch = path.match(/^\/news\/(.+)$/);
    if (newsMatch) return { name: 'news-post', slug: decodeURIComponent(newsMatch[1]) };
    if (path === '/news-post.html' && url.searchParams.get('slug')) {
      return { name: 'news-post', slug: url.searchParams.get('slug') };
    }

    return null;
  }

  function routePath(route, targetLocale) {
    const prefix = targetLocale === 'ka' ? '/ka' : '';
    const paths = {
      home: targetLocale === 'ka' ? '/ka/' : '/',
      games: `${prefix}/games${targetLocale === 'ka' ? '' : '.html'}`,
      projects: `${prefix}/projects${targetLocale === 'ka' ? '' : '.html'}`,
      news: `${prefix}/news${targetLocale === 'ka' ? '' : '.html'}`,
      'what-we-do': `${prefix}/what-we-do${targetLocale === 'ka' ? '' : '.html'}`,
      search: `${prefix}/search${targetLocale === 'ka' ? '' : '.html'}`,
      chompo: `${prefix}/game-chompo-calypse${targetLocale === 'ka' ? '' : '.html'}`,
    };

    if (route.name === 'project') return `${prefix}/projects/${encodeURIComponent(route.slug)}`;
    if (route.name === 'news-post') return `${prefix}/news/${encodeURIComponent(route.slug)}`;
    return paths[route.name] || '';
  }

  function localeUrl(targetLocale, source = new URL(window.location.href)) {
    if (!SUPPORTED_LOCALES.includes(targetLocale)) return source.href;
    if (source.protocol === 'file:') {
      const fileUrl = new URL(source.href);
      if (targetLocale === DEFAULT_LOCALE) fileUrl.searchParams.delete('lang');
      else fileUrl.searchParams.set('lang', targetLocale);
      return fileUrl.href;
    }

    const route = routeFromUrl(source);
    if (!route) return source.href;
    const parameters = new URLSearchParams(source.search);
    parameters.delete('lang');
    if (route.name === 'project' || route.name === 'news-post') parameters.delete('slug');
    const query = parameters.toString();
    return `${routePath(route, targetLocale)}${query ? `?${query}` : ''}${source.hash}`;
  }

  function localizePath(value, targetLocale = locale) {
    if (!value || !SUPPORTED_LOCALES.includes(targetLocale)) return value;
    if (/^(?:mailto:|tel:|javascript:)/i.test(value)) return value;

    try {
      const url = new URL(value, window.location.href);
      if (!['http:', 'https:', 'file:'].includes(url.protocol)) return value;
      if (url.protocol !== 'file:' && url.origin !== window.location.origin) return value;
      if (!routeFromUrl(url)) return value;
      return localeUrl(targetLocale, url);
    } catch {
      return value;
    }
  }

  function addAlternateLinks() {
    ['en', 'ka'].forEach((language) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = language;
      link.href = localeUrl(language);
      document.head.append(link);
    });
    const fallback = document.createElement('link');
    fallback.rel = 'alternate';
    fallback.hreflang = 'x-default';
    fallback.href = localeUrl(DEFAULT_LOCALE);
    document.head.append(fallback);
  }

  function applyTranslations(root = document) {
    const navigationKeys = [
      ['#about', 'common.aboutUs'],
      ['what-we-do', 'common.whatWeDo'],
      ['games', 'common.games'],
      ['projects', 'common.projects'],
      ['news', 'common.news'],
      ['#contact', 'common.contact'],
    ];
    root.querySelectorAll('.navbar-link').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const match = navigationKeys.find(([fragment]) => href.includes(fragment));
      if (match) link.textContent = window.RippleI18n.t(match[1], link.textContent.trim());
    });
    root.querySelectorAll('.search-input').forEach((input) => {
      input.placeholder = window.RippleI18n.t('common.search', input.placeholder || 'Search');
      input.setAttribute('aria-label', window.RippleI18n.t('common.search', 'Search'));
    });
    root.querySelectorAll('.search-icon').forEach((button) => {
      button.setAttribute('aria-label', window.RippleI18n.t('common.submitSearch', 'Submit search'));
    });
    root.querySelectorAll('.menu-toggle').forEach((button) => {
      button.setAttribute('aria-label', window.RippleI18n.t('common.toggleNavigation', 'Toggle navigation'));
    });
    root.querySelectorAll('.navbar').forEach((navigation) => {
      navigation.setAttribute('aria-label', window.RippleI18n.t('common.mainNavigation', 'Main navigation'));
    });

    root.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = window.RippleI18n.t(node.dataset.i18n, node.textContent.trim());
    });
    root.querySelectorAll('[data-i18n-html]').forEach((node) => {
      node.innerHTML = window.RippleI18n.t(node.dataset.i18nHtml, node.innerHTML.trim());
    });
    ['placeholder', 'aria-label', 'alt'].forEach((attribute) => {
      const dataAttribute = `data-i18n-${attribute}`;
      root.querySelectorAll(`[${dataAttribute}]`).forEach((node) => {
        const key = node.getAttribute(dataAttribute);
        node.setAttribute(attribute, window.RippleI18n.t(key, node.getAttribute(attribute) || ''));
      });
    });
  }

  function localizeDocumentLinks() {
    if (window.location.protocol === 'file:') return;
    document.querySelectorAll('a[href]:not([data-no-localize])').forEach((link) => {
      const localized = localizePath(link.getAttribute('href'));
      if (localized) link.setAttribute('href', localized);
    });
    document.querySelectorAll('form[action]:not([data-no-localize])').forEach((form) => {
      const localized = localizePath(form.getAttribute('action'));
      if (localized) form.setAttribute('action', localized);
    });
  }

  function applyMetadata() {
    const route = routeFromUrl(new URL(window.location.href));
    if (!route) return;
    const metadataKeys = {
      home: ['meta.homeTitle', 'meta.homeDescription'],
      games: ['meta.gamesTitle', 'meta.gamesDescription'],
      projects: ['meta.projectsTitle', 'meta.projectsDescription'],
      news: ['meta.newsTitle', 'meta.newsDescription'],
      search: ['meta.searchTitle', 'meta.searchDescription'],
      'what-we-do': ['meta.whatWeDoTitle', 'meta.whatWeDoDescription'],
      project: ['meta.projectTitle', 'meta.projectDescription'],
      'news-post': ['meta.newsPostTitle', 'meta.newsPostDescription'],
      chompo: ['meta.chompoTitle', 'meta.gamesDescription'],
    };
    const keys = metadataKeys[route.name];
    if (!keys) return;
    document.title = window.RippleI18n.t(keys[0], document.title);
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.append(description);
    }
    description.content = window.RippleI18n.t(keys[1], description.content || '');
  }

  function addLanguageSwitcher() {
    const actions = document.querySelector('.navbar-actions');
    if (!actions || actions.querySelector('.lang-switcher')) return;

    const switcher = document.createElement('nav');
    switcher.className = 'lang-switcher';
    switcher.setAttribute('aria-label', window.RippleI18n.t('common.language', 'Language'));

    SUPPORTED_LOCALES.forEach((language, index) => {
      if (index) switcher.append(document.createTextNode('|'));
      const link = document.createElement('a');
      link.className = `lang-option ${language === locale ? 'active' : 'inactive'}`;
      link.href = localeUrl(language);
      link.hreflang = language;
      link.lang = language;
      link.textContent = LANGUAGE_LABELS[language];
      if (language === locale) link.setAttribute('aria-current', 'page');
      switcher.append(link);
    });

    actions.append(switcher);
  }

  function initialize() {
    document.documentElement.lang = locale;
    document.documentElement.dir = 'ltr';
    addAlternateLinks();
    applyTranslations();
    applyMetadata();
    localizeDocumentLinks();
    addLanguageSwitcher();
  }

  function refresh() {
    applyTranslations();
    applyMetadata();
  }

  const locale = localeFromLocation();
  window.RippleI18n = {
    defaultLocale: DEFAULT_LOCALE,
    supportedLocales: [...SUPPORTED_LOCALES],
    locale,
    stripLocaleFromPath,
    localizePath,
    localeUrl,
    applyTranslations,
    refresh,
    t(key, fallback = '') {
      const value = String(key || '').split('.').reduce((current, part) => current?.[part], messages[locale]);
      return typeof value === 'string' ? value : fallback || key;
    },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
}());
