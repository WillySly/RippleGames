import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const STORAGE_BUCKET = 'project-images';
const NEWS_STORAGE_BUCKET = 'news-images';
const GAME_STORAGE_BUCKET = 'game-images';
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const DRAFT_DATABASE = 'ripplegames-admin';
const DRAFT_STORE = 'project-drafts';
const NEWS_DRAFT_STORE = 'news-drafts';
const ACTIVE_DRAFT_KEY = 'ripplegames-admin-active-draft';
const ACTIVE_ADMIN_TAB_KEY = 'ripplegames-admin-active-tab';
const WEBSITE_DRAFT_PREFIX = 'ripplegames-website-draft';
const WEBSITE_SELECTION_KEY = 'ripplegames-website-selection';
const WEBSITE_PREVIEW_SESSION_KEY = 'ripplegames-cms-preview-session';
let savedWebsiteSelection = {};
try {
  savedWebsiteSelection = JSON.parse(window.localStorage.getItem(WEBSITE_SELECTION_KEY)) || {};
} catch {
  savedWebsiteSelection = {};
}

const views = {
  loading: document.getElementById('loading-view'),
  login: document.getElementById('login-view'),
  dashboard: document.getElementById('dashboard-view'),
  groupForm: document.getElementById('group-form-view'),
  gameForm: document.getElementById('game-form-view'),
  projectForm: document.getElementById('project-form-view'),
  newsForm: document.getElementById('news-form-view'),
  tagForm: document.getElementById('tag-form-view'),
  unauthorized: document.getElementById('unauthorized-view'),
  configError: document.getElementById('config-error-view'),
};

const elements = {
  loginForm: document.getElementById('login-form'),
  loginButton: document.getElementById('login-button'),
  loginMessage: document.getElementById('login-message'),
  logoutButtons: document.querySelectorAll('[data-logout]'),
  dashboardMessage: document.getElementById('dashboard-message'),
  adminUser: document.getElementById('admin-user'),
  adminRole: document.getElementById('admin-role'),
  adminTabs: document.querySelectorAll('[data-admin-tab]'),
  adminPanels: document.querySelectorAll('[data-admin-panel]'),
  teamAddForm: document.getElementById('team-add-form'),
  teamMessage: document.getElementById('team-message'),
  teamList: document.getElementById('team-list'),
  websiteMessage: document.getElementById('website-content-message'),
  websitePageSelect: document.getElementById('website-page-select'),
  websiteSectionList: document.getElementById('website-section-list'),
  websiteEditorEmpty: document.getElementById('website-editor-empty'),
  websiteForm: document.getElementById('website-content-form'),
  websiteEditorPage: document.getElementById('website-editor-page'),
  websiteEditorTitle: document.getElementById('website-editor-title'),
  websiteEditorStatus: document.getElementById('website-editor-status'),
  websiteLanguageTabs: document.getElementById('website-language-tabs'),
  websiteFields: document.getElementById('website-content-fields'),
  websiteTimestamps: document.getElementById('website-content-timestamps'),
  websiteSaveDraft: document.getElementById('website-save-draft'),
  websitePublish: document.getElementById('website-publish'),
  websiteUnpublish: document.getElementById('website-unpublish'),
  websitePreview: document.getElementById('website-preview'),
  websiteHistory: document.getElementById('website-history'),
  websiteDiscardLocal: document.getElementById('website-discard-local'),
  websitePublishConfirm: document.getElementById('website-publish-confirm'),
  websiteConfirmTitle: document.getElementById('website-confirm-title'),
  websitePublishConfirmMessage: document.getElementById('website-publish-confirm-message'),
  websiteHistoryDialog: document.getElementById('website-history-dialog'),
  websiteHistoryContext: document.getElementById('website-history-context'),
  websiteHistoryClose: document.getElementById('website-history-close'),
  websiteHistoryMessage: document.getElementById('website-history-message'),
  websiteHistoryList: document.getElementById('website-history-list'),
  websiteHistoryPreview: document.getElementById('website-history-preview'),
  groupList: document.getElementById('group-list'),
  groupCount: document.getElementById('group-count'),
  projectList: document.getElementById('project-list'),
  projectCount: document.getElementById('project-count'),
  gameList: document.getElementById('game-list'),
  gameCount: document.getElementById('game-count'),
  gameSearch: document.getElementById('game-search'),
  newsList: document.getElementById('news-list'),
  newsCount: document.getElementById('news-count'),
  newsSearch: document.getElementById('news-search'),
  tagList: document.getElementById('tag-list'),
  tagCount: document.getElementById('tag-count'),
  tagSearch: document.getElementById('tag-search'),
  groupSearch: document.getElementById('group-search'),
  projectSearch: document.getElementById('project-search'),
  groupForm: document.getElementById('group-form'),
  groupFormTitle: document.getElementById('group-form-title'),
  groupFormMessage: document.getElementById('group-form-message'),
  groupName: document.getElementById('group-name'),
  groupDescription: document.getElementById('group-description'),
  groupDescriptionCount: document.getElementById('group-description-count'),
  saveGroupButton: document.getElementById('save-group-button'),
  groupTranslationState: document.getElementById('group-translation-state'),
  gameForm: document.getElementById('game-form'),
  gameFormTitle: document.getElementById('game-form-title'),
  gameFormMessage: document.getElementById('game-form-message'),
  gameTitle: document.getElementById('game-title'),
  gameSlug: document.getElementById('game-slug'),
  gamePlayableUrl: document.getElementById('game-playable-url'),
  gameCoverInput: document.getElementById('game-cover-image'),
  gameCoverPreview: document.getElementById('game-cover-preview'),
  gameTags: document.getElementById('game-tags'),
  gameStatusNote: document.getElementById('game-status-note'),
  gameTranslationState: document.getElementById('game-translation-state'),
  projectForm: document.getElementById('project-form'),
  projectFormTitle: document.getElementById('project-form-title'),
  projectFormMessage: document.getElementById('project-form-message'),
  projectTitle: document.getElementById('project-title'),
  projectSlug: document.getElementById('project-slug'),
  projectGroup: document.getElementById('project-group'),
  projectSummary: document.getElementById('project-summary'),
  projectSummaryCount: document.getElementById('project-summary-count'),
  coverInput: document.getElementById('cover-image'),
  coverPreview: document.getElementById('cover-preview'),
  galleryInput: document.getElementById('gallery-images'),
  galleryPreview: document.getElementById('gallery-preview'),
  tags: document.getElementById('project-tags'),
  projectGames: document.getElementById('project-games'),
  statusNote: document.getElementById('project-status-note'),
  projectTranslationState: document.getElementById('project-translation-state'),
  newsForm: document.getElementById('news-form'),
  newsFormTitle: document.getElementById('news-form-title'),
  newsFormMessage: document.getElementById('news-form-message'),
  newsTitle: document.getElementById('news-title'),
  newsSlug: document.getElementById('news-slug'),
  newsDate: document.getElementById('news-date'),
  newsSummary: document.getElementById('news-summary'),
  newsSummaryCount: document.getElementById('news-summary-count'),
  newsCoverInput: document.getElementById('news-cover-image'),
  newsCoverPreview: document.getElementById('news-cover-preview'),
  newsGalleryInput: document.getElementById('news-gallery-images'),
  newsGalleryPreview: document.getElementById('news-gallery-preview'),
  newsTags: document.getElementById('news-tags'),
  newsProjects: document.getElementById('news-projects'),
  newsGames: document.getElementById('news-games'),
  newsStatusNote: document.getElementById('news-status-note'),
  newsTranslationState: document.getElementById('news-translation-state'),
  tagForm: document.getElementById('tag-form'),
  tagFormTitle: document.getElementById('tag-form-title'),
  tagFormMessage: document.getElementById('tag-form-message'),
  tagName: document.getElementById('tag-name'),
  tagTranslationState: document.getElementById('tag-translation-state'),
  saveTagButton: document.getElementById('save-tag-button'),
  configErrorMessage: document.getElementById('config-error-message'),
};

const state = {
  groups: [],
  games: [],
  projects: [],
  newsPosts: [],
  tags: [],
  currentGroup: null,
  currentTag: null,
  currentProject: null,
  coverSignedUrl: '',
  pendingCover: null,
  removeCover: false,
  existingGallery: [],
  removedGallery: [],
  pendingGallery: [],
  objectUrls: [],
  slugManuallyEdited: false,
  currentNews: null,
  newsCoverSignedUrl: '',
  pendingNewsCover: null,
  removeNewsCover: false,
  existingNewsGallery: [],
  removedNewsGallery: [],
  pendingNewsGallery: [],
  newsObjectUrls: [],
  newsSlugManuallyEdited: false,
  currentGame: null,
  gameCoverSignedUrl: '',
  pendingGameCover: null,
  removeGameCover: false,
  gameObjectUrls: [],
  gameSlugManuallyEdited: false,
  formLocales: { group: 'en', project: 'en', news: 'en', game: 'en', tag: 'en' },
  translations: { group: {}, project: {}, news: {}, game: {}, tag: {} },
  sessionVersion: 0,
  authorizedUserId: '',
  currentRole: '',
  teamUsers: [],
  activeAdminTab: window.localStorage.getItem(ACTIVE_ADMIN_TAB_KEY) || 'content',
  websitePages: [],
  websiteSections: [],
  websiteLocalizations: [],
  websiteAuthors: [],
  currentWebsitePageId: savedWebsiteSelection.pageId || '',
  currentWebsiteSectionId: savedWebsiteSelection.sectionId || '',
  currentWebsiteLocale: ['en', 'ka'].includes(savedWebsiteSelection.locale) ? savedWebsiteSelection.locale : 'en',
  websiteLoaded: false,
};

let supabase;
let draftDatabasePromise;
let draftSaveTimer;
let newsDraftSaveTimer;

function showOnly(viewName) {
  Object.entries(views).forEach(([name, element]) => {
    if (element) element.hidden = name !== viewName;
  });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function setMessage(element, message = '', isError = false) {
  element.textContent = message;
  element.hidden = !message;
  element.classList.toggle('admin-message--error', Boolean(message) && isError);
}

function formatError(error, fallback) {
  if (error?.code === '23505') return 'That slug is already in use. Choose a unique slug.';
  if (error?.code === '23503') return 'This Project Group cannot be deleted while it contains Projects.';
  return error?.message || fallback;
}

function canPublishContent() {
  return state.currentRole === 'owner' || state.currentRole === 'publisher';
}

function isOwner() {
  return state.currentRole === 'owner';
}

async function setAdminTab(tabName) {
  if (!['content', 'website', 'team'].includes(tabName)) tabName = 'content';
  if (tabName === 'team' && !isOwner()) tabName = 'content';
  state.activeAdminTab = tabName;
  window.localStorage.setItem(ACTIVE_ADMIN_TAB_KEY, tabName);
  elements.adminTabs.forEach((tab) => {
    const active = tab.dataset.adminTab === tabName;
    tab.setAttribute('aria-selected', String(active));
    tab.classList.toggle('button-secondary', !active);
  });
  elements.adminPanels.forEach((panel) => {
    panel.hidden = panel.dataset.adminPanel !== tabName;
  });
  if (tabName === 'team') await loadTeamUsers();
  if (tabName === 'website') await loadWebsiteContent();
}

function applyRoleUi() {
  const publishAllowed = canPublishContent();
  elements.adminRole.textContent = state.currentRole || '';
  elements.adminRole.hidden = !state.currentRole;
  const teamTab = [...elements.adminTabs].find((tab) => tab.dataset.adminTab === 'team');
  if (teamTab) teamTab.hidden = !isOwner();
  document.querySelectorAll('[data-project-status="published"], [data-news-status="published"], [data-game-active="true"]')
    .forEach((button) => { button.hidden = !publishAllowed; });
  elements.websitePublish.hidden = !publishAllowed;
  elements.websiteUnpublish.hidden = !publishAllowed || !currentWebsiteLocalization()?.published_content;
  elements.saveGroupButton.textContent = publishAllowed ? 'Save Project Group' : 'Save Project Group Draft';
  elements.saveTagButton.textContent = publishAllowed ? 'Save Tag Translation' : 'Save Tag Draft';
  if (!isOwner() && state.activeAdminTab === 'team') setAdminTab('content');
}

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function normalizedAdminSearch(value) {
  return String(value || '').trim().toLocaleLowerCase();
}

function matchesAdminSearch(query, ...values) {
  const needle = normalizedAdminSearch(query);
  return !needle || values.some((value) => normalizedAdminSearch(value).includes(needle));
}

function updateFilteredCount(element, visible, total) {
  element.textContent = visible === total ? String(total) : `${visible}/${total}`;
}

const ADMIN_LOCALES = ['en', 'ka'];
const TRANSLATION_MODELS = {
  group: {
    table: 'project_group_translations',
    idColumn: 'project_group_id',
    fields: ['name', 'short_description'],
  },
  project: {
    table: 'project_translations',
    idColumn: 'project_id',
    fields: ['title', 'short_summary', 'overview_html', 'challenge_html', 'what_we_did_html'],
  },
  news: {
    table: 'news_post_translations',
    idColumn: 'news_id',
    fields: ['title', 'short_summary', 'body_html'],
  },
  game: {
    table: 'game_translations',
    idColumn: 'game_id',
    fields: ['title'],
  },
  tag: {
    table: 'tag_translations',
    idColumn: 'tag_id',
    fields: ['name'],
  },
};

function blankTranslation(kind) {
  return Object.fromEntries([
    ...TRANSLATION_MODELS[kind].fields.map((field) => [field, '']),
    ['status', 'draft'],
    ['_exists', false],
  ]);
}

function setTranslations(kind, rows = [], englishFallback = {}) {
  const translations = {};
  rows.forEach((row) => {
    translations[row.locale] = { ...row, _exists: true };
  });
  if (!translations.en) translations.en = { ...blankTranslation(kind), ...englishFallback };
  ADMIN_LOCALES.forEach((locale) => {
    if (!translations[locale]) translations[locale] = blankTranslation(kind);
  });
  state.translations[kind] = translations;
  state.formLocales[kind] = 'en';
}

function captureCurrentTranslation(kind) {
  const locale = state.formLocales[kind];
  if (!locale) return;
  const current = state.translations[kind][locale] || blankTranslation(kind);
  const values = { ...current };
  if (kind === 'group') {
    values.name = elements.groupName.value;
    values.short_description = elements.groupDescription.value;
  } else if (kind === 'project') {
    values.title = elements.projectTitle.value;
    values.short_summary = elements.projectSummary.value;
    values.overview_html = sanitizeRichText(document.getElementById('overview-editor').innerHTML);
    values.challenge_html = sanitizeRichText(document.getElementById('challenge-editor').innerHTML);
    values.what_we_did_html = sanitizeRichText(document.getElementById('work-editor').innerHTML);
  } else if (kind === 'news') {
    values.title = elements.newsTitle.value;
    values.short_summary = elements.newsSummary.value;
    values.body_html = sanitizeRichText(document.getElementById('news-body-editor').innerHTML);
  } else if (kind === 'game') {
    values.title = elements.gameTitle.value;
  } else if (kind === 'tag') {
    values.name = elements.tagName.value;
  }
  state.translations[kind][locale] = values;
}

function translationStatusLabel(kind, translation) {
  if (!translation?._exists && !hasTranslationContent(kind, translation)) return 'Not saved';
  return translation?.status || 'draft';
}

function updateLanguageTabs(kind) {
  const locale = state.formLocales[kind];
  document.querySelectorAll(`[data-language-tabs="${kind}"] [data-form-locale]`).forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.formLocale === locale));
  });
  const statusElement = elements[`${kind}TranslationState`];
  if (statusElement) statusElement.textContent = `${locale.toUpperCase()}: ${translationStatusLabel(kind, state.translations[kind][locale])}`;
}

function applyCurrentTranslation(kind) {
  const translation = state.translations[kind][state.formLocales[kind]] || blankTranslation(kind);
  if (kind === 'group') {
    elements.groupName.value = translation.name || '';
    elements.groupDescription.value = translation.short_description || '';
    elements.groupDescriptionCount.textContent = String(elements.groupDescription.value.length);
  } else if (kind === 'project') {
    elements.projectTitle.value = translation.title || '';
    elements.projectSummary.value = translation.short_summary || '';
    document.getElementById('overview-editor').innerHTML = sanitizeRichText(translation.overview_html || '');
    document.getElementById('challenge-editor').innerHTML = sanitizeRichText(translation.challenge_html || '');
    document.getElementById('work-editor').innerHTML = sanitizeRichText(translation.what_we_did_html || '');
    updateProjectCounters();
    elements.statusNote.textContent = `Current ${state.formLocales.project.toUpperCase()} translation: ${translationStatusLabel(kind, translation)}.`;
  } else if (kind === 'news') {
    elements.newsTitle.value = translation.title || '';
    elements.newsSummary.value = translation.short_summary || '';
    document.getElementById('news-body-editor').innerHTML = sanitizeRichText(translation.body_html || '');
    updateNewsCounters();
    elements.newsStatusNote.textContent = `Current ${state.formLocales.news.toUpperCase()} translation: ${translationStatusLabel(kind, translation)}.`;
  } else if (kind === 'game') {
    elements.gameTitle.value = translation.title || '';
    elements.gameStatusNote.textContent = `Current ${state.formLocales.game.toUpperCase()} translation: ${translationStatusLabel(kind, translation)}.`;
  } else if (kind === 'tag') {
    elements.tagName.value = translation.name || '';
  }
  updateLanguageTabs(kind);
}

function switchFormLocale(kind, locale) {
  if (!ADMIN_LOCALES.includes(locale) || locale === state.formLocales[kind]) return;
  captureCurrentTranslation(kind);
  state.formLocales[kind] = locale;
  applyCurrentTranslation(kind);
  if (kind === 'project') scheduleProjectDraftSave();
  if (kind === 'news') scheduleNewsDraftSave();
}

function hasTranslationContent(kind, translation) {
  return TRANSLATION_MODELS[kind].fields.some((field) => String(translation?.[field] || '').trim());
}

async function saveTranslations(kind, parentId) {
  const model = TRANSLATION_MODELS[kind];
  const rows = ADMIN_LOCALES
    .map((locale) => ({ locale, translation: state.translations[kind][locale] }))
    .filter(({ translation }) => translation?._exists || hasTranslationContent(kind, translation))
    .filter(({ translation }) => canPublishContent() || translation.status === 'draft')
    .map(({ locale, translation }) => ({
      [model.idColumn]: parentId,
      locale,
      ...Object.fromEntries(model.fields.map((field) => [field, translation[field] || ''])),
      status: translation.status || 'draft',
    }));
  if (!rows.length) return;
  const { error } = await supabase.from(model.table).upsert(rows, { onConflict: `${model.idColumn},locale` });
  if (error) throw error;
  rows.forEach((row) => { state.translations[kind][row.locale]._exists = true; });
}

function anyPublishedTranslation(kind) {
  return Object.values(state.translations[kind]).some((translation) =>
    translation?.status === 'published' && hasTranslationContent(kind, translation));
}

function openDraftDatabase() {
  if (!draftDatabasePromise) {
    draftDatabasePromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DRAFT_DATABASE, 2);
      request.addEventListener('upgradeneeded', () => {
        if (!request.result.objectStoreNames.contains(DRAFT_STORE)) {
          request.result.createObjectStore(DRAFT_STORE);
        }
        if (!request.result.objectStoreNames.contains(NEWS_DRAFT_STORE)) {
          request.result.createObjectStore(NEWS_DRAFT_STORE);
        }
      });
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () => reject(request.error));
    });
  }
  return draftDatabasePromise;
}

async function readProjectDraft(userId) {
  const database = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(DRAFT_STORE, 'readonly').objectStore(DRAFT_STORE).get(userId);
    request.addEventListener('success', () => resolve(request.result || null));
    request.addEventListener('error', () => reject(request.error));
  });
}

async function writeProjectDraft(userId, draft) {
  const database = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(DRAFT_STORE, 'readwrite').objectStore(DRAFT_STORE).put(draft, userId);
    request.addEventListener('success', () => resolve());
    request.addEventListener('error', () => reject(request.error));
  });
}

async function clearProjectDraft() {
  window.clearTimeout(draftSaveTimer);
  if (!state.authorizedUserId) return;
  try {
    const database = await openDraftDatabase();
    await new Promise((resolve, reject) => {
      const request = database.transaction(DRAFT_STORE, 'readwrite').objectStore(DRAFT_STORE).delete(state.authorizedUserId);
      request.addEventListener('success', () => resolve());
      request.addEventListener('error', () => reject(request.error));
    });
    if (window.localStorage.getItem(ACTIVE_DRAFT_KEY) === 'project') {
      window.localStorage.removeItem(ACTIVE_DRAFT_KEY);
    }
  } catch (error) {
    console.warn('The local Project draft could not be cleared.', error);
  }
}

function captureProjectDraft() {
  captureCurrentTranslation('project');
  return {
    projectId: document.getElementById('project-id').value || null,
    title: elements.projectTitle.value,
    slug: elements.projectSlug.value,
    projectGroupId: elements.projectGroup.value,
    shortSummary: elements.projectSummary.value,
    overviewHtml: sanitizeRichText(document.getElementById('overview-editor').innerHTML),
    challengeHtml: sanitizeRichText(document.getElementById('challenge-editor').innerHTML),
    whatWeDidHtml: sanitizeRichText(document.getElementById('work-editor').innerHTML),
    locale: state.formLocales.project,
    translations: JSON.parse(JSON.stringify(state.translations.project)),
    tags: elements.tags.value,
    gameIds: [...elements.projectGames.querySelectorAll('input:checked')].map((input) => input.value),
    pendingCover: state.pendingCover,
    removeCover: state.removeCover,
    pendingGallery: state.pendingGallery,
    removedGalleryIds: state.removedGallery.map((image) => image.id),
    slugManuallyEdited: state.slugManuallyEdited,
    savedAt: new Date().toISOString(),
  };
}

async function persistProjectDraft() {
  if (!state.authorizedUserId || views.projectForm.hidden) return;
  try {
    await writeProjectDraft(state.authorizedUserId, captureProjectDraft());
    window.localStorage.setItem(ACTIVE_DRAFT_KEY, 'project');
  } catch (error) {
    console.warn('The local Project draft could not be saved.', error);
  }
}

function scheduleProjectDraftSave() {
  window.clearTimeout(draftSaveTimer);
  draftSaveTimer = window.setTimeout(persistProjectDraft, 300);
}

async function readNewsDraft(userId) {
  const database = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(NEWS_DRAFT_STORE, 'readonly').objectStore(NEWS_DRAFT_STORE).get(userId);
    request.addEventListener('success', () => resolve(request.result || null));
    request.addEventListener('error', () => reject(request.error));
  });
}

async function writeNewsDraft(userId, draft) {
  const database = await openDraftDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(NEWS_DRAFT_STORE, 'readwrite').objectStore(NEWS_DRAFT_STORE).put(draft, userId);
    request.addEventListener('success', () => resolve());
    request.addEventListener('error', () => reject(request.error));
  });
}

async function clearNewsDraft() {
  window.clearTimeout(newsDraftSaveTimer);
  if (!state.authorizedUserId) return;
  try {
    const database = await openDraftDatabase();
    await new Promise((resolve, reject) => {
      const request = database.transaction(NEWS_DRAFT_STORE, 'readwrite').objectStore(NEWS_DRAFT_STORE).delete(state.authorizedUserId);
      request.addEventListener('success', () => resolve());
      request.addEventListener('error', () => reject(request.error));
    });
    if (window.localStorage.getItem(ACTIVE_DRAFT_KEY) === 'news') {
      window.localStorage.removeItem(ACTIVE_DRAFT_KEY);
    }
  } catch (error) {
    console.warn('The local News draft could not be cleared.', error);
  }
}

function captureNewsDraft() {
  captureCurrentTranslation('news');
  return {
    newsId: document.getElementById('news-id').value || null,
    title: elements.newsTitle.value,
    slug: elements.newsSlug.value,
    newsDate: elements.newsDate.value,
    shortSummary: elements.newsSummary.value,
    bodyHtml: sanitizeRichText(document.getElementById('news-body-editor').innerHTML),
    locale: state.formLocales.news,
    translations: JSON.parse(JSON.stringify(state.translations.news)),
    tags: elements.newsTags.value,
    projectIds: [...elements.newsProjects.querySelectorAll('input:checked')].map((input) => input.value),
    gameIds: [...elements.newsGames.querySelectorAll('input:checked')].map((input) => input.value),
    pendingCover: state.pendingNewsCover,
    removeCover: state.removeNewsCover,
    pendingGallery: state.pendingNewsGallery,
    removedGalleryIds: state.removedNewsGallery.map((image) => image.id),
    slugManuallyEdited: state.newsSlugManuallyEdited,
    savedAt: new Date().toISOString(),
  };
}

async function persistNewsDraft() {
  if (!state.authorizedUserId || views.newsForm.hidden) return;
  try {
    await writeNewsDraft(state.authorizedUserId, captureNewsDraft());
    window.localStorage.setItem(ACTIVE_DRAFT_KEY, 'news');
  } catch (error) {
    console.warn('The local News draft could not be saved.', error);
  }
}

function scheduleNewsDraftSave() {
  window.clearTimeout(newsDraftSaveTimer);
  newsDraftSaveTimer = window.setTimeout(persistNewsDraft, 300);
}

function createButton(label, className, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', handler);
  return button;
}

function createEmptyRow(message, columns = 1) {
  if (columns === 1) {
    const div = document.createElement('div');
    div.className = 'empty-row';
    div.textContent = message;
    return div;
  }

  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = columns;
  cell.className = 'empty-row';
  cell.textContent = message;
  row.append(cell);
  return row;
}

async function loadConfig() {
  const response = await fetch('/api/admin-config', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Missing or invalid Supabase environment variables.');

  const config = await response.json();
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    throw new Error('Missing or invalid Supabase environment variables.');
  }
  return config;
}

async function handleSession(session) {
  const version = ++state.sessionVersion;
  setMessage(elements.loginMessage);
  setMessage(elements.dashboardMessage);

  if (!session?.user) {
    state.authorizedUserId = '';
    state.currentRole = '';
    elements.adminUser.textContent = '';
    applyRoleUi();
    elements.loginForm.reset();
    showOnly('login');
    return;
  }

  const preserveOpenView = state.authorizedUserId === session.user.id
    && (!views.projectForm.hidden || !views.groupForm.hidden || !views.newsForm.hidden || !views.gameForm.hidden || !views.tagForm.hidden);
  if (!preserveOpenView) showOnly('loading');
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id,role')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (version !== state.sessionVersion) return;
  if (error) {
    elements.configErrorMessage.textContent = formatError(error, 'Admin authorization could not be verified.');
    showOnly('configError');
    return;
  }
  if (!data) {
    state.authorizedUserId = '';
    state.currentRole = '';
    applyRoleUi();
    showOnly('unauthorized');
    return;
  }

  if (state.authorizedUserId !== session.user.id) state.websiteLoaded = false;
  state.authorizedUserId = session.user.id;
  state.currentRole = data.role;
  elements.adminUser.textContent = session.user.email || 'Authenticated administrator';
  applyRoleUi();
  if (preserveOpenView) return;

  await loadDashboard();
  const restoredDraft = await restoreAdminDraft();
  if (!restoredDraft) {
    showOnly('dashboard');
    await setAdminTab(state.activeAdminTab);
  }
}

async function initializeAdmin() {
  try {
    const config = await loadConfig();
    supabase = createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => handleSession(session), 0);
    });

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    await handleSession(data.session);
  } catch (error) {
    elements.configErrorMessage.textContent = formatError(error, 'The authentication service could not be configured.');
    showOnly('configError');
  }
}

async function loadDashboard(successMessage = '') {
  setMessage(elements.dashboardMessage, 'Loading content…');
  const [groupsResult, projectsResult, newsResult, gamesResult, tagsResult] = await Promise.all([
    supabase.from('project_groups').select('*').order('name'),
    supabase
      .from('projects')
      .select('id,title,slug,status,project_group_id,cover_image_path,updated_at,project_groups(name)')
      .order('updated_at', { ascending: false }),
    supabase
      .from('news_posts')
      .select('id,title,slug,news_date,status,cover_image_path,updated_at,news_projects(project_id)')
      .order('news_date', { ascending: false }),
    supabase
      .from('games')
      .select('id,title,slug,playable_url,is_active,cover_image_path,updated_at')
      .order('updated_at', { ascending: false }),
    supabase.from('tags').select('*').order('name'),
  ]);

  if (groupsResult.error || projectsResult.error || newsResult.error || gamesResult.error || tagsResult.error) {
    setMessage(
      elements.dashboardMessage,
      formatError(groupsResult.error || projectsResult.error || newsResult.error || gamesResult.error || tagsResult.error, 'Content could not be loaded.'),
      true,
    );
    return;
  }

  state.groups = groupsResult.data || [];
  state.projects = projectsResult.data || [];
  state.newsPosts = newsResult.data || [];
  state.games = gamesResult.data || [];
  state.tags = tagsResult.data || [];
  renderGroups();
  renderTags();
  renderGames();
  renderProjects();
  renderNews();
  applyRoleUi();
  setMessage(elements.dashboardMessage, successMessage);
}

function renderTeamUsers() {
  elements.teamList.replaceChildren();
  if (!state.teamUsers.length) {
    elements.teamList.append(createEmptyRow('No team members have CMS access yet.', 3));
    return;
  }
  state.teamUsers.forEach((admin) => {
    const row = document.createElement('tr');
    const emailCell = document.createElement('td');
    emailCell.textContent = admin.email;

    const roleCell = document.createElement('td');
    const roleSelect = document.createElement('select');
    roleSelect.setAttribute('aria-label', `Role for ${admin.email}`);
    ['owner', 'publisher', 'editor'].forEach((role) => {
      const option = document.createElement('option');
      option.value = role;
      option.textContent = role[0].toUpperCase() + role.slice(1);
      option.selected = admin.role === role;
      roleSelect.append(option);
    });
    roleSelect.addEventListener('change', async () => {
      roleSelect.disabled = true;
      setMessage(elements.teamMessage, 'Updating role…');
      const { error } = await supabase.rpc('set_admin_user_role', {
        target_user_id: admin.user_id,
        target_role: roleSelect.value,
      });
      if (error) {
        roleSelect.value = admin.role;
        setMessage(elements.teamMessage, formatError(error, 'Role could not be updated.'), true);
      } else if (admin.user_id === state.authorizedUserId) {
        const { data } = await supabase.auth.getSession();
        await handleSession(data.session);
      } else {
        await loadTeamUsers('Role updated.');
      }
      roleSelect.disabled = false;
    });
    roleCell.append(roleSelect);

    const actionsCell = document.createElement('td');
    const removeButton = createButton('Remove', 'button-danger button-small', async () => {
      if (!window.confirm(`Remove admin access for ${admin.email}?`)) return;
      removeButton.disabled = true;
      setMessage(elements.teamMessage, 'Removing team member…');
      const { error } = await supabase.rpc('remove_admin_user', { target_user_id: admin.user_id });
      if (error) {
        setMessage(elements.teamMessage, formatError(error, 'Team member could not be removed.'), true);
        removeButton.disabled = false;
      } else if (admin.user_id === state.authorizedUserId) {
        const { data } = await supabase.auth.getSession();
        await handleSession(data.session);
      } else {
        await loadTeamUsers('Team member removed.');
      }
    });
    actionsCell.append(removeButton);
    row.append(emailCell, roleCell, actionsCell);
    elements.teamList.append(row);
  });
}

async function loadTeamUsers(successMessage = '') {
  if (!isOwner()) return;
  setMessage(elements.teamMessage, 'Loading team…');
  const { data, error } = await supabase.rpc('list_admin_users');
  if (error) {
    setMessage(elements.teamMessage, formatError(error, 'Team members could not be loaded.'), true);
    return;
  }
  state.teamUsers = data || [];
  renderTeamUsers();
  setMessage(elements.teamMessage, successMessage);
}

function currentWebsitePage() {
  return state.websitePages.find((page) => page.id === state.currentWebsitePageId) || null;
}

function currentWebsiteSection() {
  return state.websiteSections.find((section) => section.id === state.currentWebsiteSectionId) || null;
}

function currentWebsiteLocalization() {
  return state.websiteLocalizations.find((localization) =>
    localization.section_id === state.currentWebsiteSectionId
    && localization.locale === state.currentWebsiteLocale) || null;
}

function currentWebsiteAuthors() {
  return state.websiteAuthors.find((authors) =>
    authors.section_id === state.currentWebsiteSectionId
    && authors.locale === state.currentWebsiteLocale) || null;
}

function websiteLocalDraftKey() {
  return [WEBSITE_DRAFT_PREFIX, state.authorizedUserId, state.currentWebsiteSectionId, state.currentWebsiteLocale].join(':');
}

function rememberWebsiteSelection() {
  window.localStorage.setItem(WEBSITE_SELECTION_KEY, JSON.stringify({
    pageId: state.currentWebsitePageId,
    sectionId: state.currentWebsiteSectionId,
    locale: state.currentWebsiteLocale,
  }));
}

function readWebsiteLocalDraft() {
  if (!state.currentWebsiteSectionId || !state.authorizedUserId) return null;
  try {
    const value = JSON.parse(window.localStorage.getItem(websiteLocalDraftKey()));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function websiteContentMatches(left = {}, right = {}, fields = []) {
  return fields.every((field) => String(left?.[field.key] || '') === String(right?.[field.key] || ''));
}

function formatAdminTimestamp(value) {
  if (!value) return 'Never';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function formatWebsiteActivity(value, email) {
  if (!value) return 'Never';
  return `${formatAdminTimestamp(value)} by ${email || 'Imported/system'}`;
}

function captureWebsiteContent() {
  const content = {};
  elements.websiteFields.querySelectorAll('[data-website-field]').forEach((field) => {
    const value = field.dataset.fieldType === 'richtext'
      ? sanitizeRichText(field.innerHTML)
      : field.value;
    const plainValue = field.dataset.fieldType === 'richtext'
      ? new DOMParser().parseFromString(value, 'text/html').body.textContent.trim()
      : value.trim();
    if (plainValue) content[field.dataset.websiteField] = value;
  });
  return content;
}

function persistWebsiteLocalDraft() {
  if (!state.currentWebsiteSectionId) return;
  window.localStorage.setItem(websiteLocalDraftKey(), JSON.stringify(captureWebsiteContent()));
  elements.websiteEditorStatus.textContent = 'Unsaved changes';
  elements.websiteEditorStatus.className = 'status-badge';
  elements.websiteDiscardLocal.hidden = false;
}

function createWebsiteField(definition, value) {
  const wrapper = document.createElement('div');
  wrapper.className = 'website-content-field';
  const id = `website-field-${state.currentWebsiteSectionId}-${definition.key}`;
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = definition.label;
  wrapper.append(label);

  let control;
  if (definition.type === 'richtext') {
    const richEditor = document.createElement('div');
    richEditor.className = 'rich-editor';
    richEditor.dataset.editor = id;
    const toolbar = document.createElement('div');
    toolbar.className = 'rich-toolbar';
    control = document.createElement('div');
    control.className = 'rich-content';
    control.id = id;
    control.contentEditable = 'true';
    control.innerHTML = sanitizeRichText(value || '');
    richEditor.append(toolbar, control);
    wrapper.append(richEditor);
  } else if (definition.type === 'textarea') {
    control = document.createElement('textarea');
    control.id = id;
    control.rows = 5;
    control.value = value || '';
    wrapper.append(control);
  } else {
    control = document.createElement('input');
    control.id = id;
    control.type = 'text';
    control.value = value || '';
    wrapper.append(control);
  }
  control.dataset.websiteField = definition.key;
  control.dataset.fieldType = definition.type || 'text';
  if (definition.maxLength && definition.type !== 'richtext') control.maxLength = definition.maxLength;
  if (definition.maxLength) {
    const help = document.createElement('p');
    help.className = 'field-help';
    help.textContent = `Maximum ${definition.maxLength} characters.`;
    wrapper.append(help);
  }
  return wrapper;
}

function renderWebsiteEditor() {
  const page = currentWebsitePage();
  const section = currentWebsiteSection();
  elements.websiteEditorEmpty.hidden = Boolean(section);
  elements.websiteForm.hidden = !section;
  if (!section) return;
  rememberWebsiteSelection();

  const localization = currentWebsiteLocalization();
  const authors = currentWebsiteAuthors();
  const localDraft = readWebsiteLocalDraft();
  const content = localDraft || localization?.draft_content || {};
  const fields = Array.isArray(section.field_definitions) ? section.field_definitions : [];
  const published = Boolean(localization?.published_content);
  const draftChanged = Boolean(localization)
    && !websiteContentMatches(localization.draft_content, localization.published_content || {}, fields);

  elements.websiteEditorPage.textContent = `${page?.label || ''} · ${state.currentWebsiteLocale.toUpperCase()}`;
  elements.websiteEditorTitle.textContent = section.label;
  elements.websiteEditorStatus.textContent = localDraft
    ? 'Unsaved changes'
    : published && !draftChanged ? 'Published' : localization ? 'Draft' : 'Not started';
  elements.websiteEditorStatus.className = `status-badge${published && !draftChanged && !localDraft ? ' status-badge--published' : ''}`;
  elements.websiteFields.replaceChildren(...fields.map((field) => createWebsiteField(field, content[field.key])));
  setupRichEditors(elements.websiteFields);
  elements.websiteLanguageTabs.querySelectorAll('[data-website-locale]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.websiteLocale === state.currentWebsiteLocale));
  });
  elements.websiteTimestamps.textContent = `Draft saved: ${formatWebsiteActivity(localization?.draft_updated_at, authors?.updated_by_email)} · Published: ${formatWebsiteActivity(localization?.published_at, authors?.published_by_email)}`;
  elements.websiteDiscardLocal.hidden = !localDraft;
  elements.websitePublish.hidden = !canPublishContent();
  elements.websiteUnpublish.hidden = !canPublishContent() || !published;
}

function renderWebsiteNavigation() {
  elements.websitePageSelect.replaceChildren(...state.websitePages.map((page) => {
    const option = document.createElement('option');
    option.value = page.id;
    option.textContent = page.label;
    option.selected = page.id === state.currentWebsitePageId;
    return option;
  }));

  const sections = state.websiteSections.filter((section) => section.page_id === state.currentWebsitePageId);
  elements.websiteSectionList.replaceChildren(...sections.map((section) => {
    const button = createButton(section.label, 'website-section-button', () => {
      state.currentWebsiteSectionId = section.id;
      renderWebsiteNavigation();
      renderWebsiteEditor();
    });
    button.setAttribute('aria-current', String(section.id === state.currentWebsiteSectionId));
    return button;
  }));
}

async function loadWebsiteContent(successMessage = '', force = false) {
  if (state.websiteLoaded && !force) return;
  setMessage(elements.websiteMessage, 'Loading website content…');
  const [pagesResult, sectionsResult, localizationsResult, authorsResult] = await Promise.all([
    supabase.from('website_pages').select('*').eq('is_active', true).order('sort_order').order('page_key'),
    supabase.from('website_sections').select('*').eq('is_active', true).order('sort_order').order('section_key'),
    supabase.from('website_section_localizations').select('*'),
    supabase.rpc('list_website_content_authors'),
  ]);
  const error = pagesResult.error || sectionsResult.error || localizationsResult.error || authorsResult.error;
  if (error) {
    setMessage(elements.websiteMessage, formatError(error, 'Website content could not be loaded.'), true);
    return;
  }

  state.websitePages = pagesResult.data || [];
  state.websiteSections = sectionsResult.data || [];
  state.websiteLocalizations = localizationsResult.data || [];
  state.websiteAuthors = authorsResult.data || [];
  state.websiteLoaded = true;
  if (!state.websitePages.some((page) => page.id === state.currentWebsitePageId)) {
    state.currentWebsitePageId = state.websitePages[0]?.id || '';
  }
  const pageSections = state.websiteSections.filter((section) => section.page_id === state.currentWebsitePageId);
  if (!pageSections.some((section) => section.id === state.currentWebsiteSectionId)) {
    state.currentWebsiteSectionId = pageSections[0]?.id || '';
  }
  renderWebsiteNavigation();
  renderWebsiteEditor();
  setMessage(elements.websiteMessage, successMessage || (state.websitePages.length ? '' : 'No website pages have been configured yet.'));
}

function validateWebsiteContent(content) {
  const section = currentWebsiteSection();
  const fields = section?.field_definitions || [];
  if (!Object.keys(content).length) throw new Error('Enter at least one value before publishing.');
  fields.forEach((field) => {
    const rawValue = String(content[field.key] || '');
    if (field.maxLength && rawValue.length > field.maxLength) {
      throw new Error(`${field.label} must be ${field.maxLength} characters or fewer.`);
    }
  });
}

function confirmAdminAction(title, message) {
  elements.websiteConfirmTitle.textContent = title;
  elements.websitePublishConfirmMessage.textContent = message;
  elements.websitePublishConfirm.returnValue = '';
  elements.websitePublishConfirm.showModal();
  return new Promise((resolve) => {
    elements.websitePublishConfirm.addEventListener('close', () => {
      resolve(elements.websitePublishConfirm.returnValue === 'confirm');
    }, { once: true });
  });
}

async function saveWebsiteContent({ publish = false } = {}) {
  const section = currentWebsiteSection();
  if (!section) return;
  const content = captureWebsiteContent();
  if (publish) {
    validateWebsiteContent(content);
    if (!await confirmAdminAction(
      'Publish changes?',
      `Publish the ${state.currentWebsiteLocale.toUpperCase()} changes to “${section.label}”?`,
    )) return;
  }
  const buttons = elements.websiteForm.querySelectorAll('button');
  buttons.forEach((button) => { button.disabled = true; });
  setMessage(elements.websiteMessage, publish ? 'Publishing section…' : 'Saving draft…');
  try {
    const { error: saveError } = await supabase.rpc('save_website_section_draft', {
      target_section_id: section.id,
      target_locale: state.currentWebsiteLocale,
      target_content: content,
    });
    if (saveError) throw saveError;
    if (publish) {
      const { error: publishError } = await supabase.rpc('publish_website_section', {
        target_section_id: section.id,
        target_locale: state.currentWebsiteLocale,
      });
      if (publishError) throw publishError;
    }
    window.localStorage.removeItem(websiteLocalDraftKey());
    state.websiteLoaded = false;
    await loadWebsiteContent(publish ? 'Section published.' : 'Draft saved.', true);
  } catch (error) {
    persistWebsiteLocalDraft();
    setMessage(elements.websiteMessage, formatError(error, publish ? 'Section could not be published.' : 'Draft could not be saved.'), true);
  } finally {
    buttons.forEach((button) => { button.disabled = false; });
  }
}

async function unpublishWebsiteContent() {
  const section = currentWebsiteSection();
  if (!section || !await confirmAdminAction(
    'Unpublish content?',
    `Unpublish the ${state.currentWebsiteLocale.toUpperCase()} version of “${section.label}”?`,
  )) return;
  setMessage(elements.websiteMessage, 'Unpublishing section…');
  const { error } = await supabase.rpc('unpublish_website_section', {
    target_section_id: section.id,
    target_locale: state.currentWebsiteLocale,
  });
  if (error) {
    setMessage(elements.websiteMessage, formatError(error, 'Section could not be unpublished.'), true);
    return;
  }
  state.websiteLoaded = false;
  await loadWebsiteContent('Section unpublished.', true);
}

function websitePreviewPath(page, locale) {
  const pagePath = page?.path === '*' ? '/' : page?.path || '/';
  if (locale !== 'ka') return pagePath;
  if (pagePath === '/') return '/ka/';
  return `/ka${pagePath.replace(/\.html$/, '')}`;
}

async function previewWebsiteContent() {
  const section = currentWebsiteSection();
  const page = currentWebsitePage();
  if (!section || !page) return;
  const previewWindow = window.open('about:blank', '_blank');
  if (!previewWindow) {
    setMessage(elements.websiteMessage, 'Allow pop-ups to open the private draft preview.', true);
    return;
  }

  elements.websitePreview.disabled = true;
  setMessage(elements.websiteMessage, 'Preparing private preview…');
  try {
    const content = captureWebsiteContent();
    const { error: saveError } = await supabase.rpc('save_website_section_draft', {
      target_section_id: section.id,
      target_locale: state.currentWebsiteLocale,
      target_content: content,
    });
    if (saveError) throw saveError;

    const { data, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !data.session?.access_token) throw sessionError || new Error('Your Admin session has expired.');
    const sessionExpiry = Number(data.session.expires_at || 0) * 1000;
    window.localStorage.setItem(WEBSITE_PREVIEW_SESSION_KEY, JSON.stringify({
      accessToken: data.session.access_token,
      expiresAt: Math.min(sessionExpiry || Date.now() + 5 * 60 * 1000, Date.now() + 5 * 60 * 1000),
    }));

    const previewUrl = new URL(websitePreviewPath(page, state.currentWebsiteLocale), window.location.origin);
    previewUrl.searchParams.set('cms-preview', '1');
    previewUrl.searchParams.set('cms-preview-section', section.id);
    previewWindow.location.replace(previewUrl.href);
    window.localStorage.removeItem(websiteLocalDraftKey());
    state.websiteLoaded = false;
    await loadWebsiteContent('Draft saved and private preview opened.', true);
  } catch (error) {
    previewWindow.close();
    setMessage(elements.websiteMessage, formatError(error, 'Draft preview could not be opened.'), true);
  } finally {
    elements.websitePreview.disabled = false;
  }
}

function renderWebsiteRevisionPreview(revision) {
  const section = currentWebsiteSection();
  const fields = section?.field_definitions || [];
  const heading = document.createElement('h3');
  heading.textContent = formatAdminTimestamp(revision.published_at);
  const content = document.createElement('div');
  fields.forEach((field) => {
    if (typeof revision.content?.[field.key] !== 'string') return;
    const wrapper = document.createElement('div');
    wrapper.className = 'website-history-field';
    const label = document.createElement('h4');
    label.textContent = field.label;
    const value = document.createElement('p');
    if (field.type === 'richtext') value.innerHTML = sanitizeRichText(revision.content[field.key]);
    else value.textContent = revision.content[field.key];
    wrapper.append(label, value);
    content.append(wrapper);
  });
  elements.websiteHistoryPreview.replaceChildren(heading, content);
}

async function restoreWebsiteRevision(revision) {
  if (!await confirmAdminAction(
    'Restore revision?',
    'Restore this revision into the current Draft? The public website will not change until it is published.',
  )) return;
  setMessage(elements.websiteHistoryMessage, 'Restoring revision…');
  const { error } = await supabase.rpc('restore_website_section_revision_to_draft', {
    target_revision_id: revision.id,
  });
  if (error) {
    setMessage(elements.websiteHistoryMessage, formatError(error, 'Revision could not be restored.'), true);
    return;
  }
  window.localStorage.removeItem(websiteLocalDraftKey());
  elements.websiteHistoryDialog.close();
  state.websiteLoaded = false;
  await loadWebsiteContent('Revision restored to Draft. Review it before publishing.', true);
}

function renderWebsiteHistory(revisions) {
  elements.websiteHistoryList.replaceChildren();
  elements.websiteHistoryPreview.innerHTML = '<p>Select a revision to view its contents.</p>';
  if (!revisions.length) {
    elements.websiteHistoryList.append(createEmptyRow('No published revisions yet.'));
    return;
  }
  revisions.forEach((revision) => {
    const row = document.createElement('article');
    row.className = 'website-history-row';
    const title = document.createElement('strong');
    title.textContent = formatAdminTimestamp(revision.published_at);
    const author = document.createElement('p');
    author.textContent = revision.published_by_email || 'Imported or unavailable publisher';
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(
      createButton('View', 'button-secondary button-small', () => renderWebsiteRevisionPreview(revision)),
      createButton('Restore to Draft', 'button-secondary button-small', () => restoreWebsiteRevision(revision)),
    );
    row.append(title, author, actions);
    elements.websiteHistoryList.append(row);
  });
}

async function openWebsiteHistory() {
  const section = currentWebsiteSection();
  if (!section) return;
  elements.websiteHistoryContext.textContent = `${currentWebsitePage()?.label || ''} · ${section.label} · ${state.currentWebsiteLocale.toUpperCase()}`;
  elements.websiteHistoryDialog.showModal();
  setMessage(elements.websiteHistoryMessage, 'Loading revision history…');
  const { data, error } = await supabase.rpc('list_website_section_revisions', {
    target_section_id: section.id,
    target_locale: state.currentWebsiteLocale,
  });
  if (error) {
    setMessage(elements.websiteHistoryMessage, formatError(error, 'Revision history could not be loaded.'), true);
    return;
  }
  renderWebsiteHistory(data || []);
  setMessage(elements.websiteHistoryMessage);
}

function renderGroups() {
  elements.groupList.replaceChildren();
  const groups = state.groups.filter((group) => matchesAdminSearch(
    elements.groupSearch.value,
    group.name,
    group.short_description,
  ));
  updateFilteredCount(elements.groupCount, groups.length, state.groups.length);
  if (!state.groups.length) {
    elements.groupList.append(createEmptyRow('No Project Groups yet. Create one before adding a Project.'));
    return;
  }
  if (!groups.length) {
    elements.groupList.append(createEmptyRow('No Project Groups match your search.'));
    return;
  }

  groups.forEach((group) => {
    const row = document.createElement('article');
    row.className = 'group-row';
    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = group.name;
    const description = document.createElement('p');
    description.textContent = group.short_description || 'No description';
    content.append(title, description);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createButton('Edit', 'button-secondary button-small', () => openGroupForm(group)));
    if (canPublishContent()) actions.append(createButton('Delete', 'button-danger button-small', () => deleteGroup(group)));
    row.append(content, actions);
    elements.groupList.append(row);
  });
}

function renderTags() {
  elements.tagList.replaceChildren();
  const tags = state.tags.filter((tag) => matchesAdminSearch(elements.tagSearch.value, tag.name, tag.slug));
  updateFilteredCount(elements.tagCount, tags.length, state.tags.length);
  if (!state.tags.length) {
    elements.tagList.append(createEmptyRow('No tags yet. Tags are created when they are assigned to content.'));
    return;
  }
  if (!tags.length) {
    elements.tagList.append(createEmptyRow('No tags match your search.'));
    return;
  }
  tags.forEach((tag) => {
    const row = document.createElement('article');
    row.className = 'group-row';
    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = tag.name;
    const slug = document.createElement('p');
    slug.textContent = tag.slug;
    content.append(title, slug);
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createButton('Edit translations', 'button-secondary button-small', () => openTagForm(tag)));
    row.append(content, actions);
    elements.tagList.append(row);
  });
}

function renderGames() {
  elements.gameList.replaceChildren();
  const games = state.games.filter((game) => matchesAdminSearch(
    elements.gameSearch.value,
    game.title,
    game.slug,
    game.playable_url,
    game.is_active ? 'active' : 'inactive',
  ));
  updateFilteredCount(elements.gameCount, games.length, state.games.length);
  if (!state.games.length) {
    elements.gameList.append(createEmptyRow('No Games yet.', 4));
    return;
  }
  if (!games.length) {
    elements.gameList.append(createEmptyRow('No Games match your search.', 4));
    return;
  }

  games.forEach((game) => {
    const row = document.createElement('tr');
    const titleCell = document.createElement('td');
    const title = document.createElement('strong');
    title.textContent = game.title;
    const slug = document.createElement('div');
    slug.className = 'field-help';
    slug.textContent = game.slug;
    titleCell.append(title, slug);

    const urlCell = document.createElement('td');
    urlCell.textContent = game.playable_url;
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = `status-badge status-badge--${game.is_active ? 'active' : 'inactive'}`;
    status.textContent = game.is_active ? 'Active' : 'Inactive';
    statusCell.append(status);

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createButton('Edit', 'button-secondary button-small', () => openGameForm(game.id)));
    if (canPublishContent()) actions.append(createButton('Delete', 'button-danger button-small', () => deleteGame(game)));
    actionsCell.append(actions);
    row.append(titleCell, urlCell, statusCell, actionsCell);
    elements.gameList.append(row);
  });
}

function renderProjects() {
  elements.projectList.replaceChildren();
  const projects = state.projects.filter((project) => matchesAdminSearch(
    elements.projectSearch.value,
    project.title,
    project.slug,
    project.status,
    project.project_groups?.name,
  ));
  updateFilteredCount(elements.projectCount, projects.length, state.projects.length);
  if (!state.projects.length) {
    elements.projectList.append(createEmptyRow('No Projects yet.', 4));
    return;
  }
  if (!projects.length) {
    elements.projectList.append(createEmptyRow('No Projects match your search.', 4));
    return;
  }

  projects.forEach((project) => {
    const row = document.createElement('tr');
    const titleCell = document.createElement('td');
    const title = document.createElement('strong');
    title.textContent = project.title;
    const slug = document.createElement('div');
    slug.className = 'field-help';
    slug.textContent = project.slug;
    titleCell.append(title, slug);

    const groupCell = document.createElement('td');
    groupCell.textContent = project.project_groups?.name || 'Unknown group';
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = `status-badge status-badge--${project.status}`;
    status.textContent = project.status;
    statusCell.append(status);

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createButton('Edit', 'button-secondary button-small', () => openProjectForm(project.id)));
    if (canPublishContent()) actions.append(createButton('Delete', 'button-danger button-small', () => deleteProject(project)));
    actionsCell.append(actions);
    row.append(titleCell, groupCell, statusCell, actionsCell);
    elements.projectList.append(row);
  });
}

function renderNews() {
  elements.newsList.replaceChildren();
  const posts = state.newsPosts.filter((post) => matchesAdminSearch(
    elements.newsSearch.value,
    post.title,
    post.slug,
    post.news_date,
    post.status,
  ));
  updateFilteredCount(elements.newsCount, posts.length, state.newsPosts.length);
  if (!state.newsPosts.length) {
    elements.newsList.append(createEmptyRow('No News posts yet.', 5));
    return;
  }
  if (!posts.length) {
    elements.newsList.append(createEmptyRow('No News posts match your search.', 5));
    return;
  }

  posts.forEach((post) => {
    const row = document.createElement('tr');
    const titleCell = document.createElement('td');
    const title = document.createElement('strong');
    title.textContent = post.title;
    const slug = document.createElement('div');
    slug.className = 'field-help';
    slug.textContent = post.slug;
    titleCell.append(title, slug);

    const dateCell = document.createElement('td');
    dateCell.textContent = post.news_date;
    const projectsCell = document.createElement('td');
    const linkedCount = post.news_projects?.length || 0;
    projectsCell.textContent = linkedCount ? `${linkedCount} linked` : 'None';
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = `status-badge status-badge--${post.status}`;
    status.textContent = post.status;
    statusCell.append(status);

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(createButton('Edit', 'button-secondary button-small', () => openNewsForm(post.id)));
    if (canPublishContent()) actions.append(createButton('Delete', 'button-danger button-small', () => deleteNews(post)));
    actionsCell.append(actions);
    row.append(titleCell, dateCell, projectsCell, statusCell, actionsCell);
    elements.newsList.append(row);
  });
}

async function openGroupForm(group = null) {
  elements.groupForm.reset();
  setMessage(elements.groupFormMessage);
  state.currentGroup = group;
  document.getElementById('group-id').value = group?.id || '';
  elements.groupFormTitle.textContent = group ? 'Edit Project Group' : 'New Project Group';
  if (group) {
    showOnly('loading');
    const { data, error } = await supabase
      .from('project_group_translations')
      .select('*')
      .eq('project_group_id', group.id);
    if (error) {
      showOnly('dashboard');
      setMessage(elements.dashboardMessage, formatError(error, 'Project Group translations could not be loaded.'), true);
      return;
    }
    setTranslations('group', data, {
      name: group.name,
      short_description: group.short_description || '',
      status: 'published',
    });
  } else {
    setTranslations('group', [], { status: 'published' });
  }
  applyCurrentTranslation('group');
  showOnly('groupForm');
  elements.groupName.focus();
}

async function saveGroup(event) {
  event.preventDefault();
  setMessage(elements.groupFormMessage);
  elements.saveGroupButton.disabled = true;

  const formData = new FormData(elements.groupForm);
  const existingId = String(formData.get('id') || '');
  const id = existingId || crypto.randomUUID();
  captureCurrentTranslation('group');
  state.translations.group[state.formLocales.group].status = canPublishContent() ? 'published' : 'draft';
  const english = state.translations.group.en;
  const values = {
    id,
    name: String(english.name || '').trim(),
    short_description: String(english.short_description || '').trim(),
  };

  try {
    if (!values.name) throw new Error('An English Project Group name is required.');
    const query = existingId
      ? supabase.from('project_groups').update(values).eq('id', id)
      : supabase.from('project_groups').insert(values);
    const { error } = await query;
    if (error) throw error;
    await saveTranslations('group', id);
    showOnly('dashboard');
    await loadDashboard(existingId ? 'Project Group translation updated.' : 'Project Group created.');
  } catch (error) {
    setMessage(elements.groupFormMessage, formatError(error, 'Project Group could not be saved.'), true);
  } finally {
    elements.saveGroupButton.disabled = false;
  }
}

async function deleteGroup(group) {
  if (!window.confirm(`Delete the Project Group “${group.name}”?`)) return;
  setMessage(elements.dashboardMessage, 'Deleting Project Group…');
  const { error } = await supabase.from('project_groups').delete().eq('id', group.id);
  if (error) {
    setMessage(elements.dashboardMessage, formatError(error, 'Project Group could not be deleted.'), true);
    return;
  }
  await loadDashboard('Project Group deleted.');
}

async function openTagForm(tag) {
  elements.tagForm.reset();
  setMessage(elements.tagFormMessage);
  state.currentTag = tag;
  elements.tagFormTitle.textContent = `Edit Tag: ${tag.name}`;
  document.getElementById('tag-id').value = tag.id;
  showOnly('loading');
  const { data, error } = await supabase
    .from('tag_translations')
    .select('*')
    .eq('tag_id', tag.id);
  if (error) {
    showOnly('dashboard');
    setMessage(elements.dashboardMessage, formatError(error, 'Tag translations could not be loaded.'), true);
    return;
  }
  setTranslations('tag', data, { name: tag.name, status: 'published' });
  applyCurrentTranslation('tag');
  showOnly('tagForm');
  elements.tagName.focus();
}

async function saveTag(event) {
  event.preventDefault();
  setMessage(elements.tagFormMessage);
  elements.saveTagButton.disabled = true;
  const tagId = document.getElementById('tag-id').value;
  captureCurrentTranslation('tag');
  state.translations.tag[state.formLocales.tag].status = canPublishContent() ? 'published' : 'draft';
  const english = state.translations.tag.en;
  try {
    if (!tagId || !String(english.name || '').trim()) throw new Error('An English tag name is required.');
    const { error } = await supabase.from('tags').update({ name: english.name.trim() }).eq('id', tagId);
    if (error) throw error;
    await saveTranslations('tag', tagId);
    showOnly('dashboard');
    await loadDashboard('Tag translation updated.');
  } catch (error) {
    setMessage(elements.tagFormMessage, formatError(error, 'Tag translation could not be saved.'), true);
  } finally {
    elements.saveTagButton.disabled = false;
  }
}

function resetGameMediaState() {
  state.gameObjectUrls.forEach(({ url }) => URL.revokeObjectURL(url));
  state.gameObjectUrls = [];
  state.gameCoverSignedUrl = '';
  state.pendingGameCover = null;
  state.removeGameCover = false;
  elements.gameCoverInput.value = '';
  elements.gameCoverPreview.replaceChildren();
}

function gameObjectUrl(file) {
  const existing = state.gameObjectUrls.find((entry) => entry.file === file);
  if (existing) return existing.url;
  const url = URL.createObjectURL(file);
  state.gameObjectUrls.push({ file, url });
  return url;
}

function renderGameCoverPreview() {
  elements.gameCoverPreview.replaceChildren();
  if (state.pendingGameCover) {
    elements.gameCoverPreview.append(previewCard(gameObjectUrl(state.pendingGameCover), state.pendingGameCover.name, () => {
      state.pendingGameCover = null;
      elements.gameCoverInput.value = '';
      renderGameCoverPreview();
    }));
    return;
  }
  if (state.currentGame?.cover_image_path && !state.removeGameCover && state.gameCoverSignedUrl) {
    elements.gameCoverPreview.append(previewCard(state.gameCoverSignedUrl, 'Current cover image', () => {
      state.removeGameCover = true;
      renderGameCoverPreview();
    }));
  }
}

async function openGameForm(gameId = null) {
  elements.gameForm.reset();
  resetGameMediaState();
  setMessage(elements.gameFormMessage);
  state.currentGame = null;
  state.gameSlugManuallyEdited = Boolean(gameId);
  setTranslations('game');

  if (!gameId) {
    elements.gameFormTitle.textContent = 'New Game';
    applyCurrentTranslation('game');
    showOnly('gameForm');
    elements.gameTitle.focus();
    return;
  }

  showOnly('loading');
  const [gameResult, tagsResult, translationsResult] = await Promise.all([
    supabase.from('games').select('*').eq('id', gameId).single(),
    supabase.from('game_tags').select('tags(name)').eq('game_id', gameId),
    supabase.from('game_translations').select('*').eq('game_id', gameId),
  ]);
  const error = gameResult.error || tagsResult.error || translationsResult.error;
  if (error) {
    showOnly('dashboard');
    setMessage(elements.dashboardMessage, formatError(error, 'Game could not be loaded.'), true);
    return;
  }

  const game = gameResult.data;
  state.currentGame = game;
  elements.gameFormTitle.textContent = 'Edit Game';
  document.getElementById('game-id').value = game.id;
  elements.gameSlug.value = game.slug;
  elements.gamePlayableUrl.value = game.playable_url;
  elements.gameTags.value = (tagsResult.data || []).map((row) => row.tags?.name).filter(Boolean).join(', ');
  setTranslations('game', translationsResult.data, {
    title: game.title,
    status: game.is_active ? 'published' : 'draft',
  });
  applyCurrentTranslation('game');

  try {
    state.gameCoverSignedUrl = await signedUrl(game.cover_image_path, GAME_STORAGE_BUCKET);
  } catch (error) {
    setMessage(elements.gameFormMessage, formatError(error, 'The cover image preview could not be loaded.'), true);
  }
  renderGameCoverPreview();
  showOnly('gameForm');
}

async function saveGameTags(gameId, tagValues) {
  const { error: deleteError } = await supabase.from('game_tags').delete().eq('game_id', gameId);
  if (deleteError) throw deleteError;
  if (!tagValues.length) return;

  const { data: tags, error: tagError } = await supabase
    .from('tags')
    .upsert(tagValues, { onConflict: 'slug' })
    .select('id,name');
  if (tagError) throw tagError;
  await ensureEnglishTagTranslations(tags);
  const { error: joinError } = await supabase
    .from('game_tags')
    .insert(tags.map((tag) => ({ game_id: gameId, tag_id: tag.id })));
  if (joinError) throw joinError;
}

async function saveGame(event) {
  event.preventDefault();
  const requestedActive = event.submitter?.dataset.gameActive;
  if (requestedActive === undefined) return;
  setMessage(elements.gameFormMessage);

  const submitButtons = elements.gameForm.querySelectorAll('button[type="submit"]');
  submitButtons.forEach((button) => { button.disabled = true; });
  const formData = new FormData(elements.gameForm);
  const existingId = String(formData.get('id') || '');
  const gameId = existingId || crypto.randomUUID();
  const oldCoverPath = state.currentGame?.cover_image_path || '';
  captureCurrentTranslation('game');
  state.translations.game[state.formLocales.game].status = requestedActive === 'true' ? 'published' : 'draft';
  const english = state.translations.game.en;
  const values = {
    id: gameId,
    title: String(english.title || '').trim(),
    slug: slugify(String(formData.get('slug') || '')),
    playable_url: String(formData.get('playable_url') || '').trim(),
    cover_image_path: state.removeGameCover && !state.pendingGameCover ? null : oldCoverPath || null,
    is_active: anyPublishedTranslation('game'),
  };
  elements.gameSlug.value = values.slug;

  try {
    if (!values.title || !values.slug || !values.playable_url) {
      throw new Error('An English title, slug, and playable URL/route are required.');
    }
    const saveResult = existingId
      ? await supabase.from('games').update(values).eq('id', gameId).select().single()
      : await supabase.from('games').insert(values).select().single();
    if (saveResult.error) throw saveResult.error;
    state.currentGame = saveResult.data;
    document.getElementById('game-id').value = gameId;
    await saveTranslations('game', gameId);

    await saveGameTags(gameId, normalizedTags(String(formData.get('tags') || '')));

    if (state.pendingGameCover) {
      const newCoverPath = await uploadImage(gameId, 'cover', state.pendingGameCover, GAME_STORAGE_BUCKET);
      const { error } = await supabase.from('games').update({ cover_image_path: newCoverPath }).eq('id', gameId);
      if (error) {
        await supabase.storage.from(GAME_STORAGE_BUCKET).remove([newCoverPath]);
        throw error;
      }
      state.currentGame.cover_image_path = newCoverPath;
      state.pendingGameCover = null;
      if (oldCoverPath) await supabase.storage.from(GAME_STORAGE_BUCKET).remove([oldCoverPath]);
    } else if (state.removeGameCover && oldCoverPath) {
      const { error } = await supabase.storage.from(GAME_STORAGE_BUCKET).remove([oldCoverPath]);
      if (error) throw error;
      state.currentGame.cover_image_path = null;
    }

    resetGameMediaState();
    showOnly('dashboard');
    await loadDashboard(requestedActive === 'true' ? 'Game translation published.' : 'Game translation saved as Draft.');
  } catch (error) {
    setMessage(elements.gameFormMessage, formatError(error, 'Game could not be saved.'), true);
  } finally {
    submitButtons.forEach((button) => { button.disabled = false; });
  }
}

async function deleteGame(game) {
  if (!window.confirm(`Delete the Game “${game.title}”? This also removes its cover image.`)) return;
  setMessage(elements.dashboardMessage, 'Deleting Game…');
  const { error: deleteError } = await supabase.from('games').delete().eq('id', game.id);
  if (deleteError) {
    setMessage(elements.dashboardMessage, formatError(deleteError, 'Game could not be deleted.'), true);
    return;
  }
  if (game.cover_image_path) {
    const { error: storageError } = await supabase.storage.from(GAME_STORAGE_BUCKET).remove([game.cover_image_path]);
    if (storageError) {
      await loadDashboard('Game deleted, but its stored cover image could not be removed.');
      setMessage(elements.dashboardMessage, 'Game deleted, but its stored cover image could not be removed.', true);
      return;
    }
  }
  await loadDashboard('Game deleted.');
}

function cleanupObjectUrls() {
  state.objectUrls.forEach(({ url }) => URL.revokeObjectURL(url));
  state.objectUrls = [];
}

function objectUrl(file) {
  const existing = state.objectUrls.find((entry) => entry.file === file);
  if (existing) return existing.url;
  const url = URL.createObjectURL(file);
  state.objectUrls.push({ file, url });
  return url;
}

function resetProjectMediaState() {
  cleanupObjectUrls();
  state.coverSignedUrl = '';
  state.pendingCover = null;
  state.removeCover = false;
  state.existingGallery = [];
  state.removedGallery = [];
  state.pendingGallery = [];
  elements.coverInput.value = '';
  elements.galleryInput.value = '';
  elements.coverPreview.replaceChildren();
  elements.galleryPreview.replaceChildren();
}

function populateGroupSelect(selectedId = '') {
  elements.projectGroup.replaceChildren();
  const prompt = document.createElement('option');
  prompt.value = '';
  prompt.textContent = 'Select a Project Group';
  elements.projectGroup.append(prompt);
  state.groups.forEach((group) => {
    const option = document.createElement('option');
    option.value = group.id;
    option.textContent = group.name;
    option.selected = group.id === selectedId;
    elements.projectGroup.append(option);
  });
}

function populateGameSelector(container, inputName, selectedIds = []) {
  const selected = new Set(selectedIds);
  container.replaceChildren();
  if (!state.games.length) {
    const message = document.createElement('p');
    message.className = 'field-help';
    message.textContent = 'No Games are available. Create a Game in the registry first.';
    container.append(message);
    return;
  }

  state.games.forEach((game) => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = inputName;
    checkbox.value = game.id;
    checkbox.checked = selected.has(game.id);
    const text = document.createElement('span');
    text.textContent = game.is_active ? game.title : `${game.title} (inactive)`;
    label.append(checkbox, text);
    container.append(label);
  });
}

async function signedUrl(path, bucket = STORAGE_BUCKET) {
  if (!path) return '';
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

async function openProjectForm(projectId = null, { persistDraft = true } = {}) {
  if (!state.groups.length) {
    setMessage(elements.dashboardMessage, 'Create a Project Group before creating a Project.', true);
    return false;
  }

  elements.projectForm.reset();
  resetProjectMediaState();
  setMessage(elements.projectFormMessage);
  state.currentProject = null;
  state.slugManuallyEdited = Boolean(projectId);
  setTranslations('project');
  ['overview-editor', 'challenge-editor', 'work-editor'].forEach((id) => {
    document.getElementById(id).innerHTML = '';
  });

  if (!projectId) {
    elements.projectFormTitle.textContent = 'New Project';
    applyCurrentTranslation('project');
    populateGroupSelect();
    populateGameSelector(elements.projectGames, 'game_ids');
    updateProjectCounters();
    showOnly('projectForm');
    elements.projectTitle.focus();
    if (persistDraft) await persistProjectDraft();
    return true;
  }

  showOnly('loading');
  const [projectResult, tagsResult, galleryResult, gamesResult, translationsResult] = await Promise.all([
    supabase.from('projects').select('*').eq('id', projectId).single(),
    supabase.from('project_tags').select('tags(name)').eq('project_id', projectId),
    supabase.from('project_gallery_images').select('*').eq('project_id', projectId).order('sort_order'),
    supabase.from('project_games').select('game_id').eq('project_id', projectId),
    supabase.from('project_translations').select('*').eq('project_id', projectId),
  ]);

  const error = projectResult.error || tagsResult.error || galleryResult.error || gamesResult.error || translationsResult.error;
  if (error) {
    showOnly('dashboard');
    setMessage(elements.dashboardMessage, formatError(error, 'Project could not be loaded.'), true);
    return false;
  }

  const project = projectResult.data;
  state.currentProject = project;
  state.existingGallery = galleryResult.data || [];
  elements.projectFormTitle.textContent = 'Edit Project';
  document.getElementById('project-id').value = project.id;
  elements.projectSlug.value = project.slug;
  populateGroupSelect(project.project_group_id);
  setTranslations('project', translationsResult.data, {
    title: project.title,
    short_summary: project.short_summary || '',
    overview_html: project.overview_html || '',
    challenge_html: project.challenge_html || '',
    what_we_did_html: project.what_we_did_html || '',
    status: project.status,
  });
  applyCurrentTranslation('project');
  elements.tags.value = (tagsResult.data || []).map((row) => row.tags?.name).filter(Boolean).join(', ');
  populateGameSelector(elements.projectGames, 'game_ids', (gamesResult.data || []).map((row) => row.game_id));

  try {
    const urls = await Promise.all([
      signedUrl(project.cover_image_path),
      ...state.existingGallery.map((image) => signedUrl(image.storage_path)),
    ]);
    state.coverSignedUrl = urls[0];
    state.existingGallery = state.existingGallery.map((image, index) => ({ ...image, signedUrl: urls[index + 1] }));
  } catch (error) {
    setMessage(elements.projectFormMessage, formatError(error, 'Some image previews could not be loaded.'), true);
  }

  renderCoverPreview();
  renderGalleryPreview();
  showOnly('projectForm');
  if (persistDraft) await persistProjectDraft();
  return true;
}

async function restoreProjectDraft() {
  let draft;
  try {
    draft = await readProjectDraft(state.authorizedUserId);
  } catch (error) {
    console.warn('The local Project draft could not be read.', error);
    return false;
  }
  if (!draft) return false;

  const opened = await openProjectForm(draft.projectId, { persistDraft: false });
  if (!opened) {
    await clearProjectDraft();
    return false;
  }

  elements.projectSlug.value = draft.slug || '';
  elements.projectGroup.value = draft.projectGroupId || '';
  if (draft.translations) {
    state.translations.project = draft.translations;
    ADMIN_LOCALES.forEach((locale) => {
      if (!state.translations.project[locale]) state.translations.project[locale] = blankTranslation('project');
    });
    state.formLocales.project = ADMIN_LOCALES.includes(draft.locale) ? draft.locale : 'en';
  } else {
    state.translations.project.en = {
      ...state.translations.project.en,
      title: draft.title || '',
      short_summary: draft.shortSummary || '',
      overview_html: draft.overviewHtml || '',
      challenge_html: draft.challengeHtml || '',
      what_we_did_html: draft.whatWeDidHtml || '',
    };
  }
  applyCurrentTranslation('project');
  elements.tags.value = draft.tags || '';
  populateGameSelector(elements.projectGames, 'game_ids', Array.isArray(draft.gameIds) ? draft.gameIds : []);
  state.pendingCover = draft.pendingCover || null;
  state.removeCover = Boolean(draft.removeCover);
  state.pendingGallery = Array.isArray(draft.pendingGallery) ? draft.pendingGallery : [];
  state.removedGallery = state.existingGallery.filter((image) =>
    (draft.removedGalleryIds || []).includes(image.id));
  state.slugManuallyEdited = Boolean(draft.slugManuallyEdited);
  updateProjectCounters();
  renderCoverPreview();
  renderGalleryPreview();
  setMessage(elements.projectFormMessage, 'Unsaved local changes restored.');
  window.localStorage.setItem(ACTIVE_DRAFT_KEY, 'project');
  return true;
}

async function restoreAdminDraft() {
  const activeDraft = window.localStorage.getItem(ACTIVE_DRAFT_KEY);
  if (activeDraft === 'news') return (await restoreNewsDraft()) || restoreProjectDraft();
  if (activeDraft === 'project') return (await restoreProjectDraft()) || restoreNewsDraft();
  return (await restoreProjectDraft()) || restoreNewsDraft();
}

function previewCard(src, label, removeHandler) {
  const card = document.createElement('article');
  card.className = 'preview-card';
  const image = document.createElement('img');
  image.src = src;
  image.alt = '';
  const remove = createButton('Remove', 'button-small', removeHandler);
  remove.setAttribute('aria-label', `Remove ${label}`);
  const caption = document.createElement('p');
  caption.className = 'preview-card__label';
  caption.textContent = label;
  card.append(image, remove, caption);
  return card;
}

function renderCoverPreview() {
  elements.coverPreview.replaceChildren();
  if (state.pendingCover) {
    elements.coverPreview.append(previewCard(objectUrl(state.pendingCover), state.pendingCover.name, () => {
      state.pendingCover = null;
      elements.coverInput.value = '';
      renderCoverPreview();
      scheduleProjectDraftSave();
    }));
    return;
  }
  if (state.currentProject?.cover_image_path && !state.removeCover && state.coverSignedUrl) {
    elements.coverPreview.append(previewCard(state.coverSignedUrl, 'Current cover image', () => {
      state.removeCover = true;
      renderCoverPreview();
      scheduleProjectDraftSave();
    }));
  }
}

function renderGalleryPreview() {
  elements.galleryPreview.replaceChildren();
  state.existingGallery
    .filter((image) => !state.removedGallery.some((removed) => removed.id === image.id))
    .forEach((image, index) => {
      elements.galleryPreview.append(previewCard(image.signedUrl, `Gallery image ${index + 1}`, () => {
        state.removedGallery.push(image);
        renderGalleryPreview();
        scheduleProjectDraftSave();
      }));
    });

  state.pendingGallery.forEach((file, index) => {
      elements.galleryPreview.append(previewCard(objectUrl(file), file.name, () => {
        state.pendingGallery.splice(index, 1);
        renderGalleryPreview();
        scheduleProjectDraftSave();
    }));
  });
}

function validateImage(file) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) throw new Error(`${file.name} is not a supported image type.`);
  if (file.size > MAX_IMAGE_SIZE) throw new Error(`${file.name} is larger than 10 MB.`);
}

function fileExtension(file) {
  const known = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
  return known[file.type];
}

async function uploadImage(projectId, area, file, bucket = STORAGE_BUCKET) {
  validateImage(file);
  const path = `${projectId}/${area}/${crypto.randomUUID()}.${fileExtension(file)}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

function normalizedTags(rawTags) {
  const bySlug = new Map();
  rawTags.split(',').forEach((raw) => {
    const name = raw.trim();
    const slug = slugify(name);
    if (name && slug && !bySlug.has(slug)) bySlug.set(slug, { name, slug });
  });
  return [...bySlug.values()];
}

async function ensureEnglishTagTranslations(tags) {
  if (!tags.length) return;
  const { error } = await supabase.from('tag_translations').upsert(
    tags.map((tag) => ({ tag_id: tag.id, locale: 'en', name: tag.name, status: 'published' })),
    { onConflict: 'tag_id,locale', ignoreDuplicates: true },
  );
  if (error) throw error;
}

async function saveProjectTags(projectId, tagValues) {
  const { error: deleteError } = await supabase.from('project_tags').delete().eq('project_id', projectId);
  if (deleteError) throw deleteError;
  if (!tagValues.length) return;

  const { data: tags, error: tagError } = await supabase
    .from('tags')
    .upsert(tagValues, { onConflict: 'slug' })
    .select('id,name');
  if (tagError) throw tagError;
  await ensureEnglishTagTranslations(tags);

  const { error: joinError } = await supabase
    .from('project_tags')
    .insert(tags.map((tag) => ({ project_id: projectId, tag_id: tag.id })));
  if (joinError) throw joinError;
}

async function saveLinkedGames(table, foreignKey, contentId, gameIds) {
  const { error: deleteError } = await supabase.from(table).delete().eq(foreignKey, contentId);
  if (deleteError) throw deleteError;
  if (!gameIds.length) return;
  const { error: insertError } = await supabase
    .from(table)
    .insert(gameIds.map((gameId) => ({ [foreignKey]: contentId, game_id: gameId })));
  if (insertError) throw insertError;
}

async function saveProject(event) {
  event.preventDefault();
  const requestedStatus = event.submitter?.dataset.projectStatus;
  if (!requestedStatus) return;
  setMessage(elements.projectFormMessage);

  const submitButtons = elements.projectForm.querySelectorAll('button[type="submit"]');
  submitButtons.forEach((button) => { button.disabled = true; });
  const formData = new FormData(elements.projectForm);
  const existingId = String(formData.get('id') || '');
  const projectId = existingId || crypto.randomUUID();
  const oldCoverPath = state.currentProject?.cover_image_path || '';
  captureCurrentTranslation('project');
  state.translations.project[state.formLocales.project].status = requestedStatus;
  const english = state.translations.project.en;

  const values = {
    id: projectId,
    title: String(english.title || '').trim(),
    slug: slugify(String(formData.get('slug') || '')),
    project_group_id: String(formData.get('project_group_id') || ''),
    short_summary: String(english.short_summary || '').trim(),
    cover_image_path: state.removeCover && !state.pendingCover ? null : oldCoverPath || null,
    overview_html: sanitizeRichText(english.overview_html || ''),
    challenge_html: sanitizeRichText(english.challenge_html || ''),
    what_we_did_html: sanitizeRichText(english.what_we_did_html || ''),
    status: anyPublishedTranslation('project') ? 'published' : 'draft',
  };
  elements.projectSlug.value = values.slug;

  try {
    if (!values.title || !values.slug || !values.project_group_id) {
      throw new Error('An English title, slug, and Project Group are required.');
    }

    const saveResult = existingId
      ? await supabase.from('projects').update(values).eq('id', projectId).select().single()
      : await supabase.from('projects').insert(values).select().single();
    if (saveResult.error) throw saveResult.error;
    state.currentProject = saveResult.data;
    document.getElementById('project-id').value = projectId;
    await saveTranslations('project', projectId);

    await saveProjectTags(projectId, normalizedTags(String(formData.get('tags') || '')));
    await saveLinkedGames('project_games', 'project_id', projectId, formData.getAll('game_ids').map(String));

    if (state.pendingCover) {
      const newCoverPath = await uploadImage(projectId, 'cover', state.pendingCover);
      const { error } = await supabase.from('projects').update({ cover_image_path: newCoverPath }).eq('id', projectId);
      if (error) {
        await supabase.storage.from(STORAGE_BUCKET).remove([newCoverPath]);
        throw error;
      }
      state.currentProject.cover_image_path = newCoverPath;
      state.pendingCover = null;
      if (oldCoverPath) await supabase.storage.from(STORAGE_BUCKET).remove([oldCoverPath]);
    } else if (state.removeCover && oldCoverPath) {
      const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([oldCoverPath]);
      if (error) throw error;
      state.currentProject.cover_image_path = null;
    }

    if (state.removedGallery.length) {
      const removedIds = state.removedGallery.map((image) => image.id);
      const removedPaths = state.removedGallery.map((image) => image.storage_path);
      const { error: rowsError } = await supabase.from('project_gallery_images').delete().in('id', removedIds);
      if (rowsError) throw rowsError;
      const { error: filesError } = await supabase.storage.from(STORAGE_BUCKET).remove(removedPaths);
      if (filesError) throw filesError;
      state.existingGallery = state.existingGallery.filter((image) => !removedIds.includes(image.id));
      state.removedGallery = [];
    }

    let nextOrder = state.existingGallery.length;
    while (state.pendingGallery.length) {
      const file = state.pendingGallery[0];
      const path = await uploadImage(projectId, 'gallery', file);
      const { error } = await supabase.from('project_gallery_images').insert({
        project_id: projectId,
        storage_path: path,
        sort_order: nextOrder,
      });
      if (error) {
        await supabase.storage.from(STORAGE_BUCKET).remove([path]);
        throw error;
      }
      state.pendingGallery.shift();
      nextOrder += 1;
    }

    await clearProjectDraft();
    resetProjectMediaState();
    showOnly('dashboard');
    await loadDashboard(requestedStatus === 'published' ? 'Project translation published.' : 'Project translation saved as Draft.');
  } catch (error) {
    setMessage(elements.projectFormMessage, formatError(error, 'Project could not be saved.'), true);
  } finally {
    submitButtons.forEach((button) => { button.disabled = false; });
  }
}

async function deleteProject(project) {
  if (!window.confirm(`Delete the Project “${project.title}”? This also removes its uploaded images.`)) return;
  setMessage(elements.dashboardMessage, 'Deleting Project…');

  const { data: gallery, error: galleryError } = await supabase
    .from('project_gallery_images')
    .select('storage_path')
    .eq('project_id', project.id);
  if (galleryError) {
    setMessage(elements.dashboardMessage, formatError(galleryError, 'Project images could not be checked.'), true);
    return;
  }

  const { error: deleteError } = await supabase.from('projects').delete().eq('id', project.id);
  if (deleteError) {
    setMessage(elements.dashboardMessage, formatError(deleteError, 'Project could not be deleted.'), true);
    return;
  }

  const paths = [project.cover_image_path, ...(gallery || []).map((image) => image.storage_path)].filter(Boolean);
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
    if (storageError) {
      await loadDashboard('Project deleted, but some stored images could not be removed.');
      setMessage(elements.dashboardMessage, 'Project deleted, but some stored images could not be removed.', true);
      return;
    }
  }
  await loadDashboard('Project deleted.');
}

function localDateValue() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function resetNewsMediaState() {
  state.newsObjectUrls.forEach(({ url }) => URL.revokeObjectURL(url));
  state.newsObjectUrls = [];
  state.newsCoverSignedUrl = '';
  state.pendingNewsCover = null;
  state.removeNewsCover = false;
  state.existingNewsGallery = [];
  state.removedNewsGallery = [];
  state.pendingNewsGallery = [];
  elements.newsCoverInput.value = '';
  elements.newsGalleryInput.value = '';
  elements.newsCoverPreview.replaceChildren();
  elements.newsGalleryPreview.replaceChildren();
}

function newsObjectUrl(file) {
  const existing = state.newsObjectUrls.find((entry) => entry.file === file);
  if (existing) return existing.url;
  const url = URL.createObjectURL(file);
  state.newsObjectUrls.push({ file, url });
  return url;
}

function populateNewsProjects(selectedIds = []) {
  const selected = new Set(selectedIds);
  elements.newsProjects.replaceChildren();
  if (!state.projects.length) {
    const message = document.createElement('p');
    message.className = 'field-help';
    message.textContent = 'No Projects are available.';
    elements.newsProjects.append(message);
    return;
  }

  state.projects.forEach((project) => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'project_ids';
    checkbox.value = project.id;
    checkbox.checked = selected.has(project.id);
    const text = document.createElement('span');
    text.textContent = project.title;
    label.append(checkbox, text);
    elements.newsProjects.append(label);
  });
}

function renderNewsCoverPreview() {
  elements.newsCoverPreview.replaceChildren();
  if (state.pendingNewsCover) {
    elements.newsCoverPreview.append(previewCard(newsObjectUrl(state.pendingNewsCover), state.pendingNewsCover.name, () => {
      state.pendingNewsCover = null;
      elements.newsCoverInput.value = '';
      renderNewsCoverPreview();
      scheduleNewsDraftSave();
    }));
    return;
  }
  if (state.currentNews?.cover_image_path && !state.removeNewsCover && state.newsCoverSignedUrl) {
    elements.newsCoverPreview.append(previewCard(state.newsCoverSignedUrl, 'Current cover image', () => {
      state.removeNewsCover = true;
      renderNewsCoverPreview();
      scheduleNewsDraftSave();
    }));
  }
}

function renderNewsGalleryPreview() {
  elements.newsGalleryPreview.replaceChildren();
  state.existingNewsGallery
    .filter((image) => !state.removedNewsGallery.some((removed) => removed.id === image.id))
    .forEach((image, index) => {
      elements.newsGalleryPreview.append(previewCard(image.signedUrl, `Gallery image ${index + 1}`, () => {
        state.removedNewsGallery.push(image);
        renderNewsGalleryPreview();
        scheduleNewsDraftSave();
      }));
    });

  state.pendingNewsGallery.forEach((file, index) => {
    elements.newsGalleryPreview.append(previewCard(newsObjectUrl(file), file.name, () => {
      state.pendingNewsGallery.splice(index, 1);
      renderNewsGalleryPreview();
      scheduleNewsDraftSave();
    }));
  });
}

function updateNewsCounters() {
  elements.newsSummaryCount.textContent = String(elements.newsSummary.value.length);
}

async function openNewsForm(newsId = null, { persistDraft = true } = {}) {
  elements.newsForm.reset();
  document.getElementById('news-id').value = '';
  resetNewsMediaState();
  setMessage(elements.newsFormMessage);
  state.currentNews = null;
  state.newsSlugManuallyEdited = Boolean(newsId);
  setTranslations('news');
  document.getElementById('news-body-editor').innerHTML = '';

  if (!newsId) {
    elements.newsFormTitle.textContent = 'New News Post';
    elements.newsDate.value = localDateValue();
    applyCurrentTranslation('news');
    populateNewsProjects();
    populateGameSelector(elements.newsGames, 'game_ids');
    updateNewsCounters();
    showOnly('newsForm');
    elements.newsTitle.focus();
    if (persistDraft) await persistNewsDraft();
    return true;
  }

  showOnly('loading');
  const [newsResult, tagsResult, projectsResult, gamesResult, galleryResult, translationsResult] = await Promise.all([
    supabase.from('news_posts').select('*').eq('id', newsId).single(),
    supabase.from('news_tags').select('tags(name)').eq('news_id', newsId),
    supabase.from('news_projects').select('project_id').eq('news_id', newsId),
    supabase.from('news_games').select('game_id').eq('news_id', newsId),
    supabase.from('news_gallery_images').select('*').eq('news_id', newsId).order('sort_order'),
    supabase.from('news_post_translations').select('*').eq('news_id', newsId),
  ]);
  const error = newsResult.error || tagsResult.error || projectsResult.error || gamesResult.error || galleryResult.error || translationsResult.error;
  if (error) {
    showOnly('dashboard');
    setMessage(elements.dashboardMessage, formatError(error, 'News post could not be loaded.'), true);
    return false;
  }

  const post = newsResult.data;
  state.currentNews = post;
  state.existingNewsGallery = galleryResult.data || [];
  elements.newsFormTitle.textContent = 'Edit News Post';
  document.getElementById('news-id').value = post.id;
  elements.newsSlug.value = post.slug;
  elements.newsDate.value = post.news_date;
  setTranslations('news', translationsResult.data, {
    title: post.title,
    short_summary: post.short_summary || '',
    body_html: post.body_html || '',
    status: post.status,
  });
  applyCurrentTranslation('news');
  elements.newsTags.value = (tagsResult.data || []).map((row) => row.tags?.name).filter(Boolean).join(', ');
  populateNewsProjects((projectsResult.data || []).map((row) => row.project_id));
  populateGameSelector(elements.newsGames, 'game_ids', (gamesResult.data || []).map((row) => row.game_id));

  try {
    const urls = await Promise.all([
      signedUrl(post.cover_image_path, NEWS_STORAGE_BUCKET),
      ...state.existingNewsGallery.map((image) => signedUrl(image.storage_path, NEWS_STORAGE_BUCKET)),
    ]);
    state.newsCoverSignedUrl = urls[0];
    state.existingNewsGallery = state.existingNewsGallery.map((image, index) => ({ ...image, signedUrl: urls[index + 1] }));
  } catch (error) {
    setMessage(elements.newsFormMessage, formatError(error, 'Some image previews could not be loaded.'), true);
  }
  renderNewsCoverPreview();
  renderNewsGalleryPreview();
  showOnly('newsForm');
  if (persistDraft) await persistNewsDraft();
  return true;
}

async function restoreNewsDraft() {
  let draft;
  try {
    draft = await readNewsDraft(state.authorizedUserId);
  } catch (error) {
    console.warn('The local News draft could not be read.', error);
    return false;
  }
  if (!draft) return false;

  const opened = await openNewsForm(draft.newsId, { persistDraft: false });
  if (!opened) {
    await clearNewsDraft();
    return false;
  }
  elements.newsSlug.value = draft.slug || '';
  elements.newsDate.value = draft.newsDate || localDateValue();
  if (draft.translations) {
    state.translations.news = draft.translations;
    ADMIN_LOCALES.forEach((locale) => {
      if (!state.translations.news[locale]) state.translations.news[locale] = blankTranslation('news');
    });
    state.formLocales.news = ADMIN_LOCALES.includes(draft.locale) ? draft.locale : 'en';
  } else {
    state.translations.news.en = {
      ...state.translations.news.en,
      title: draft.title || '',
      short_summary: draft.shortSummary || '',
      body_html: draft.bodyHtml || '',
    };
  }
  applyCurrentTranslation('news');
  elements.newsTags.value = draft.tags || '';
  populateNewsProjects(Array.isArray(draft.projectIds) ? draft.projectIds : []);
  populateGameSelector(elements.newsGames, 'game_ids', Array.isArray(draft.gameIds) ? draft.gameIds : []);
  state.pendingNewsCover = draft.pendingCover || null;
  state.removeNewsCover = Boolean(draft.removeCover);
  state.pendingNewsGallery = Array.isArray(draft.pendingGallery) ? draft.pendingGallery : [];
  state.removedNewsGallery = state.existingNewsGallery.filter((image) =>
    (draft.removedGalleryIds || []).includes(image.id));
  state.newsSlugManuallyEdited = Boolean(draft.slugManuallyEdited);
  updateNewsCounters();
  renderNewsCoverPreview();
  renderNewsGalleryPreview();
  setMessage(elements.newsFormMessage, 'Unsaved local changes restored.');
  window.localStorage.setItem(ACTIVE_DRAFT_KEY, 'news');
  return true;
}

async function saveNewsTags(newsId, tagValues) {
  const { error: deleteError } = await supabase.from('news_tags').delete().eq('news_id', newsId);
  if (deleteError) throw deleteError;
  if (!tagValues.length) return;

  const { data: tags, error: tagError } = await supabase
    .from('tags')
    .upsert(tagValues, { onConflict: 'slug' })
    .select('id,name');
  if (tagError) throw tagError;
  await ensureEnglishTagTranslations(tags);
  const { error: joinError } = await supabase
    .from('news_tags')
    .insert(tags.map((tag) => ({ news_id: newsId, tag_id: tag.id })));
  if (joinError) throw joinError;
}

async function saveNewsProjects(newsId, projectIds) {
  const { error: deleteError } = await supabase.from('news_projects').delete().eq('news_id', newsId);
  if (deleteError) throw deleteError;
  if (!projectIds.length) return;
  const { error: insertError } = await supabase
    .from('news_projects')
    .insert(projectIds.map((projectId) => ({ news_id: newsId, project_id: projectId })));
  if (insertError) throw insertError;
}

async function saveNews(event) {
  event.preventDefault();
  const requestedStatus = event.submitter?.dataset.newsStatus;
  if (!requestedStatus) return;
  setMessage(elements.newsFormMessage);

  const submitButtons = elements.newsForm.querySelectorAll('button[type="submit"]');
  submitButtons.forEach((button) => { button.disabled = true; });
  const formData = new FormData(elements.newsForm);
  const existingId = String(formData.get('id') || '');
  const newsId = existingId || crypto.randomUUID();
  const oldCoverPath = state.currentNews?.cover_image_path || '';
  captureCurrentTranslation('news');
  state.translations.news[state.formLocales.news].status = requestedStatus;
  const english = state.translations.news.en;
  const values = {
    id: newsId,
    title: String(english.title || '').trim(),
    slug: slugify(String(formData.get('slug') || '')),
    news_date: String(formData.get('news_date') || ''),
    cover_image_path: state.removeNewsCover && !state.pendingNewsCover ? null : oldCoverPath || null,
    short_summary: String(english.short_summary || '').trim(),
    body_html: sanitizeRichText(english.body_html || ''),
    status: anyPublishedTranslation('news') ? 'published' : 'draft',
  };
  elements.newsSlug.value = values.slug;

  try {
    if (!values.title || !values.slug || !values.news_date) {
      throw new Error('An English title, slug, and date are required.');
    }
    const saveResult = existingId
      ? await supabase.from('news_posts').update(values).eq('id', newsId).select().single()
      : await supabase.from('news_posts').insert(values).select().single();
    if (saveResult.error) throw saveResult.error;
    state.currentNews = saveResult.data;
    document.getElementById('news-id').value = newsId;
    await saveTranslations('news', newsId);

    await saveNewsTags(newsId, normalizedTags(String(formData.get('tags') || '')));
    await saveNewsProjects(newsId, formData.getAll('project_ids').map(String));
    await saveLinkedGames('news_games', 'news_id', newsId, formData.getAll('game_ids').map(String));

    if (state.pendingNewsCover) {
      const newCoverPath = await uploadImage(newsId, 'cover', state.pendingNewsCover, NEWS_STORAGE_BUCKET);
      const { error } = await supabase.from('news_posts').update({ cover_image_path: newCoverPath }).eq('id', newsId);
      if (error) {
        await supabase.storage.from(NEWS_STORAGE_BUCKET).remove([newCoverPath]);
        throw error;
      }
      state.currentNews.cover_image_path = newCoverPath;
      state.pendingNewsCover = null;
      if (oldCoverPath) await supabase.storage.from(NEWS_STORAGE_BUCKET).remove([oldCoverPath]);
    } else if (state.removeNewsCover && oldCoverPath) {
      const { error } = await supabase.storage.from(NEWS_STORAGE_BUCKET).remove([oldCoverPath]);
      if (error) throw error;
      state.currentNews.cover_image_path = null;
    }

    if (state.removedNewsGallery.length) {
      const removedIds = state.removedNewsGallery.map((image) => image.id);
      const removedPaths = state.removedNewsGallery.map((image) => image.storage_path);
      const { error: rowsError } = await supabase.from('news_gallery_images').delete().in('id', removedIds);
      if (rowsError) throw rowsError;
      const { error: filesError } = await supabase.storage.from(NEWS_STORAGE_BUCKET).remove(removedPaths);
      if (filesError) throw filesError;
      state.existingNewsGallery = state.existingNewsGallery.filter((image) => !removedIds.includes(image.id));
      state.removedNewsGallery = [];
    }

    let nextOrder = state.existingNewsGallery.length
      ? Math.max(...state.existingNewsGallery.map((image) => image.sort_order)) + 1
      : 0;
    while (state.pendingNewsGallery.length) {
      const file = state.pendingNewsGallery[0];
      const path = await uploadImage(newsId, 'gallery', file, NEWS_STORAGE_BUCKET);
      const { error } = await supabase.from('news_gallery_images').insert({
        news_id: newsId,
        storage_path: path,
        sort_order: nextOrder,
      });
      if (error) {
        await supabase.storage.from(NEWS_STORAGE_BUCKET).remove([path]);
        throw error;
      }
      state.pendingNewsGallery.shift();
      nextOrder += 1;
    }

    await clearNewsDraft();
    resetNewsMediaState();
    showOnly('dashboard');
    await loadDashboard(requestedStatus === 'published' ? 'News translation published.' : 'News translation saved as Draft.');
  } catch (error) {
    await persistNewsDraft();
    setMessage(elements.newsFormMessage, formatError(error, 'News post could not be saved.'), true);
  } finally {
    submitButtons.forEach((button) => { button.disabled = false; });
  }
}

async function deleteNews(post) {
  if (!window.confirm(`Delete the News post “${post.title}”? This also removes its uploaded images.`)) return;
  setMessage(elements.dashboardMessage, 'Deleting News post…');

  const { data: gallery, error: galleryError } = await supabase
    .from('news_gallery_images')
    .select('storage_path')
    .eq('news_id', post.id);
  if (galleryError) {
    setMessage(elements.dashboardMessage, formatError(galleryError, 'News images could not be checked.'), true);
    return;
  }

  const { error: deleteError } = await supabase.from('news_posts').delete().eq('id', post.id);
  if (deleteError) {
    setMessage(elements.dashboardMessage, formatError(deleteError, 'News post could not be deleted.'), true);
    return;
  }
  const paths = [post.cover_image_path, ...(gallery || []).map((image) => image.storage_path)].filter(Boolean);
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(NEWS_STORAGE_BUCKET).remove(paths);
    if (storageError) {
      await loadDashboard('News post deleted, but some stored images could not be removed.');
      setMessage(elements.dashboardMessage, 'News post deleted, but some stored images could not be removed.', true);
      return;
    }
  }
  await loadDashboard('News post deleted.');
}

function sanitizeRichText(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const allowedTags = new Set(['P', 'BR', 'STRONG', 'EM', 'B', 'I', 'A', 'UL', 'OL', 'LI']);

  [...template.content.querySelectorAll('*')].forEach((element) => {
    if (element.tagName === 'DIV') {
      const paragraph = document.createElement('p');
      paragraph.append(...element.childNodes);
      element.replaceWith(paragraph);
      element = paragraph;
    }

    if (!allowedTags.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      return;
    }

    const originalHref = element.tagName === 'A' ? element.getAttribute('href') : null;
    [...element.attributes].forEach((attribute) => element.removeAttribute(attribute.name));
    if (element.tagName === 'A') {
      if (!originalHref) return;
      try {
        const url = new URL(originalHref, window.location.origin);
        if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) throw new Error('Invalid link');
        element.setAttribute('href', originalHref);
        element.setAttribute('rel', 'noopener noreferrer');
      } catch {
        element.replaceWith(...element.childNodes);
      }
    }
  });
  return template.innerHTML.trim();
}

function setupRichEditors(root = document) {
  const template = document.getElementById('rich-toolbar-template');
  root.querySelectorAll('.rich-editor').forEach((wrapper) => {
    if (wrapper.dataset.richEditorReady === 'true') return;
    const editor = document.getElementById(wrapper.dataset.editor);
    const toolbar = wrapper.querySelector('.rich-toolbar');
    toolbar.append(template.content.cloneNode(true));
    toolbar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-command]');
      if (!button) return;
      event.preventDefault();
      editor.focus();
      const command = button.dataset.command;
      if (command === 'createLink') {
        const url = window.prompt('Enter a link URL (https://… or mailto:…):');
        if (url) document.execCommand(command, false, url);
      } else {
        document.execCommand(command, false);
      }
    });
    wrapper.dataset.richEditorReady = 'true';
  });
}

function updateProjectCounters() {
  elements.projectSummaryCount.textContent = String(elements.projectSummary.value.length);
}

async function logout() {
  elements.logoutButtons.forEach((button) => { button.disabled = true; });
  const { error } = await supabase.auth.signOut();
  elements.logoutButtons.forEach((button) => { button.disabled = false; });
  if (error) {
    setMessage(elements.dashboardMessage, formatError(error, 'Logout failed.'), true);
  }
}

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage(elements.loginMessage);
  elements.loginButton.disabled = true;
  elements.loginButton.textContent = 'Logging in…';
  const formData = new FormData(elements.loginForm);
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get('email') || '').trim(),
      password: String(formData.get('password') || ''),
    });
    if (error) throw error;
  } catch (error) {
    setMessage(elements.loginMessage, formatError(error, 'Login failed.'), true);
  } finally {
    elements.loginButton.disabled = false;
    elements.loginButton.textContent = 'Log in';
  }
});

elements.logoutButtons.forEach((button) => button.addEventListener('click', logout));
elements.adminTabs.forEach((button) => {
  button.addEventListener('click', () => setAdminTab(button.dataset.adminTab));
});
elements.websitePageSelect.addEventListener('change', () => {
  state.currentWebsitePageId = elements.websitePageSelect.value;
  state.currentWebsiteSectionId = state.websiteSections.find((section) => section.page_id === state.currentWebsitePageId)?.id || '';
  renderWebsiteNavigation();
  renderWebsiteEditor();
});
elements.websiteLanguageTabs.addEventListener('click', (event) => {
  const button = event.target.closest('[data-website-locale]');
  if (!button || button.dataset.websiteLocale === state.currentWebsiteLocale) return;
  state.currentWebsiteLocale = button.dataset.websiteLocale;
  renderWebsiteEditor();
});
elements.websiteForm.addEventListener('input', persistWebsiteLocalDraft);
elements.websiteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  saveWebsiteContent();
});
elements.websitePublish.addEventListener('click', () => saveWebsiteContent({ publish: true }));
elements.websiteUnpublish.addEventListener('click', unpublishWebsiteContent);
elements.websitePreview.addEventListener('click', previewWebsiteContent);
elements.websiteHistory.addEventListener('click', openWebsiteHistory);
elements.websiteHistoryClose.addEventListener('click', () => elements.websiteHistoryDialog.close());
elements.websiteDiscardLocal.addEventListener('click', () => {
  if (!window.confirm('Discard the unsaved changes for this language and section?')) return;
  window.localStorage.removeItem(websiteLocalDraftKey());
  renderWebsiteEditor();
  setMessage(elements.websiteMessage, 'Unsaved changes discarded.');
});
elements.teamAddForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submitButton = elements.teamAddForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setMessage(elements.teamMessage, 'Adding team member…');
  const formData = new FormData(elements.teamAddForm);
  const { error } = await supabase.rpc('grant_admin_user', {
    target_email: String(formData.get('email') || '').trim(),
    target_role: String(formData.get('role') || 'editor'),
  });
  if (error) {
    setMessage(elements.teamMessage, formatError(error, 'Team member could not be added.'), true);
  } else {
    elements.teamAddForm.reset();
    await loadTeamUsers('Team member added.');
  }
  submitButton.disabled = false;
});
document.getElementById('new-group-button').addEventListener('click', () => openGroupForm());
document.getElementById('new-project-button').addEventListener('click', () => openProjectForm());
document.getElementById('new-news-button').addEventListener('click', () => openNewsForm());
document.getElementById('new-game-button').addEventListener('click', () => openGameForm());
document.querySelectorAll('[data-cancel-form]').forEach((button) => {
  button.addEventListener('click', async () => {
    if (button.hasAttribute('data-discard-project')) await clearProjectDraft();
    if (button.hasAttribute('data-discard-news')) await clearNewsDraft();
    resetProjectMediaState();
    resetNewsMediaState();
    resetGameMediaState();
    showOnly('dashboard');
  });
});
elements.groupForm.addEventListener('submit', saveGroup);
elements.gameForm.addEventListener('submit', saveGame);
elements.projectForm.addEventListener('submit', saveProject);
elements.newsForm.addEventListener('submit', saveNews);
elements.tagForm.addEventListener('submit', saveTag);
document.querySelectorAll('[data-language-tabs]').forEach((tabs) => {
  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-form-locale]');
    if (button) switchFormLocale(tabs.dataset.languageTabs, button.dataset.formLocale);
  });
});
[
  [elements.gameSearch, renderGames],
  [elements.groupSearch, renderGroups],
  [elements.projectSearch, renderProjects],
  [elements.newsSearch, renderNews],
  [elements.tagSearch, renderTags],
].forEach(([input, render]) => input.addEventListener('input', render));
elements.projectForm.addEventListener('input', scheduleProjectDraftSave);
elements.newsForm.addEventListener('input', scheduleNewsDraftSave);
elements.groupDescription.addEventListener('input', () => {
  elements.groupDescriptionCount.textContent = String(elements.groupDescription.value.length);
});
elements.projectSummary.addEventListener('input', updateProjectCounters);
elements.projectTitle.addEventListener('input', () => {
  if (state.formLocales.project === 'en' && !state.slugManuallyEdited) elements.projectSlug.value = slugify(elements.projectTitle.value);
});
elements.projectSlug.addEventListener('input', () => {
  state.slugManuallyEdited = true;
  elements.projectSlug.value = elements.projectSlug.value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-{2,}/g, '-');
});
elements.projectSlug.addEventListener('blur', () => {
  elements.projectSlug.value = slugify(elements.projectSlug.value);
});
elements.newsSummary.addEventListener('input', updateNewsCounters);
elements.newsTitle.addEventListener('input', () => {
  if (state.formLocales.news === 'en' && !state.newsSlugManuallyEdited) elements.newsSlug.value = slugify(elements.newsTitle.value);
});
elements.newsSlug.addEventListener('input', () => {
  state.newsSlugManuallyEdited = true;
  elements.newsSlug.value = elements.newsSlug.value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-{2,}/g, '-');
});
elements.newsSlug.addEventListener('blur', () => {
  elements.newsSlug.value = slugify(elements.newsSlug.value);
});
elements.gameTitle.addEventListener('input', () => {
  if (state.formLocales.game === 'en' && !state.gameSlugManuallyEdited) elements.gameSlug.value = slugify(elements.gameTitle.value);
});
elements.gameSlug.addEventListener('input', () => {
  state.gameSlugManuallyEdited = true;
  elements.gameSlug.value = elements.gameSlug.value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-{2,}/g, '-');
});
elements.gameSlug.addEventListener('blur', () => {
  elements.gameSlug.value = slugify(elements.gameSlug.value);
});
elements.coverInput.addEventListener('change', () => {
  try {
    const file = elements.coverInput.files[0];
    if (!file) return;
    validateImage(file);
    state.pendingCover = file;
    state.removeCover = false;
    renderCoverPreview();
    setMessage(elements.projectFormMessage);
    scheduleProjectDraftSave();
  } catch (error) {
    elements.coverInput.value = '';
    setMessage(elements.projectFormMessage, error.message, true);
  }
});
elements.galleryInput.addEventListener('change', () => {
  try {
    const files = [...elements.galleryInput.files];
    files.forEach(validateImage);
    state.pendingGallery.push(...files);
    elements.galleryInput.value = '';
    renderGalleryPreview();
    setMessage(elements.projectFormMessage);
    scheduleProjectDraftSave();
  } catch (error) {
    elements.galleryInput.value = '';
    setMessage(elements.projectFormMessage, error.message, true);
  }
});
elements.newsCoverInput.addEventListener('change', () => {
  try {
    const file = elements.newsCoverInput.files[0];
    if (!file) return;
    validateImage(file);
    state.pendingNewsCover = file;
    state.removeNewsCover = false;
    renderNewsCoverPreview();
    setMessage(elements.newsFormMessage);
    scheduleNewsDraftSave();
  } catch (error) {
    elements.newsCoverInput.value = '';
    setMessage(elements.newsFormMessage, error.message, true);
  }
});
elements.newsGalleryInput.addEventListener('change', () => {
  try {
    const files = [...elements.newsGalleryInput.files];
    files.forEach(validateImage);
    state.pendingNewsGallery.push(...files);
    elements.newsGalleryInput.value = '';
    renderNewsGalleryPreview();
    setMessage(elements.newsFormMessage);
    scheduleNewsDraftSave();
  } catch (error) {
    elements.newsGalleryInput.value = '';
    setMessage(elements.newsFormMessage, error.message, true);
  }
});
elements.gameCoverInput.addEventListener('change', () => {
  try {
    const file = elements.gameCoverInput.files[0];
    if (!file) return;
    validateImage(file);
    state.pendingGameCover = file;
    state.removeGameCover = false;
    renderGameCoverPreview();
    setMessage(elements.gameFormMessage);
  } catch (error) {
    elements.gameCoverInput.value = '';
    setMessage(elements.gameFormMessage, error.message, true);
  }
});

setupRichEditors();
initializeAdmin();
