/**
 * Attitude Run Club · Admin panel logic
 * Edits publish live via Worker → Cloudinary catalog.json
 * localStorage keeps a backup / offline copy
 */
(function () {
 'use strict';

 // ── Config (override after deploy) ──────────────────────────────────────
 const API_BASE = 'https://attitude-run-club-publish.workersdevao.workers.dev';
 const PUBLISH_URL = API_BASE + '/publish';
 const INBOX_URL = API_BASE + '/inbox';
 const DEFAULT_ADMIN_PASSWORD = 'attitude2026'; // change after handoff
 const EVENT_GALLERY_MAX = 100;
 const LS = {
 auth: 'arc_admin_auth',
 products: 'arc_products_override',
 supplements: 'arc_supplements_override',
 corredores: 'arc_corredores_override',
 attituders: 'arc_attituders_override',
 zones: 'arc_zones_override',
 texts: 'arc_texts_override',
 images: 'arc_images_override',
 eventGallery: 'arc_event_gallery_override',
 eventGalleryBic: 'arc_event_gallery_bic_override',
 media: 'arc_media_library',
 };

 // ── State ───────────────────────────────────────────────────────────────
 let products = [];
 let supplements = [];
 let corredores = [];
 let attituders = [];
 let zones = [];
 let texts = { pt: {}, en: {} };
 let images = {};
 let eventGallery = [];
 let eventGalleryBic = [];
 let media = [];
 let inboxItems = [];
 let inboxFilter = 'all';
 let editingId = null;
 let editingSuppId = null;
 let editingPersonId = null;
 let editingPersonGroup = 'corredores'; // 'corredores' | 'attituders'
 let pickerTarget = null; // { type: 'product'|'slot'|'supplement'|'person'|'eventGallery', id/key }

 function adminPassword() {
 return localStorage.getItem('arc_admin_pw') || DEFAULT_ADMIN_PASSWORD;
 }

 // ── DOM ─────────────────────────────────────────────────────────────────
 const $ = (s, r = document) => r.querySelector(s);
 const $$ = (s, r = document) => [...r.querySelectorAll(s)];

 const loginScreen = $('#loginScreen');
 const adminApp = $('#adminApp');
 const loginForm = $('#loginForm');
 const loginError = $('#loginError');
 const passwordInput = $('#adminPassword');

 // ── Auth ────────────────────────────────────────────────────────────────
 function isAuthed() {
 return sessionStorage.getItem(LS.auth) === '1' || localStorage.getItem(LS.auth) === '1';
 }
 function setAuth(remember) {
 sessionStorage.setItem(LS.auth, '1');
 if (remember) localStorage.setItem(LS.auth, '1');
 }
 function clearAuth() {
 sessionStorage.removeItem(LS.auth);
 localStorage.removeItem(LS.auth);
 }
 async function showApp() {
 if (loginScreen) {
 loginScreen.hidden = true;
 loginScreen.setAttribute('hidden', '');
 }
 if (adminApp) {
 adminApp.hidden = false;
 adminApp.removeAttribute('hidden');
 }
 document.body.classList.remove('no-sticky-pad');
 toast('A sincronizar catálogo…');
 await loadAll();
 renderAll();
 if (typeof updatePublishStrip === 'function') updatePublishStrip();
 const undoBtn = document.getElementById('btnUndoDraft');
 if (undoBtn) undoBtn.hidden = true;
 }
 function showLogin() {
 if (loginScreen) {
 loginScreen.hidden = false;
 loginScreen.removeAttribute('hidden');
 }
 if (adminApp) {
 adminApp.hidden = true;
 adminApp.setAttribute('hidden', '');
 }
 document.body.classList.add('no-sticky-pad');
 if (passwordInput) passwordInput.value = '';
 }

 // Password show / hide
 const passwordToggle = $('#passwordToggle');
 if (passwordToggle && passwordInput) {
 passwordToggle.addEventListener('click', () => {
 const showing = passwordInput.type === 'text';
 passwordInput.type = showing ? 'password' : 'text';
 const eye = passwordToggle.querySelector('.icon-eye');
 const eyeOff = passwordToggle.querySelector('.icon-eye-off');
 if (eye) eye.hidden = !showing;
 if (eyeOff) eyeOff.hidden = showing;
 passwordToggle.setAttribute('aria-label', showing ? 'Mostrar password' : 'Ocultar password');
 passwordToggle.title = showing ? 'Mostrar password' : 'Ocultar password';
 passwordInput.focus();
 });
 }

 if (loginForm) {
 loginForm.addEventListener('submit', (e) => {
 e.preventDefault();
 const pw = (passwordInput?.value || '').trim();
 const stored = localStorage.getItem('arc_admin_pw') || DEFAULT_ADMIN_PASSWORD;
 if (pw === stored) {
 setAuth($('#rememberMe')?.checked);
 loginError.textContent = '';
 showApp();
 } else {
 loginError.textContent = 'Password incorreta.';
 }
 });
 }
 $('#logoutBtn')?.addEventListener('click', () => {
 clearAuth();
 showLogin();
 });

 // ── Toast ───────────────────────────────────────────────────────────────
 function toast(msg, type = '') {
 const el = $('#toast');
 if (!el) return;
 el.textContent = msg;
 el.className = 'toast show' + (type ? ' ' + type : '');
 clearTimeout(el._t);
 el._t = setTimeout(() => el.classList.remove('show'), 2800);
 }

 // ── Load / Save drafts ──────────────────────────────────────────────────
 function loadJSON(key, fallback) {
 try {
 const raw = localStorage.getItem(key);
 if (!raw) return fallback;
 return JSON.parse(raw);
 } catch {
 return fallback;
 }
 }
 function saveJSON(key, val) {
 localStorage.setItem(key, JSON.stringify(val));
 }

 async function fetchRemoteCatalog() {
 const url = window.CATALOG_JSON_URL || '';
 if (!url) return null;
 try {
 const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), {
 cache: 'no-store',
 });
 if (!res.ok) return null;
 return await res.json();
 } catch (_) {
 return null;
 }
 }

 function mergeProductLists(baseList, enrichFrom) {
 const byId = Object.fromEntries((enrichFrom || []).map((p) => [p.id, p]));
 return (baseList || []).map((p) => {
 const d = byId[p.id];
 if (!d) {
 return {
 ...p,
 colors: Array.isArray(p.colors) ? p.colors : [],
 sizes: Array.isArray(p.sizes) ? p.sizes : p.sizes,
 };
 }
 const next = { ...p };
 if (!Array.isArray(next.colors) || next.colors.length === 0) {
 next.colors = Array.isArray(d.colors) ? [...d.colors] : [];
 }
 if (!Array.isArray(next.sizes) || next.sizes.length === 0) {
 if (Array.isArray(d.sizes) && d.sizes.length) next.sizes = [...d.sizes];
 }
 // Prefer existing draft image; else take remote/default image
 if (!next.image && d.image) next.image = d.image;
 if (next.category == null && d.category) next.category = d.category;
 if (next.soldOut == null && d.soldOut != null) next.soldOut = d.soldOut;
 return next;
 });
 }

 /** Seed local media library from product/site image URLs so picker works on new devices. */
 function seedMediaFromCatalog() {
 const urls = new Set((media || []).map((m) => m && m.url).filter(Boolean));
 const add = (url) => {
 if (!url || typeof url !== 'string') return;
 const u = url.trim();
 if (!u || !/^https?:\/\//i.test(u) || urls.has(u)) return;
 urls.add(u);
 media.push({ url: u, at: new Date().toISOString(), seeded: true });
 };
 (products || []).forEach((p) => add(p && p.image));
 (supplements || []).forEach((s) => add(s && s.image));
 (corredores || []).forEach((p) => add(p && p.image));
 (attituders || []).forEach((p) => add(p && p.image));
 Object.values(images || {}).forEach(add);
 if (media.length) saveJSON(LS.media, media);
 }

 async function loadAll() {
 const defP = window.DEFAULT_PRODUCTS || [];
 const defZ = window.DEFAULT_ZONES || [];
 const defT = window.DEFAULT_TEXTS || { pt: {}, en: {} };
 const defI = window.DEFAULT_SITE_IMAGES || {};

 const remote = await fetchRemoteCatalog();
 if (remote && Array.isArray(remote.products)) {
 try {
 localStorage.setItem('arc_catalog_published', JSON.stringify(remote));
 if (remote.updatedAt) localStorage.setItem('arc_last_publish', remote.updatedAt);
 } catch (_) {}
 }

 const draftP = loadJSON(LS.products, null);
 const draftLooksLegacy =
 Array.isArray(draftP) &&
 draftP.length > 0 &&
 !draftP.some((p) => p && p.id === 'short-boost');

 // Base priority: valid local draft → remote published → code defaults
 let baseProducts;
 if (draftP && !draftLooksLegacy) {
 baseProducts = draftP;
 } else if (remote && Array.isArray(remote.products) && remote.products.length) {
 baseProducts = structuredClone(remote.products);
 } else {
 baseProducts = structuredClone(defP);
 }

 products = baseProducts;
 const defS = window.DEFAULT_SUPPLEMENTS || [];
 const draftS = loadJSON(LS.supplements, null);
 if (Array.isArray(draftS) && draftS.length > 0) {
 supplements = structuredClone(draftS);
 } else if (remote && Array.isArray(remote.supplements) && remote.supplements.length > 0) {
 supplements = structuredClone(remote.supplements);
 } else {
 supplements = structuredClone(defS);
 }
 if (!supplements.length && defS.length) {
 supplements = structuredClone(defS);
 }

 function loadPeopleList(lsKey, remoteKey, defaults) {
 const draft = loadJSON(lsKey, null);
 const remoteList =
 remote && Array.isArray(remote[remoteKey]) ? remote[remoteKey] : null;
 // Non-empty local draft wins (staff mid-edit)
 if (Array.isArray(draft) && draft.length > 0) return structuredClone(draft);
 // Published catalog on Cloudinary
 if (remoteList && remoteList.length > 0) return structuredClone(remoteList);
 // Code defaults (placeholders)
 if (Array.isArray(defaults) && defaults.length > 0) return structuredClone(defaults);
 return [];
 }
 corredores = loadPeopleList(LS.corredores, 'corredores', window.DEFAULT_CORREDORES || []);
 attituders = loadPeopleList(LS.attituders, 'attituders', window.DEFAULT_ATTITUDERS || []);
 // Safety: never leave admin empty if defaults exist
 if (!corredores.length && (window.DEFAULT_CORREDORES || []).length) {
 corredores = structuredClone(window.DEFAULT_CORREDORES);
 }
 if (!attituders.length && (window.DEFAULT_ATTITUDERS || []).length) {
 attituders = structuredClone(window.DEFAULT_ATTITUDERS);
 }

 // Normalize legacy / mistyped people IDs → cor-N / att-N
 (function normalizePeopleIds() {
 const map = {
 'corredor-1': 'cor-7',
 'corredor-2': 'cor-8',
 'corredor_1': 'cor-7',
 'corredor_2': 'cor-8',
 'attiturer-1': 'att-5',
 'attituder-1': 'att-5',
 'attiturer_1': 'att-5',
 };
 let changed = false;
 function fix(list) {
 (list || []).forEach((p) => {
 if (!p || !p.id) return;
 const next = map[String(p.id)];
 if (next && next !== p.id) {
 p.id = next;
 changed = true;
 }
 });
 }
 fix(corredores);
 fix(attituders);
 if (changed) {
 saveJSON(LS.corredores, corredores);
 saveJSON(LS.attituders, attituders);
 }
 })();

 zones =
 loadJSON(LS.zones, null) ||
 (remote && Array.isArray(remote.zones) ? structuredClone(remote.zones) : null) ||
 structuredClone(defZ);
 texts =
 loadJSON(LS.texts, null) ||
 (remote && remote.texts ? structuredClone(remote.texts) : null) ||
 structuredClone(defT);
 images =
 loadJSON(LS.images, null) ||
 (remote && remote.images ? structuredClone(remote.images) : null) ||
 structuredClone(defI);
 eventGallery =
 loadJSON(LS.eventGallery, null) ||
 (remote && Array.isArray(remote.eventGallery) ? structuredClone(remote.eventGallery) : null) ||
 structuredClone(window.DEFAULT_EVENT_GALLERY || []);
 if (!Array.isArray(eventGallery)) eventGallery = [];
 eventGallery = eventGallery
 .map((u) => (typeof u === 'string' ? u : u && u.url ? u.url : ''))
 .filter(Boolean)
 .slice(0, EVENT_GALLERY_MAX);
 eventGalleryBic =
 loadJSON(LS.eventGalleryBic, null) ||
 (remote && Array.isArray(remote.eventGalleryBic) ? structuredClone(remote.eventGalleryBic) : null) ||
 [];
 if (!Array.isArray(eventGalleryBic)) eventGalleryBic = [];
 eventGalleryBic = eventGalleryBic
 .map((u) => (typeof u === 'string' ? u : u && u.url ? u.url : ''))
 .filter(Boolean)
 .slice(0, EVENT_GALLERY_MAX);
 media = loadJSON(LS.media, []) || [];

 // Seed missing brand keys / image slots from defaults (never overwrite staff values)
 texts = texts || { pt: {}, en: {} };
 if (!texts.pt) texts.pt = {};
 if (!texts.en) texts.en = {};
 ['pt', 'en'].forEach((lang) => {
 const src = (defT && defT[lang]) || {};
 Object.keys(src).forEach((k) => {
 if (texts[lang][k] == null) texts[lang][k] = src[k];
 });
 });
 images = images || {};
 Object.keys(defI || {}).forEach((k) => {
 if (images[k] == null || images[k] === '') images[k] = defI[k];
 });

 // Enrich from remote (images!) then defaults
 if (remote && Array.isArray(remote.products)) {
 products = mergeProductLists(products, remote.products);
 }
 if (Array.isArray(defP) && defP.length) {
 products = mergeProductLists(products, defP);
 }

 // If draft has empty images but remote has them, already filled above.
 // Seed media picker from known URLs so new phones can re-assign without re-upload.
 if (!media.length) seedMediaFromCatalog();

 normalizeOrders();
 }

 let undoSnapshot = null;

 function saveDraft(opts) {
 const silent = opts && opts.silent;
 try {
 undoSnapshot = {
 products: loadJSON(LS.products, null),
 supplements: loadJSON(LS.supplements, null),
 corredores: loadJSON(LS.corredores, null),
 attituders: loadJSON(LS.attituders, null),
 zones: loadJSON(LS.zones, null),
 texts: loadJSON(LS.texts, null),
 images: loadJSON(LS.images, null),
 eventGallery: loadJSON(LS.eventGallery, null),
 eventGalleryBic: loadJSON(LS.eventGalleryBic, null),
 at: Date.now(),
 };
 } catch (_) {
 undoSnapshot = null;
 }
 saveJSON(LS.products, products);
 saveJSON(LS.supplements, supplements);
 saveJSON(LS.corredores, corredores);
 saveJSON(LS.attituders, attituders);
 saveJSON(LS.zones, zones);
 saveJSON(LS.texts, texts);
 saveJSON(LS.images, images);
 saveJSON(LS.eventGallery, eventGallery);
 saveJSON(LS.eventGalleryBic, eventGalleryBic);
 saveJSON(LS.media, media);
 if (!silent) toast('Cópia local guardada', 'ok');
 updatePublishStrip();
 updateStats();
 const undoBtn = document.getElementById('btnUndoDraft');
 if (undoBtn) undoBtn.hidden = !undoSnapshot;
 }

 function undoDraft() {
 if (!undoSnapshot) {
 toast('Nada para desfazer', 'error');
 return;
 }
 if (undoSnapshot.products) products = undoSnapshot.products;
 if (undoSnapshot.supplements) supplements = undoSnapshot.supplements;
 if (undoSnapshot.corredores) corredores = undoSnapshot.corredores;
 if (undoSnapshot.attituders) attituders = undoSnapshot.attituders;
 if (undoSnapshot.zones) zones = undoSnapshot.zones;
 if (undoSnapshot.texts) texts = undoSnapshot.texts;
 if (undoSnapshot.images) images = undoSnapshot.images;
 if (undoSnapshot.eventGallery) eventGallery = undoSnapshot.eventGallery;
 if (undoSnapshot.eventGalleryBic) eventGalleryBic = undoSnapshot.eventGalleryBic;
 saveJSON(LS.products, products);
 saveJSON(LS.supplements, supplements);
 saveJSON(LS.corredores, corredores);
 saveJSON(LS.attituders, attituders);
 saveJSON(LS.zones, zones);
 saveJSON(LS.texts, texts);
 saveJSON(LS.images, images);
 undoSnapshot = null;
 const undoBtn = document.getElementById('btnUndoDraft');
 if (undoBtn) undoBtn.hidden = true;
 renderAll();
 toast('Versão anterior restaurada', 'ok');
 updatePublishStrip();
 }

 function catalogFingerprint(list) {
 return JSON.stringify(
 (list || []).map((p) => ({
 id: p.id,
 name_pt: p.name_pt,
 name_en: p.name_en,
 name: p.name,
 price: p.price,
 image: p.image,
 sizes: p.sizes,
 colors: p.colors,
 active: p.active !== false,
 order: p.order,
 category: p.category || '',
 soldOut: !!p.soldOut,
 }))
 );
 }
 function peopleFingerprint(list) {
 return JSON.stringify(
 (list || []).map((p) => ({
 id: p.id,
 name: p.name || '',
 image: p.image || '',
 active: p.active !== false,
 order: p.order || 0,
 }))
 );
 }

 function textsFingerprint(t) {
 const src = t || { pt: {}, en: {} };
 const keys = new Set([
 ...Object.keys(src.pt || {}),
 ...Object.keys(src.en || {}),
 ]);
 const sorted = [...keys].sort();
 return JSON.stringify(
 sorted.map((k) => [k, (src.pt && src.pt[k]) || '', (src.en && src.en[k]) || ''])
 );
 }

 function imagesFingerprint(img) {
 const o = img || {};
 return JSON.stringify(
 Object.keys(o)
 .sort()
 .map((k) => [k, o[k] || ''])
 );
 }

 function galleryFingerprint(list) {
 return JSON.stringify(
 (list || [])
 .map((u) => (typeof u === 'string' ? u : (u && u.url) || ''))
 .filter(Boolean)
 );
 }

 function zonesFingerprint(list) {
 return JSON.stringify(
 (list || []).map((z) => [z.id || '', z.name || '', z.price || 0])
 );
 }

 function updatePublishStrip() {
 const text = document.getElementById('publishStripText');
 const dot = document.getElementById('publishDot');
 if (!text) return;
 const last = localStorage.getItem('arc_last_publish');
 let published = null;
 try {
 published = JSON.parse(localStorage.getItem('arc_catalog_published') || 'null');
 } catch (_) {}
 const liveProducts = published && Array.isArray(published.products) ? published.products : [];
 const liveTexts = published && published.texts ? published.texts : { pt: {}, en: {} };
 const liveImages = published && published.images ? published.images : {};
 const liveGallery = published && Array.isArray(published.eventGallery) ? published.eventGallery : [];
 const liveGalleryBic = published && Array.isArray(published.eventGalleryBic) ? published.eventGalleryBic : [];
 const liveZones = published && Array.isArray(published.zones) ? published.zones : [];
 const liveCor = published && Array.isArray(published.corredores) ? published.corredores : [];
 const liveAtt = published && Array.isArray(published.attituders) ? published.attituders : [];
 const liveSupp = published && Array.isArray(published.supplements) ? published.supplements : [];
 const dirtyProducts = catalogFingerprint(products) !== catalogFingerprint(liveProducts);
 const dirtyTexts = textsFingerprint(texts) !== textsFingerprint(liveTexts);
 const dirtyImages = imagesFingerprint(images) !== imagesFingerprint(liveImages);
 const dirtyGallery =
 galleryFingerprint(eventGallery) !== galleryFingerprint(liveGallery) ||
 galleryFingerprint(eventGalleryBic) !== galleryFingerprint(liveGalleryBic);
 const dirtyZones = zonesFingerprint(zones) !== zonesFingerprint(liveZones);
 const dirtyPeople =
 peopleFingerprint(corredores) !== peopleFingerprint(liveCor) ||
 peopleFingerprint(attituders) !== peopleFingerprint(liveAtt);
 const dirtySupp = peopleFingerprint(supplements) !== peopleFingerprint(liveSupp);
 const dirty =
 dirtyProducts ||
 dirtyTexts ||
 dirtyImages ||
 dirtyGallery ||
 dirtyZones ||
 dirtyPeople ||
 dirtySupp;
 const parts = [];
 if (dirtyProducts) parts.push('produtos');
 if (dirtyPeople) parts.push('pessoas');
 if (dirtySupp) parts.push('suplementos');
 if (dirtyTexts) parts.push('textos');
 if (dirtyImages) parts.push('imagens');
 if (dirtyGallery) parts.push('galeria');
 if (dirtyZones) parts.push('zonas');
 const lastLabel = last
 ? new Date(last).toLocaleString('pt-AO', { dateStyle: 'short', timeStyle: 'short' })
 : 'nunca';
 if (dot) {
 dot.classList.toggle('is-dirty', dirty);
 dot.classList.toggle('is-clean', !dirty);
 }
 text.textContent = dirty
 ? 'Alterações por publicar (' +
 parts.join(', ') +
 ') · clica “Publicar alterações” · Última: ' +
 lastLabel
 : 'Loja sincronizada · Última publicação: ' + lastLabel;

 // Always show sticky publish (hidden only while a modal is open)
 const sticky = document.getElementById('stickyActions');
 const modalOpen = !!document.querySelector('.modal-backdrop.open');
 if (sticky) {
 sticky.style.display = modalOpen ? 'none' : 'flex';
 sticky.classList.toggle('is-dirty', dirty);
 sticky.classList.toggle('is-clean', !dirty);
 }
 document.body.classList.toggle('has-sticky-publish', !modalOpen);
 }


 // ── Nav + sidebar ────────────────────────────────────────────────────────
 function closeSidebar() {
 const sb = document.getElementById('adminSidebar');
 if (sb) sb.classList.remove('is-open');
 document.body.classList.remove('sidebar-open');
 }
 function openSidebar() {
 const sb = document.getElementById('adminSidebar');
 if (sb) sb.classList.add('is-open');
 document.body.classList.add('sidebar-open');
 }
 document.getElementById('sidebarToggle')?.addEventListener('click', () => {
 const sb = document.getElementById('adminSidebar');
 if (sb && sb.classList.contains('is-open')) closeSidebar();
 else openSidebar();
 });
 document.body.addEventListener('click', (e) => {
 if (!document.body.classList.contains('sidebar-open')) return;
 if (e.target.closest('.admin-sidebar') || e.target.closest('#sidebarToggle')) return;
 closeSidebar();
 });
 $$('.admin-nav button').forEach((btn) => {
 btn.addEventListener('click', () => {
 $$('.admin-nav button').forEach((b) => b.classList.remove('active'));
 btn.classList.add('active');
 const panel = btn.dataset.panel;
 $$('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + panel));
 closeSidebar();
 });
 });

 // ── Products ────────────────────────────────────────────────────────────
 let productFilter = { q: '', status: 'all', cat: 'all' };
 let selectedIds = new Set();
 let compactMode = localStorage.getItem('arc_admin_compact') === '1';

 const CAT_LABELS = {
 shorts: 'Shorts',
 conjuntos: 'Conjuntos',
 tops: 'Tops',
 bottoms: 'Calças & Leggings',
 outerwear: 'Casacos',
 acessorios: 'Acessórios',
 kids: 'Kids & Teens',
 outros: 'Outros',
 };

 function uid() {
 return 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
 }

 function slugify(s) {
 return String(s || '')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '')
 .replace(/[^a-z0-9]+/g, '-')
 .replace(/^-|-$/g, '')
 .slice(0, 48);
 }

 function inferCategory(p) {
 if (p && p.category) return String(p.category).toLowerCase();
 const blob = [p && p.id, p && p.name_pt, p && p.name_en]
 .filter(Boolean)
 .join(' ')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '');
 if (/\b(kids|teens|infantil|crianc)/.test(blob)) return 'kids';
 if (/\b(short|shorts)\b/.test(blob)) return 'shorts';
 if (/\b(conjunto|set)\b/.test(blob) || /\bkit\b/.test(blob)) return 'conjuntos';
 if (/\b(legging|calca|macacao|fato|pants)\b/.test(blob)) return 'bottoms';
 if (/\b(jacket|casaco|pulover|hoodie|wind)\b/.test(blob)) return 'outerwear';
 if (/\b(t-?shirt|tshirt|blusa|top|cropped|regata|singlet|long sleeve|polo)\b/.test(blob)) return 'tops';
 if (/\b(cap|pala|visor|mala|meia|sock|shaker|garrafa|toalha|bottle|towel|acessor)\b/.test(blob))
 return 'acessorios';
 return 'outros';
 }

 function hasImage(p) {
 return !!(p && p.image && String(p.image).trim());
 }

 /** Force unique sequential order 1…n (stable by current order, then name). */
 function normalizeOrders() {
 const sorted = [...products].sort((a, b) => {
 const ao = a.order || 0;
 const bo = b.order || 0;
 if (ao !== bo) return ao - bo;
 const an = (a.name_pt || a.name_en || a.id || '').toLowerCase();
 const bn = (b.name_pt || b.name_en || b.id || '').toLowerCase();
 return an.localeCompare(bn, 'pt');
 });
 sorted.forEach((p, i) => {
 p.order = i + 1;
 });
 products = sorted;
 }


 function normalizeQ(s) {
 return String(s || '')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '');
 }

 function filteredProducts() {
 const q = normalizeQ(productFilter.q).trim();
 return [...products]
 .map((p) => ({ ...p, _cat: p.category || inferCategory(p) }))
 .filter((p) => {
 if (q) {
 const blob = normalizeQ([p.id, p.name_pt, p.name_en, p.desc_pt].filter(Boolean).join(' '));
 if (!blob.includes(q)) return false;
 }
 if (productFilter.status === 'active' && p.active === false) return false;
 if (productFilter.status === 'inactive' && p.active !== false) return false;
 if (productFilter.status === 'noimage' && hasImage(p)) return false;
 if (productFilter.status === 'soldout' && !p.soldOut) return false;
 if (productFilter.cat !== 'all' && p._cat !== productFilter.cat) return false;
 return true;
 })
 .sort((a, b) => (a.order || 0) - (b.order || 0));
 }

 function fillCategoryFilter() {
 const sel = document.getElementById('productFilterCat');
 if (!sel) return;
 const cur = productFilter.cat;
 const counts = {};
 products.forEach((p) => {
 const c = p.category || inferCategory(p);
 counts[c] = (counts[c] || 0) + 1;
 });
 const keys = Object.keys(CAT_LABELS).filter((k) => counts[k]);
 sel.innerHTML =
 '<option value="all">Todas as categorias</option>' +
 keys
 .map((k) => '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + CAT_LABELS[k] + ' (' + counts[k] + ')</option>')
 .join('');
 }

 function updateBulkBar() {
 const bar = document.getElementById('bulkBar');
 const count = document.getElementById('bulkCount');
 const n = selectedIds.size;
 if (bar) {
 if (n === 0) {
 bar.hidden = true;
 bar.setAttribute('hidden', '');
 } else {
 bar.hidden = false;
 bar.removeAttribute('hidden');
 }
 }
 if (count) count.textContent = n + (n === 1 ? ' selecionado' : ' selecionados');
 const all = document.getElementById('selectAllProducts');
 if (all) {
 const vis = filteredProducts();
 all.checked = vis.length > 0 && vis.every((p) => selectedIds.has(p.id));
 all.indeterminate = n > 0 && !all.checked;
 }
 }

 function renderProducts() {
 const list = document.getElementById('productList');
 const tbody = document.getElementById('productTableBody');
 if (!list && !tbody) return;

 fillCategoryFilter();
 const sorted = filteredProducts();
 const countEl = document.getElementById('productFilterCount');
 if (countEl) {
 countEl.textContent =
 sorted.length === products.length
 ? sorted.length + ' produtos'
 : sorted.length + ' de ' + products.length;
 }

 document.body.classList.toggle('admin-compact', compactMode);

 if (list) {
 list.innerHTML =
 sorted
 .map((p) => {
 const noImg = !hasImage(p);
 const cat = p._cat || inferCategory(p);
 return (
 '<div class="product-card-admin ' +
 (p.active === false ? 'inactive ' : '') +
 (noImg ? 'no-image ' : '') +
 (p.soldOut ? 'sold-out ' : '') +
 '" data-id="' +
 esc(p.id) +
 '">' +
 '<label class="card-check"><input type="checkbox" data-select="' +
 esc(p.id) +
 '" ' +
 (selectedIds.has(p.id) ? 'checked' : '') +
 '></label>' +
 '<img src="' +
 esc(resolveImg(p.image)) +
 '" alt="" loading="lazy" onerror="this.src=\'images/logo.jpg\'">' +
 '<div class="meta"><h3>' +
 esc(p.name_pt || p.name_en || p.id) +
 (noImg ? ' <span class="tag tag-warn">Sem foto</span>' : '') +
 (p.soldOut ? ' <span class="tag tag-sold">Esgotado</span>' : '') +
 (p.active === false ? ' <span class="tag">Off</span>' : '') +
 '</h3><p>' +
 '#' +
 (p.order || ' · ') +
 ' · ' +
 formatKz(p.price) +
 ' · ' +
 esc(CAT_LABELS[cat] || cat) +
 ' · ' +
 ((p.sizes || []).join(', ') || ' · ') +
 ' · ' +
 ((p.colors || []).join(', ') || ' · ') +
 '</p></div><div class="actions">' +

 '<button type="button" class="btn btn-ghost btn-sm" data-move="' +
 esc(p.id) +
 '" data-dir="-1" title="Subir">↑</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-move="' +
 esc(p.id) +
 '" data-dir="1" title="Descer">↓</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-edit="' +
 esc(p.id) +
 '">Editar</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-dup="' +
 esc(p.id) +
 '">Dup.</button>' +
 '<button type="button" class="btn btn-danger btn-sm" data-del="' +
 esc(p.id) +
 '">Apagar</button></div></div>'
 );
 })
 .join('') || '<p style="color:var(--muted)">Nenhum produto neste filtro.</p>';

 list.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openProductModal(b.dataset.edit)));
 list.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => deleteProduct(b.dataset.del)));
 list.querySelectorAll('[data-dup]').forEach((b) => b.addEventListener('click', () => duplicateProduct(b.dataset.dup)));
 list.querySelectorAll('[data-move]').forEach((b) =>
 b.addEventListener('click', () => moveProduct(b.dataset.move, parseInt(b.dataset.dir, 10)))
 );
 list.querySelectorAll('[data-select]').forEach((b) =>
 b.addEventListener('change', () => {
 if (b.checked) selectedIds.add(b.dataset.select);
 else selectedIds.delete(b.dataset.select);
 updateBulkBar();
 })
 );
 }

 if (tbody) {
 tbody.innerHTML = sorted
 .map((p) => {
 const noImg = !hasImage(p);
 const cat = p._cat || inferCategory(p);
 return (
 '<tr class="' +
 (p.active === false ? 'inactive ' : '') +
 (noImg ? 'no-image' : '') +
 '" data-id="' +
 esc(p.id) +
 '"><td class="col-check"><input type="checkbox" data-select="' +
 esc(p.id) +
 '" ' +
 (selectedIds.has(p.id) ? 'checked' : '') +
 '></td><td class="col-thumb"><img src="' +
 esc(resolveImg(p.image)) +
 '" alt="" onerror="this.src=\'images/logo.jpg\'">' +
 (noImg ? '<span class="tag tag-warn">Sem foto</span>' : '') +
 '</td><td>' +
 esc(p.name_pt || '') +
 '<br><span style="color:var(--muted);font-size:0.8em">' +
 esc(p.name_en || p.id || '') +
 '</span>' +
 (p.soldOut ? ' <span class="tag tag-sold">Esgotado</span>' : '') +
 '</td><td>' +
 esc(CAT_LABELS[cat] || cat) +
 '</td><td>' +
 formatKz(p.price) +
 '</td><td>' +
 ((p.sizes || []).join(', ') || ' · ') +
 '</td><td>' +
 ((p.colors || []).join(', ') || ' · ') +
 '</td><td>' +
 (p.active === false ? 'Off' : 'On') +
 '</td><td class="col-order"><button type="button" class="btn btn-ghost btn-sm" data-move="' +
 esc(p.id) +
 '" data-dir="-1">↑</button> <span>' +
 (p.order ?? ' · ') +
 '</span> <button type="button" class="btn btn-ghost btn-sm" data-move="' +
 esc(p.id) +
 '" data-dir="1">↓</button></td><td class="row-actions">' +
 '<button type="button" class="btn btn-ghost btn-sm" data-edit="' +
 esc(p.id) +
 '">Editar</button> ' +
 '<button type="button" class="btn btn-ghost btn-sm" data-dup="' +
 esc(p.id) +
 '">Dup.</button> ' +
 '<button type="button" class="btn btn-danger btn-sm" data-del="' +
 esc(p.id) +
 '">Apagar</button></td></tr>'
 );
 })
 .join('');
 tbody.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openProductModal(b.dataset.edit)));
 tbody.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => deleteProduct(b.dataset.del)));
 tbody.querySelectorAll('[data-dup]').forEach((b) => b.addEventListener('click', () => duplicateProduct(b.dataset.dup)));
 tbody.querySelectorAll('[data-move]').forEach((b) =>
 b.addEventListener('click', () => moveProduct(b.dataset.move, parseInt(b.dataset.dir, 10)))
 );
 tbody.querySelectorAll('[data-select]').forEach((b) =>
 b.addEventListener('change', () => {
 if (b.checked) selectedIds.add(b.dataset.select);
 else selectedIds.delete(b.dataset.select);
 updateBulkBar();
 })
 );
 }
 updateBulkBar();
 }

 function moveProduct(id, dir) {
 normalizeOrders();
 const sorted = [...products].sort((a, b) => (a.order || 0) - (b.order || 0));
 const idx = sorted.findIndex((p) => p.id === id);
 if (idx < 0) return;
 const j = idx + dir;
 if (j < 0 || j >= sorted.length) return;
 const tmp = sorted[idx];
 sorted[idx] = sorted[j];
 sorted[j] = tmp;
 sorted.forEach((p, i) => {
 p.order = i + 1;
 });
 products = sorted;
 renderProducts();
 updatePublishStrip();
 }

 function openProductModal(id) {
 editingId = id || null;
 const p = id ? products.find((x) => x.id === id) : null;
 document.getElementById('modalTitle').textContent = p ? 'Editar produto' : 'Novo produto';
 const fid = document.getElementById('f_id');
 fid.value = (p && p.id) || '';
 fid.disabled = !!p;
 const hint = document.getElementById('f_id_hint');
 if (hint)
 hint.textContent = p
 ? 'ID bloqueado. Usa «Duplicar» para criar uma cópia com novo ID.'
 : 'Só editável em produtos novos. Usa letras, números e hífen.';
 const dupBtn = document.getElementById('btnDupProduct');
 if (dupBtn) dupBtn.hidden = !p;
 document.getElementById('f_name_pt').value = (p && p.name_pt) || '';
 document.getElementById('f_name_en').value = (p && p.name_en) || '';
 document.getElementById('f_desc_pt').value = (p && p.desc_pt) || '';
 document.getElementById('f_desc_en').value = (p && p.desc_en) || '';
 document.getElementById('f_price').value = p && p.price != null ? p.price : '';
 document.getElementById('f_sizes').value = ((p && p.sizes) || []).join(', ');
 document.getElementById('f_colors').value = ((p && p.colors) || []).join(', ');
 document.getElementById('f_order').value = (p && p.order) || products.length + 1;
 document.getElementById('f_active').checked = p ? p.active !== false : true;
 const sold = document.getElementById('f_soldout');
 if (sold) sold.checked = !!(p && p.soldOut);
 const cat = document.getElementById('f_category');
 if (cat) cat.value = (p && p.category) || '';
 const img = (p && p.image) || '';
 document.getElementById('f_image').value = img;
 document.getElementById('f_image_preview').src = resolveImg(img) || 'images/logo.jpg';
 openModal('productModal');
 }

 function saveProductFromForm() {
 let id = (document.getElementById('f_id').value || '').trim();
 const namePt = (document.getElementById('f_name_pt').value || '').trim();
 if (!editingId) {
 if (!id) id = slugify(namePt) || uid();
 id = slugify(id) || uid();
 if (products.some((p) => p.id === id)) {
 toast('Já existe um produto com este ID', 'error');
 return;
 }
 } else {
 id = editingId;
 }
 if (!namePt && !(document.getElementById('f_name_en').value || '').trim()) {
 toast('Indica pelo menos o nome PT ou EN', 'error');
 return;
 }
 const price = parseInt(String(document.getElementById('f_price').value).replace(/\D/g, ''), 10) || 0;
 const sizes = (document.getElementById('f_sizes').value || '')
 .split(',')
 .map((s) => s.trim())
 .filter(Boolean);
 const colors = (document.getElementById('f_colors').value || '')
 .split(',')
 .map((s) => s.trim())
 .filter(Boolean);
 const catEl = document.getElementById('f_category');
 const catVal = (catEl && catEl.value) || '';
 const soldEl = document.getElementById('f_soldout');
 const data = {
 id: id,
 name_pt: namePt,
 name_en: (document.getElementById('f_name_en').value || '').trim(),
 desc_pt: (document.getElementById('f_desc_pt').value || '').trim(),
 desc_en: (document.getElementById('f_desc_en').value || '').trim(),
 price: price,
 image: (document.getElementById('f_image').value || '').trim(),
 sizes: sizes.length ? sizes : ['Único'],
 colors: colors,
 active: document.getElementById('f_active').checked,
 soldOut: !!(soldEl && soldEl.checked),
 category: catVal || undefined,
 order: parseInt(document.getElementById('f_order').value, 10) || 0,
 };
 const idx = products.findIndex((x) => x.id === id);
 if (idx >= 0) products[idx] = Object.assign({}, products[idx], data);
 else products.push(data);

 // Place product at requested order and renumber 1…n (true swap / insert)
 const desired = Math.max(1, parseInt(data.order, 10) || products.length);
 normalizeOrders();
 const sorted = [...products].sort((a, b) => (a.order || 0) - (b.order || 0));
 const from = sorted.findIndex((x) => x.id === id);
 if (from >= 0) {
 const [item] = sorted.splice(from, 1);
 const to = Math.min(Math.max(desired - 1, 0), sorted.length);
 sorted.splice(to, 0, item);
 sorted.forEach((p, i) => {
 p.order = i + 1;
 });
 products = sorted;
 }

 closeModal('productModal');
 renderProducts();
 updateStats();
 updatePublishStrip();
 saveAndPublish('Produto publicado').then(function (ok) {
 if (!ok) toast('Guardado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }

 function deleteProduct(id) {
 if (!confirm('Apagar este produto da loja?')) return;
 products = products.filter((x) => x.id !== id);
 selectedIds.delete(id);
 renderProducts();
 updateStats();
 updatePublishStrip();
 saveAndPublish('Produto apagado').then(function (ok) {
 if (!ok) toast('Apagado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }

 function duplicateProduct(id) {
 const p = products.find((x) => x.id === id);
 if (!p) return;
 let base = slugify(p.id + '-copia') || uid();
 let n = 2;
 let newId = base;
 while (products.some((x) => x.id === newId)) {
 newId = base + '-' + n++;
 }
 const maxOrder = products.reduce((m, x) => Math.max(m, x.order || 0), 0);
 const copy = Object.assign({}, JSON.parse(JSON.stringify(p)), {
 id: newId,
 name_pt: (p.name_pt || '') + ' (cópia)',
 name_en: (p.name_en || '') + (p.name_en ? ' (copy)' : ''),
 order: maxOrder + 1,
 active: false,
 });
 products.push(copy);
 renderProducts();
 updatePublishStrip();
 openProductModal(newId);
 toast('Cópia criada · edita e ativa quando estiver pronta', 'ok');
 }

 function applyBulk(action) {
 if (!selectedIds.size && action !== 'clear') return;
 if (action === 'clear') {
 selectedIds.clear();
 renderProducts();
 return;
 }
 products.forEach((p) => {
 if (!selectedIds.has(p.id)) return;
 if (action === 'activate') p.active = true;
 if (action === 'deactivate') p.active = false;
 if (action === 'soldout') p.soldOut = true;
 if (action === 'unsoldout') p.soldOut = false;
 });
 const catSel = document.getElementById('bulkCategory');
 if (action === 'category' && catSel && catSel.value) {
 products.forEach((p) => {
 if (selectedIds.has(p.id)) p.category = catSel.value;
 });
 }
 renderProducts();
 updatePublishStrip();
 saveAndPublish('Atualizado em lote e publicado');
 }

 function exportCsv() {
 const rows = [['id', 'name_pt', 'name_en', 'price', 'sizes', 'colors', 'category', 'active', 'soldOut', 'order', 'image']];
 [...products]
 .sort((a, b) => (a.order || 0) - (b.order || 0))
 .forEach((p) => {
 rows.push([
 p.id,
 p.name_pt || '',
 p.name_en || '',
 p.price || 0,
 (p.sizes || []).join('|'),
 (p.colors || []).join('|'),
 p.category || inferCategory(p),
 p.active === false ? '0' : '1',
 p.soldOut ? '1' : '0',
 p.order || 0,
 p.image || '',
 ]);
 });
 const csv = rows
 .map((r) =>
 r
 .map((c) => {
 const s = String(c);
 return /["\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
 })
 .join(',')
 )
 .join('\n');
 const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
 const a = document.createElement('a');
 a.href = URL.createObjectURL(blob);
 a.download = 'attitude-products.csv';
 a.click();
 URL.revokeObjectURL(a.href);
 toast('CSV exportado', 'ok');
 }

 document.getElementById('btnAddProduct')?.addEventListener('click', () => openProductModal(null));
 document.getElementById('btnSaveProduct')?.addEventListener('click', saveProductFromForm);
 document.getElementById('btnDupProduct')?.addEventListener('click', () => {
 if (editingId) {
 closeModal('productModal');
 duplicateProduct(editingId);
 }
 });
 document.getElementById('btnCopyId')?.addEventListener('click', async () => {
 const v = (document.getElementById('f_id') && document.getElementById('f_id').value) || '';
 if (!v) return;
 try {
 await navigator.clipboard.writeText(v);
 toast('ID copiado', 'ok');
 } catch (_) {
 toast(v, 'ok');
 }
 });
 document.getElementById('btnExportCsv')?.addEventListener('click', exportCsv);
 document.getElementById('btnDensity')?.addEventListener('click', () => {
 compactMode = !compactMode;
 localStorage.setItem('arc_admin_compact', compactMode ? '1' : '0');
 renderProducts();
 });
 document.getElementById('btnUndoDraft')?.addEventListener('click', undoDraft);

 let searchTimer;
 document.getElementById('productSearch')?.addEventListener('input', (e) => {
 clearTimeout(searchTimer);
 searchTimer = setTimeout(() => {
 productFilter.q = e.target.value || '';
 renderProducts();
 }, 150);
 });
 document.getElementById('productFilterStatus')?.addEventListener('change', (e) => {
 productFilter.status = e.target.value || 'all';
 renderProducts();
 });
 document.getElementById('productFilterCat')?.addEventListener('change', (e) => {
 productFilter.cat = e.target.value || 'all';
 renderProducts();
 });
 document.getElementById('selectAllProducts')?.addEventListener('change', (e) => {
 const vis = filteredProducts();
 if (e.target.checked) vis.forEach((p) => selectedIds.add(p.id));
 else vis.forEach((p) => selectedIds.delete(p.id));
 renderProducts();
 });
 document.querySelectorAll('#bulkBar [data-bulk]').forEach((btn) => {
 btn.addEventListener('click', () => applyBulk(btn.dataset.bulk));
 });
 document.getElementById('bulkCategory')?.addEventListener('change', (e) => {
 if (e.target.value) applyBulk('category');
 e.target.value = '';
 });


 // ── Zones ───────────────────────────────────────────────────────────────
 // ── Supplements ─────────────────────────────────────────────────────────
 function suppCatLabel(cat) {
 const map = window.SUPP_CATEGORY_LABELS || {};
 const row = map[cat];
 return (row && (row.pt || row.en)) || cat || ' · ';
 }

 function normalizeSuppOrders() {
 supplements
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0))
 .forEach((s, i) => {
 s.order = i + 1;
 });
 }

 function renderSupplements() {
 const list = document.getElementById('suppList');
 if (!list) return;
 const sorted = supplements
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.id).localeCompare(String(b.id)));
 list.innerHTML =
 sorted
 .map((s) => {
 const hasImg = !!(s.image && String(s.image).trim());
 const thumb = hasImg
 ? '<img src="' +
 esc(resolveImg(s.image)) +
 '" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
 : '<div class="supp-admin-blank" title="Pote em branco"></div>';
 return (
 '<div class="product-card-admin ' +
 (s.active === false ? 'inactive ' : '') +
 (!hasImg ? 'no-image ' : '') +
 '" data-supp-id="' +
 esc(s.id) +
 '">' +
 thumb +
 '<div class="meta"><h3>' +
 esc(s.name_pt || s.name_en || s.id) +
 (s.active === false ? ' <span class="tag">Off</span>' : '') +
 (!hasImg ? ' <span class="tag tag-warn">Sem foto</span>' : '') +
 '</h3><p>#' +
 (s.order || ' · ') +
 ' · ' +
 esc(suppCatLabel(s.category)) +
 ' · sem preço</p></div><div class="actions">' +
 '<button type="button" class="btn btn-ghost btn-sm" data-supp-move="' +
 esc(s.id) +
 '" data-dir="-1" title="Subir">↑</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-supp-move="' +
 esc(s.id) +
 '" data-dir="1" title="Descer">↓</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-supp-edit="' +
 esc(s.id) +
 '">Editar</button>' +
 '<button type="button" class="btn btn-danger btn-sm" data-supp-del="' +
 esc(s.id) +
 '">Apagar</button></div></div>'
 );
 })
 .join('') ||
 '<p style="color:var(--muted)">Nenhum suplemento. Clica em “+ Suplemento” para criar placeholders.</p>';

 list.querySelectorAll('[data-supp-edit]').forEach((b) =>
 b.addEventListener('click', () => openSuppModal(b.dataset.suppEdit))
 );
 list.querySelectorAll('[data-supp-del]').forEach((b) =>
 b.addEventListener('click', () => deleteSupplement(b.dataset.suppDel))
 );
 list.querySelectorAll('[data-supp-move]').forEach((b) =>
 b.addEventListener('click', () => moveSupplement(b.dataset.suppMove, parseInt(b.dataset.dir, 10)))
 );
 }

 function openSuppModal(id) {
 editingSuppId = id || null;
 const s = id ? supplements.find((x) => x.id === id) : null;
 const isNew = !s;
 $('#suppModalTitle').textContent = isNew ? 'Novo suplemento' : 'Editar suplemento';
 const idInput = $('#s_id');
 idInput.value = s ? s.id : '';
 idInput.readOnly = !isNew;
 idInput.style.opacity = isNew ? '1' : '0.6';
 $('#s_name_pt').value = s ? s.name_pt || '' : '';
 $('#s_name_en').value = s ? s.name_en || '' : '';
 $('#s_desc_pt').value = s ? s.desc_pt || '' : '';
 $('#s_desc_en').value = s ? s.desc_en || '' : '';
 $('#s_category').value = (s && s.category) || 'protein';
 $('#s_order').value = s ? s.order || supplements.length + 1 : supplements.length + 1;
 const img = (s && s.image) || '';
 $('#s_image').value = img;
 const prev = $('#s_image_preview');
 if (prev) {
 if (img) {
 prev.src = resolveImg(img);
 prev.style.display = 'block';
 } else {
 prev.removeAttribute('src');
 prev.style.display = 'none';
 }
 }
 $('#s_active').checked = !s || s.active !== false;
 const delBtn = $('#btnDeleteSupp');
 if (delBtn) delBtn.hidden = isNew;
 openModal('suppModal');
 }

 function saveSupplementFromModal() {
 let id = ($('#s_id').value || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
 if (!id) {
 id = 'supp-' + Date.now().toString(36);
 }
 const namePt = ($('#s_name_pt').value || '').trim();
 if (!namePt) {
 toast('Nome PT é obrigatório', 'error');
 return;
 }
 const payload = {
 id,
 name_pt: namePt,
 name_en: ($('#s_name_en').value || '').trim() || namePt,
 desc_pt: ($('#s_desc_pt').value || '').trim(),
 desc_en: ($('#s_desc_en').value || '').trim(),
 category: $('#s_category').value || 'outros',
 order: parseInt($('#s_order').value, 10) || supplements.length + 1,
 image: ($('#s_image').value || '').trim(),
 active: $('#s_active').checked,
 };
 if (editingSuppId) {
 const idx = supplements.findIndex((x) => x.id === editingSuppId);
 if (idx >= 0) {
 // keep original id when editing
 payload.id = editingSuppId;
 supplements[idx] = payload;
 } else {
 supplements.push(payload);
 }
 } else {
 if (supplements.some((x) => x.id === id)) {
 toast('Já existe um suplemento com este ID', 'error');
 return;
 }
 supplements.push(payload);
 }
 normalizeSuppOrders();
 closeModal('suppModal');
 editingSuppId = null;
 renderSupplements();
 saveAndPublish('Suplemento publicado').then(function (ok) {
 if (!ok) toast('Guardado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }

 function deleteSupplement(id) {
 if (!confirm('Apagar este suplemento da loja?')) return;
 supplements = supplements.filter((x) => x.id !== id);
 normalizeSuppOrders();
 closeModal('suppModal');
 renderSupplements();
 saveAndPublish('Suplemento apagado').then(function (ok) {
 if (!ok) toast('Apagado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }

 function moveSupplement(id, dir) {
 normalizeSuppOrders();
 const sorted = supplements.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
 const i = sorted.findIndex((x) => x.id === id);
 if (i < 0) return;
 const j = i + dir;
 if (j < 0 || j >= sorted.length) return;
 const tmp = sorted[i].order;
 sorted[i].order = sorted[j].order;
 sorted[j].order = tmp;
 renderSupplements();
 saveAndPublish('Ordem atualizada e publicada');
 }

 document.getElementById('btnAddSupplement')?.addEventListener('click', () => openSuppModal(null));
 document.getElementById('btnSaveSupp')?.addEventListener('click', saveSupplementFromModal);

 // ── People (Corredores / Attituders) ─────────────────────────────────────
 function peopleList(group) {
 return group === 'attituders' ? attituders : corredores;
 }
 function setPeopleList(group, list) {
 if (group === 'attituders') attituders = list;
 else corredores = list;
 }
 function peoplePrefix(group) {
 return group === 'attituders' ? 'att' : 'cor';
 }
 function normalizePeopleOrders(group) {
 const list = peopleList(group);
 list
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0))
 .forEach((p, i) => {
 p.order = i + 1;
 });
 }
 function renderPeopleGroup(group) {
 const listEl = document.getElementById(group === 'attituders' ? 'attitudersList' : 'corredoresList');
 if (!listEl) return;
 const list = peopleList(group)
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.id).localeCompare(String(b.id)));
 listEl.innerHTML =
 list
 .map((p) => {
 const hasImg = !!(p.image && String(p.image).trim());
 const thumb = hasImg
 ? '<img src="' +
 esc(resolveImg(p.image)) +
 '" alt="" loading="lazy" onerror="this.src=\'images/logo.jpg\'">'
 : '<div class="supp-admin-blank" title="Sem foto"></div>';
 return (
 '<div class="product-card-admin ' +
 (p.active === false ? 'inactive ' : '') +
 (!hasImg ? 'no-image ' : '') +
 '" data-person-id="' +
 esc(p.id) +
 '" data-person-group="' +
 group +
 '">' +
 thumb +
 '<div class="meta"><h3>' +
 esc(p.name || p.id) +
 (p.active === false ? ' <span class="tag">Off</span>' : '') +
 (!hasImg ? ' <span class="tag tag-warn">Sem foto</span>' : '') +
 '</h3><p>#' +
 (p.order || ' · ') +
 '</p></div><div class="actions">' +
 '<button type="button" class="btn btn-ghost btn-sm" data-person-move="' +
 esc(p.id) +
 '" data-person-group="' +
 group +
 '" data-dir="-1" title="Subir">↑</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-person-move="' +
 esc(p.id) +
 '" data-person-group="' +
 group +
 '" data-dir="1" title="Descer">↓</button>' +
 '<button type="button" class="btn btn-ghost btn-sm" data-person-edit="' +
 esc(p.id) +
 '" data-person-group="' +
 group +
 '">Editar</button>' +
 '<button type="button" class="btn btn-danger btn-sm" data-person-del="' +
 esc(p.id) +
 '" data-person-group="' +
 group +
 '">Apagar</button></div></div>'
 );
 })
 .join('') ||
 '<p class="people-empty-msg">Lista vazia. Clica em <strong>+</strong> para adicionar, ou em <strong>Recarregar do servidor</strong> se já publicaste pessoas antes.</p>';

 listEl.querySelectorAll('[data-person-edit]').forEach((b) =>
 b.addEventListener('click', () => openPersonModal(b.dataset.personGroup, b.dataset.personEdit))
 );
 listEl.querySelectorAll('[data-person-del]').forEach((b) =>
 b.addEventListener('click', () => deletePerson(b.dataset.personGroup, b.dataset.personDel))
 );
 listEl.querySelectorAll('[data-person-move]').forEach((b) =>
 b.addEventListener('click', () =>
 movePerson(b.dataset.personGroup, b.dataset.personMove, parseInt(b.dataset.dir, 10))
 )
 );
 }
 function renderPeople() {
 renderPeopleGroup('corredores');
 renderPeopleGroup('attituders');
 }
 function openPersonModal(group, id) {
 editingPersonGroup = group === 'attituders' ? 'attituders' : 'corredores';
 editingPersonId = id || null;
 const list = peopleList(editingPersonGroup);
 const p = id ? list.find((x) => x.id === id) : null;
 const isNew = !p;
 const label = editingPersonGroup === 'attituders' ? 'Attituder' : 'Corredor';
 $('#personModalTitle').textContent = isNew ? 'Novo ' + label : 'Editar ' + label;
 $('#p_group').value = editingPersonGroup;
 const idInput = $('#p_id');
 idInput.value = p ? p.id : '';
 idInput.readOnly = !isNew;
 idInput.style.opacity = isNew ? '1' : '0.6';
 $('#p_name').value = p ? p.name || '' : '';
 $('#p_order').value = p ? p.order || list.length + 1 : list.length + 1;
 const img = (p && p.image) || '';
 $('#p_image').value = img;
 const prev = $('#p_image_preview');
 if (prev) {
 if (img) {
 prev.src = resolveImg(img);
 prev.style.display = 'block';
 } else {
 prev.removeAttribute('src');
 prev.style.display = 'none';
 }
 }
 $('#p_active').checked = !p || p.active !== false;
 const delBtn = $('#btnDeletePerson');
 if (delBtn) delBtn.hidden = isNew;
 openModal('personModal');
 }
 function savePersonFromModal() {
 const group = $('#p_group').value === 'attituders' ? 'attituders' : 'corredores';
 const list = peopleList(group);
 let id = ($('#p_id').value || '').trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
 if (!id) id = peoplePrefix(group) + '-' + Date.now().toString(36);
 const name = ($('#p_name').value || '').trim();
 if (!name) {
 toast('Nome é obrigatório', 'error');
 return;
 }
 const payload = {
 id,
 name,
 order: parseInt($('#p_order').value, 10) || list.length + 1,
 image: ($('#p_image').value || '').trim(),
 active: $('#p_active').checked,
 };
 if (editingPersonId) {
 const idx = list.findIndex((x) => x.id === editingPersonId);
 if (idx >= 0) {
 payload.id = editingPersonId;
 list[idx] = payload;
 } else {
 list.push(payload);
 }
 } else {
 if (list.some((x) => x.id === id)) {
 toast('Já existe alguém com este ID', 'error');
 return;
 }
 list.push(payload);
 }
 setPeopleList(group, list);
 normalizePeopleOrders(group);
 closeModal('personModal');
 editingPersonId = null;
 renderPeople();
 // Publish live immediately (no draft-only path)
 saveAndPublish('Publicado na loja').then(function (ok) {
 if (!ok) toast('Guardado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }
 function deletePerson(group, id) {
 if (!confirm('Apagar esta pessoa da loja?')) return;
 setPeopleList(
 group,
 peopleList(group).filter((x) => x.id !== id)
 );
 normalizePeopleOrders(group);
 closeModal('personModal');
 renderPeople();
 saveAndPublish('Apagado e publicado').then(function (ok) {
 if (!ok) toast('Apagado localmente · publicação falhou — clica “Publicar alterações”', 'error');
 });
 }
 function movePerson(group, id, dir) {
 const list = peopleList(group)
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0));
 const idx = list.findIndex((x) => x.id === id);
 if (idx < 0) return;
 const j = idx + dir;
 if (j < 0 || j >= list.length) return;
 const tmp = list[idx];
 list[idx] = list[j];
 list[j] = tmp;
 list.forEach((p, i) => {
 p.order = i + 1;
 });
 setPeopleList(group, list);
 renderPeople();
 saveAndPublish('Ordem atualizada e publicada');
 }

 document.getElementById('btnAddCorredor')?.addEventListener('click', () => openPersonModal('corredores', null));
 document.getElementById('btnAddAttituder')?.addEventListener('click', () => openPersonModal('attituders', null));
 document.getElementById('btnSavePerson')?.addEventListener('click', savePersonFromModal);
 document.getElementById('btnDeletePerson')?.addEventListener('click', () => {
 if (editingPersonId) deletePerson(editingPersonGroup, editingPersonId);
 });

 async function reloadPeopleFromServer() {
 try {
 localStorage.removeItem(LS.corredores);
 localStorage.removeItem(LS.attituders);
 const remote = await fetchRemoteCatalog();
 if (remote && Array.isArray(remote.corredores) && remote.corredores.length) {
 corredores = structuredClone(remote.corredores);
 } else {
 corredores = structuredClone(window.DEFAULT_CORREDORES || []);
 }
 if (remote && Array.isArray(remote.attituders) && remote.attituders.length) {
 attituders = structuredClone(remote.attituders);
 } else {
 attituders = structuredClone(window.DEFAULT_ATTITUDERS || []);
 }
 saveJSON(LS.corredores, corredores);
 saveJSON(LS.attituders, attituders);
 renderPeople();
 updateStats();
 updatePublishStrip();
 toast('Carregados ' + corredores.length + ' corredores · ' + attituders.length + ' attituders', 'ok');
 } catch (err) {
 toast('Falha ao recarregar: ' + (err.message || err), 'error');
 }
 }
 async function reloadSupplementsFromServer() {
 try {
 localStorage.removeItem(LS.supplements);
 const remote = await fetchRemoteCatalog();
 if (remote && Array.isArray(remote.supplements) && remote.supplements.length) {
 supplements = structuredClone(remote.supplements);
 } else {
 supplements = structuredClone(window.DEFAULT_SUPPLEMENTS || []);
 }
 saveJSON(LS.supplements, supplements);
 renderSupplements();
 updateStats();
 updatePublishStrip();
 toast('Carregados ' + supplements.length + ' suplementos', 'ok');
 } catch (err) {
 toast('Falha ao recarregar: ' + (err.message || err), 'error');
 }
 }
 document.getElementById('btnReloadPeople')?.addEventListener('click', reloadPeopleFromServer);
 document.getElementById('btnReloadAttituders')?.addEventListener('click', reloadPeopleFromServer);
 document.getElementById('btnReloadSupplements')?.addEventListener('click', reloadSupplementsFromServer);
 document.getElementById('btnUploadPersonImage')?.addEventListener('click', () => {
 pickerTarget = { type: 'person' };
 document.getElementById('mediaFileInput')?.click();
 });
 document.getElementById('btnPickPersonImage')?.addEventListener('click', () => openMediaPicker('person'));
 document.getElementById('btnClearPersonImage')?.addEventListener('click', () => {
 $('#p_image').value = '';
 const prev = $('#p_image_preview');
 if (prev) {
 prev.removeAttribute('src');
 prev.style.display = 'none';
 }
 });
 document.getElementById('btnDeleteSupp')?.addEventListener('click', () => {
 if (editingSuppId) deleteSupplement(editingSuppId);
 });
 document.getElementById('btnClearSuppImage')?.addEventListener('click', () => {
 $('#s_image').value = '';
 const prev = $('#s_image_preview');
 if (prev) {
 prev.removeAttribute('src');
 prev.style.display = 'none';
 }
 });
 document.getElementById('btnUploadSuppImage')?.addEventListener('click', () => {
 pickerTarget = { type: 'supplement' };
 document.getElementById('mediaFileInput')?.click();
 });
 document.getElementById('btnPickSuppImage')?.addEventListener('click', () => {
 openMediaPicker('supplement');
 });
 document.getElementById('s_image')?.addEventListener('input', () => {
 const url = ($('#s_image').value || '').trim();
 const prev = $('#s_image_preview');
 if (!prev) return;
 if (url) {
 prev.src = resolveImg(url);
 prev.style.display = 'block';
 } else {
 prev.removeAttribute('src');
 prev.style.display = 'none';
 }
 });

 function renderZones() {
 const el = $('#zoneList');
 if (!el) return;
 el.innerHTML = zones.map((z, i) => `
 <div class="zone-row" data-i="${i}">
 <input type="text" value="${esc(z.name || '')}" data-field="name" placeholder="Zona" aria-label="Nome da zona">
 <input type="number" inputmode="decimal" value="${z.price ?? 0}" data-field="price" placeholder="0" aria-label="Preço">
 <button type="button" class="btn btn-danger btn-sm" data-del-zone="${i}">✕</button>
 </div>
 `).join('') || '<p style="color:var(--muted)">Sem zonas. Opcional para entrega.</p>';

 el.querySelectorAll('.zone-row').forEach((row) => {
 const i = parseInt(row.dataset.i, 10);
 row.querySelectorAll('input').forEach((inp) => {
 inp.addEventListener('change', () => {
 if (inp.dataset.field === 'name') zones[i].name = inp.value;
 if (inp.dataset.field === 'price') zones[i].price = parseInt(inp.value, 10) || 0;
 });
 });
 row.querySelector('[data-del-zone]')?.addEventListener('click', () => {
 zones.splice(i, 1);
 renderZones();
 updateStats();
 });
 });
 }
 $('#btnAddZone')?.addEventListener('click', () => {
 zones.push({ id: 'z_' + Date.now(), name: '', price: 0 });
 renderZones();
 });

 // ── Texts ───────────────────────────────────────────────────────────────
 let textSearchQ = '';
 let textLangMode = 'both'; // both | pt | en
 let textChipFilter = 'all';
 let textAccordionMode = true; // one group open at a time when not searching
 let textOpenGroupId = null;
 let textExpandAll = false;

 const TEXT_PREVIEW_URLS = {
 'Geral / Nav': 'index.html',
 'Hero (home)': 'index.html',
 Marquee: 'index.html',
 Pilares: 'index.html#pilares',
 Stats: 'index.html',
 'Promo evento (home)': 'index.html',
 Galeria: 'index.html',
 'Como entrar (home)': 'index.html',
 'Como entrar (planos)': 'planos.html',
 'CTA home': 'index.html',
 'Planos (página)': 'planos.html',
 'Planos (benefícios)': 'planos.html',
 Eventos: 'eventos.html',
 Roadmap: 'roadmap.html',
 Contacto: 'contacto.html',
 Loja: 'loja.html',
 'Loja (carrinho)': 'loja.html',
 'Loja (checkout form)': 'checkout.html',
 Checkout: 'checkout.html',
 Suplementação: 'suplementacao.html',
 'Nutrição': 'nutricao.html',
 'Programa de treino': 'programa-treino.html',
 Resultados: 'resultados.html',
 Corredores: 'corredores.html',
 Attituders: 'attituders.html',
 Footer: 'index.html',
 };

 function defaultTextValue(lang, key) {
 const def = (window.DEFAULT_TEXTS && window.DEFAULT_TEXTS[lang]) || {};
 return def[key] != null ? String(def[key]) : '';
 }

 function baselineTextValue(lang, key) {
 // Prefer last published catalog; fall back to code defaults
 try {
 const published = JSON.parse(localStorage.getItem('arc_catalog_published') || 'null');
 if (published && published.texts && published.texts[lang] && published.texts[lang][key] != null) {
 return String(published.texts[lang][key]);
 }
 } catch (_) {}
 return defaultTextValue(lang, key);
 }

 function isTextKeyDirty(key) {
 const pt = (texts.pt && texts.pt[key]) || '';
 const en = (texts.en && texts.en[key]) || '';
 return pt !== baselineTextValue('pt', key) || en !== baselineTextValue('en', key);
 }

 function textNeedsHtmlHint(key, val) {
 const d = defaultTextValue('pt', key) + defaultTextValue('en', key) + (val || '');
 return /<br\s*\/?>/i.test(d) || (key && (key.includes('title') || key.includes('sub')));
 }

 function groupIdFromLabel(label) {
 return 'tg-' + String(label || '')
 .toLowerCase()
 .replace(/[^a-z0-9]+/g, '-')
 .replace(/^-|-$/g, '');
 }

 function getTextGroups() {
 return window.TEXT_GROUPS || [
 {
 label: 'Textos',
 keys: [
 { k: 'hero.title1', label: 'Hero título linha 1' },
 { k: 'hero.title2', label: 'Hero título linha 2' },
 { k: 'hero.sub', label: 'Hero subtítulo' },
 { k: 'loja.title', label: 'Loja título' },
 { k: 'loja.sub', label: 'Loja subtítulo' },
 ],
 },
 ];
 }

 function renderTextsChips(groups) {
 const el = $('#textsChips');
 if (!el) return;
 const items = [{ id: 'all', label: 'Todos' }].concat(
 groups.map((g) => ({ id: groupIdFromLabel(g.label), label: g.label }))
 );
 el.innerHTML = items
 .map(
 (c) =>
 `<button type="button" class="chip${textChipFilter === c.id ? ' active' : ''}" data-text-chip="${esc(c.id)}">${esc(c.label)}</button>`
 )
 .join('');
 el.querySelectorAll('[data-text-chip]').forEach((btn) => {
 btn.addEventListener('click', () => {
 textChipFilter = btn.dataset.textChip;
 textExpandAll = false;
 if (textChipFilter !== 'all') textOpenGroupId = textChipFilter;
 renderTexts();
 });
 });
 }

 function renderTexts() {
 const groups = getTextGroups();
 const el = $('#textsGrid');
 if (!el) return;
 if (!texts.pt) texts.pt = {};
 if (!texts.en) texts.en = {};

 renderTextsChips(groups);

 const q = (textSearchQ || '').trim().toLowerCase();
 let visibleFields = 0;
 let dirtyTotal = 0;

 const html = groups
 .map((g) => {
 const gid = groupIdFromLabel(g.label);
 if (textChipFilter !== 'all' && textChipFilter !== gid) return '';

 const keys = (g.keys || []).filter(({ k, label }) => {
 if (!q) return true;
 const hay = (label + ' ' + k + ' ' + (texts.pt[k] || '') + ' ' + (texts.en[k] || '')).toLowerCase();
 return hay.includes(q);
 });
 if (!keys.length) return '';

 let dirtyInGroup = 0;
 const blocks = keys
 .map(({ k, label }) => {
 const dirty = isTextKeyDirty(k);
 if (dirty) dirtyInGroup++;
 dirtyTotal += dirty ? 1 : 0;
 visibleFields++;
 const ptVal = texts.pt[k] || '';
 const enVal = texts.en[k] || '';
 const rows = Math.min(6, Math.max(2, Math.ceil(Math.max(ptVal.length, enVal.length) / 55)));
 const hint = textNeedsHtmlHint(k, ptVal)
 ? `<p class="text-html-hint">Podes usar <code>&lt;br&gt;</code> para quebras de linha. <button type="button" class="btn-link" data-insert-br="${esc(k)}">Inserir quebra</button></p>`
 : '';
 return `
 <div class="text-block${dirty ? ' is-dirty' : ''}" data-key="${esc(k)}">
 <div class="text-block-head">
 <h3>
 ${dirty ? '<span class="text-dirty-dot" title="Editado em relação ao original"></span>' : ''}
 ${esc(label)}
 <code>${esc(k)}</code>
 </h3>
 <div class="text-block-actions">
 <button type="button" class="btn btn-ghost btn-xs" data-copy-pt-en="${esc(k)}" title="Copiar PT → EN">PT→EN</button>
 <button type="button" class="btn btn-ghost btn-xs" data-reset-key="${esc(k)}" title="Repor original">Original</button>
 </div>
 </div>
 ${hint}
 <div class="text-fields text-lang-${esc(textLangMode)}">
 <div class="field field-pt">
 <label>PT <span class="char-count" data-count-for="pt-${esc(k)}">${ptVal.length}</span></label>
 <textarea data-lang="pt" data-key-ref="${esc(k)}" rows="${rows}">${esc(ptVal)}</textarea>
 </div>
 <div class="field field-en">
 <label>EN <span class="char-count" data-count-for="en-${esc(k)}">${enVal.length}</span></label>
 <textarea data-lang="en" data-key-ref="${esc(k)}" rows="${rows}">${esc(enVal)}</textarea>
 </div>
 </div>
 </div>`;
 })
 .join('');

 const preview = TEXT_PREVIEW_URLS[g.label];
 const previewBtn = preview
 ? `<a class="btn btn-ghost btn-xs" href="${esc(preview)}" target="_blank" rel="noopener" title="Pré-visualizar">Ver ↗</a>`
 : '';
 const shouldOpen =
 textExpandAll ||
 !!q ||
 textChipFilter === gid ||
 textOpenGroupId === gid ||
 (!textOpenGroupId && !textExpandAll && !q && textChipFilter === 'all' && gid === groupIdFromLabel(groups[0].label));

 return `
 <details class="text-group" data-group-id="${esc(gid)}" ${shouldOpen ? 'open' : ''}>
 <summary class="text-group-summary">
 <span class="text-group-title">${esc(g.label)}</span>
 ${dirtyInGroup ? `<span class="text-dirty-badge">${dirtyInGroup} editado${dirtyInGroup > 1 ? 's' : ''}</span>` : ''}
 <span class="text-group-count">${keys.length}</span>
 ${previewBtn}
 <button type="button" class="btn btn-ghost btn-xs text-group-reset" data-reset-group="${esc(gid)}" title="Repor grupo ao original">Original</button>
 </summary>
 <div class="text-group-body">${blocks}</div>
 </details>`;
 })
 .join('');

 el.innerHTML =
 html ||
 '<p class="texts-empty">Nenhum texto corresponde à pesquisa.</p>';

 const countEl = $('#textFilterCount');
 if (countEl) {
 countEl.textContent =
 visibleFields +
 ' campo' +
 (visibleFields === 1 ? '' : 's') +
 (dirtyTotal ? ' · ' + dirtyTotal + ' editado' + (dirtyTotal === 1 ? '' : 's') : '');
 }

 // Accordion: only one open when not searching / expand-all
 el.querySelectorAll('details.text-group').forEach((det) => {
 det.addEventListener('toggle', () => {
 if (!det.open) {
 if (textOpenGroupId === det.dataset.groupId) textOpenGroupId = null;
 return;
 }
 textOpenGroupId = det.dataset.groupId;
 if (textAccordionMode && !textExpandAll && !q) {
 el.querySelectorAll('details.text-group').forEach((other) => {
 if (other !== det) other.open = false;
 });
 }
 });
 });

 // Prevent summary buttons from toggling details
 el.querySelectorAll('.text-group-reset, .text-group-summary a').forEach((btn) => {
 btn.addEventListener('click', (e) => e.stopPropagation());
 });

 el.querySelectorAll('textarea').forEach((ta) => {
 const sync = () => {
 const key = ta.dataset.keyRef || ta.closest('[data-key]')?.dataset.key;
 const lang = ta.dataset.lang;
 if (key && lang) {
 if (!texts[lang]) texts[lang] = {};
 texts[lang][key] = ta.value;
 const counter = el.querySelector('[data-count-for="' + lang + '-' + key + '"]');
 if (counter) counter.textContent = String(ta.value.length);
 const block = ta.closest('.text-block');
 if (block) block.classList.toggle('is-dirty', isTextKeyDirty(key));
 updatePublishStrip();
 }
 };
 ta.addEventListener('change', sync);
 ta.addEventListener('input', sync);
 });

 el.querySelectorAll('[data-reset-key]').forEach((btn) => {
 btn.addEventListener('click', (e) => {
 e.preventDefault();
 e.stopPropagation();
 const key = btn.dataset.resetKey;
 if (!key) return;
 if (!texts.pt) texts.pt = {};
 if (!texts.en) texts.en = {};
 texts.pt[key] = defaultTextValue('pt', key);
 texts.en[key] = defaultTextValue('en', key);
 textOpenGroupId = groupIdFromLabel(
 (getTextGroups().find((g) => (g.keys || []).some((x) => x.k === key)) || {}).label || ''
 );
 renderTexts();
 updatePublishStrip();
 toast('Texto reposto ao original');
 });
 });

 el.querySelectorAll('[data-copy-pt-en]').forEach((btn) => {
 btn.addEventListener('click', (e) => {
 e.preventDefault();
 e.stopPropagation();
 const key = btn.dataset.copyPtEn;
 if (!key) return;
 if (!texts.en) texts.en = {};
 texts.en[key] = (texts.pt && texts.pt[key]) || '';
 renderTexts();
 updatePublishStrip();
 toast('PT copiado para EN');
 });
 });

 el.querySelectorAll('[data-insert-br]').forEach((btn) => {
 btn.addEventListener('click', (e) => {
 e.preventDefault();
 const key = btn.dataset.insertBr;
 const mode = textLangMode === 'en' ? 'en' : 'pt';
 const ta =
 el.querySelector('textarea[data-key-ref="' + key + '"][data-lang="' + mode + '"]') ||
 el.querySelector('textarea[data-key-ref="' + key + '"][data-lang="pt"]');
 if (!ta) return;
 const start = ta.selectionStart || ta.value.length;
 const end = ta.selectionEnd || start;
 const insert = '<br>';
 ta.value = ta.value.slice(0, start) + insert + ta.value.slice(end);
 ta.focus();
 ta.selectionStart = ta.selectionEnd = start + insert.length;
 ta.dispatchEvent(new Event('input'));
 });
 });

 el.querySelectorAll('[data-reset-group]').forEach((btn) => {
 btn.addEventListener('click', (e) => {
 e.preventDefault();
 e.stopPropagation();
 const gid = btn.dataset.resetGroup;
 const g = groups.find((x) => groupIdFromLabel(x.label) === gid);
 if (!g || !confirm('Repor todos os textos de «' + g.label + '» ao original?')) return;
 (g.keys || []).forEach(({ k }) => {
 if (!texts.pt) texts.pt = {};
 if (!texts.en) texts.en = {};
 texts.pt[k] = defaultTextValue('pt', k);
 texts.en[k] = defaultTextValue('en', k);
 });
 renderTexts();
 updatePublishStrip();
 toast('Grupo reposto ao original');
 });
 });
 }

 function bindTextsToolbar() {
 const search = $('#textSearch');
 if (search && !search.dataset.bound) {
 search.dataset.bound = '1';
 let t = null;
 search.addEventListener('input', () => {
 clearTimeout(t);
 t = setTimeout(() => {
 textSearchQ = search.value || '';
 renderTexts();
 }, 150);
 });
 }
 $$('.texts-lang-toggle [data-text-lang]').forEach((btn) => {
 if (btn.dataset.bound) return;
 btn.dataset.bound = '1';
 btn.addEventListener('click', () => {
 textLangMode = btn.dataset.textLang || 'both';
 $$('.texts-lang-toggle [data-text-lang]').forEach((b) =>
 b.classList.toggle('active', b.dataset.textLang === textLangMode)
 );
 const grid = $('#textsGrid');
 if (grid) {
 grid.querySelectorAll('.text-fields').forEach((f) => {
 f.classList.remove('text-lang-both', 'text-lang-pt', 'text-lang-en');
 f.classList.add('text-lang-' + textLangMode);
 });
 }
 });
 });
 const collapse = $('#btnTextsCollapse');
 const expand = $('#btnTextsExpand');
 if (collapse && !collapse.dataset.bound) {
 collapse.dataset.bound = '1';
 collapse.addEventListener('click', () => {
 textExpandAll = false;
 textOpenGroupId = null;
 textChipFilter = 'all';
 $$('#textsGrid details.text-group').forEach((d) => {
 d.open = false;
 });
 renderTextsChips(getTextGroups());
 });
 }
 if (expand && !expand.dataset.bound) {
 expand.dataset.bound = '1';
 expand.addEventListener('click', () => {
 textExpandAll = true;
 textOpenGroupId = null;
 $$('#textsGrid details.text-group').forEach((d) => {
 d.open = true;
 });
 });
 }
 }

 // ── Site images ─────────────────────────────────────────────────────────
 function renderSlots() {
 const slots = window.SITE_IMAGE_SLOTS || [];
 const el = $('#slotsGrid');
 if (!el) return;

 const cardHTML = (s) => {
 const url = images[s.key] || (window.DEFAULT_SITE_IMAGES || {})[s.key] || '';
 return `
 <div class="slot-card" data-slot="${esc(s.key)}">
 <h3>${esc(s.label)}</h3>
 <div class="hint">${esc(s.hint || '')}</div>
 <img class="slot-preview" src="${esc(resolveImg(url) || 'images/logo.jpg')}" alt="" onerror="this.src='images/logo.jpg'">
 <div class="slot-actions">
 <button type="button" class="btn btn-ghost btn-sm" data-slot-upload="${esc(s.key)}">Carregar</button>
 <button type="button" class="btn btn-ghost btn-sm" data-slot-pick="${esc(s.key)}">Escolher da média</button>
 <button type="button" class="btn btn-ghost btn-sm" data-slot-reset="${esc(s.key)}">Original</button>
 </div>
 </div>`;
 };

 // Group by page (preserves order of first appearance)
 const groups = [];
 const map = new Map();
 slots.forEach((s) => {
 const g = s.group || 'Outros';
 if (!map.has(g)) {
 map.set(g, []);
 groups.push(g);
 }
 map.get(g).push(s);
 });

 el.innerHTML = groups.map((g) => `
 <div class="slot-group">
 <h3 class="slot-group-title">${esc(g)}</h3>
 <div class="slots-grid-inner">
 ${map.get(g).map(cardHTML).join('')}
 </div>
 </div>
 `).join('');

 el.querySelectorAll('[data-slot-upload]').forEach((b) => {
 b.addEventListener('click', () => {
 pickerTarget = { type: 'slot', key: b.dataset.slotUpload };
 $('#mediaFileInput')?.click();
 });
 });
 el.querySelectorAll('[data-slot-pick]').forEach((b) => {
 b.addEventListener('click', () => openMediaPicker('slot', b.dataset.slotPick));
 });
 el.querySelectorAll('[data-slot-reset]').forEach((b) => {
 b.addEventListener('click', () => {
 const key = b.dataset.slotReset;
 delete images[key];
 renderSlots();
 saveAndPublish('Imagem reposta e publicada');
 });
 });
 }


 function getEventGalleryList(key) {
 return key === 'bic' ? eventGalleryBic : eventGallery;
 }

 function setEventGalleryList(key, list) {
 if (key === 'bic') eventGalleryBic = list;
 else eventGallery = list;
 }

 function eventGalleryLsKey(key) {
 return key === 'bic' ? LS.eventGalleryBic : LS.eventGallery;
 }

 function renderEventGalleryAdmin(key) {
 key = key || 'nrp';
 const el = key === 'bic' ? $('#eventGalleryBicAdmin') : $('#eventGalleryAdmin');
 const countEl = key === 'bic' ? $('#eventGalleryBicCount') : $('#eventGalleryCount');
 const list = getEventGalleryList(key);
 if (countEl) countEl.textContent = (list.length || 0) + ' / ' + EVENT_GALLERY_MAX;
 if (!el) return;
 if (!list.length) {
 el.innerHTML = '<p class="hint" style="grid-column:1/-1">Ainda sem fotos. Carrega ou escolhe da média (máx. ' + EVENT_GALLERY_MAX + ').</p>';
 return;
 }
 el.innerHTML = list
 .map((url, i) => {
 return (
 '<div class="event-gal-item" data-i="' +
 i +
 '">' +
 '<img src="' +
 esc(resolveImg(url)) +
 '" alt="" loading="lazy" onerror="this.src=\'images/logo.jpg\'">' +
 '<div class="event-gal-actions">' +
 '<button type="button" class="btn btn-ghost btn-xs" data-eg-key="' +
 key +
 '" data-eg-up="' +
 i +
 '" title="Subir"' +
 (i === 0 ? ' disabled' : '') +
 '>↑</button>' +
 '<button type="button" class="btn btn-ghost btn-xs" data-eg-key="' +
 key +
 '" data-eg-down="' +
 i +
 '" title="Descer"' +
 (i >= list.length - 1 ? ' disabled' : '') +
 '>↓</button>' +
 '<button type="button" class="btn btn-danger btn-xs" data-eg-key="' +
 key +
 '" data-eg-rm="' +
 i +
 '" title="Remover">✕</button>' +
 '</div></div>'
 );
 })
 .join('');

 el.querySelectorAll('[data-eg-rm]').forEach((b) => {
 b.addEventListener('click', () => {
 const k = b.dataset.egKey || 'nrp';
 const arr = getEventGalleryList(k);
 arr.splice(parseInt(b.dataset.egRm, 10), 1);
 setEventGalleryList(k, arr);
 renderEventGalleryAdmin(k);
 saveAndPublish('Foto removida da galeria');
 });
 });
 el.querySelectorAll('[data-eg-up]').forEach((b) => {
 b.addEventListener('click', () => {
 const k = b.dataset.egKey || 'nrp';
 const arr = getEventGalleryList(k);
 const i = parseInt(b.dataset.egUp, 10);
 if (i <= 0) return;
 const tmp = arr[i - 1];
 arr[i - 1] = arr[i];
 arr[i] = tmp;
 setEventGalleryList(k, arr);
 renderEventGalleryAdmin(k);
 saveJSON(eventGalleryLsKey(k), arr);
 updatePublishStrip();
 });
 });
 el.querySelectorAll('[data-eg-down]').forEach((b) => {
 b.addEventListener('click', () => {
 const k = b.dataset.egKey || 'nrp';
 const arr = getEventGalleryList(k);
 const i = parseInt(b.dataset.egDown, 10);
 if (i >= arr.length - 1) return;
 const tmp = arr[i + 1];
 arr[i + 1] = arr[i];
 arr[i] = tmp;
 setEventGalleryList(k, arr);
 renderEventGalleryAdmin(k);
 saveJSON(eventGalleryLsKey(k), arr);
 updatePublishStrip();
 });
 });
 }

 function renderAllEventGalleriesAdmin() {
 renderEventGalleryAdmin('nrp');
 renderEventGalleryAdmin('bic');
 }

 // ── Media library ───────────────────────────────────────────────────────
 function renderMedia() {
 const el = $('#mediaGrid');
 if (!el) return;
 el.innerHTML = media.map((m, i) => `
 <div class="media-item" data-i="${i}">
 <img src="${esc(m.url)}" alt="" loading="lazy">
 <div class="media-actions">
 <button type="button" data-copy="${i}">URL</button>
 <button type="button" data-rm="${i}">✕</button>
 </div>
 </div>
 `).join('') || '<p style="color:var(--muted);grid-column:1/-1">Biblioteca vazia. Faz upload acima.</p>';

 el.querySelectorAll('[data-copy]').forEach((b) => {
 b.addEventListener('click', async (e) => {
 e.stopPropagation();
 const url = media[parseInt(b.dataset.copy, 10)]?.url;
 if (url) {
 try { await navigator.clipboard.writeText(url); toast('URL copiada', 'ok'); }
 catch { toast(url); }
 }
 });
 });
 el.querySelectorAll('[data-rm]').forEach((b) => {
 b.addEventListener('click', (e) => {
 e.stopPropagation();
 media.splice(parseInt(b.dataset.rm, 10), 1);
 saveJSON(LS.media, media);
 renderMedia();
 toast('Removido da biblioteca (ficheiro Cloudinary mantém-se)');
 });
 });
 }

 async function uploadToCloudinary(file) {
 const cloud = window.CLOUDINARY_CLOUD_NAME || '';
 const preset = window.CLOUDINARY_UPLOAD_PRESET || '';
 const folder = window.CLOUDINARY_FOLDER || 'attitude-run-club';
 if (!cloud || !preset) {
 toast('Configura CLOUDINARY_CLOUD_NAME e UPLOAD_PRESET em products.js', 'error');
 return null;
 }
 const fd = new FormData();
 fd.append('file', file);
 fd.append('upload_preset', preset);
 fd.append('folder', folder + '/media');
 toast('A enviar…');
 try {
 const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
 method: 'POST',
 body: fd,
 });
 const data = await res.json();
 if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
 return data.secure_url || data.url;
 } catch (err) {
 toast('Upload falhou: ' + (err.message || err), 'error');
 return null;
 }
 }

 $('#mediaFileInput')?.addEventListener('change', async (e) => {
 const files = [...(e.target.files || [])];
 e.target.value = '';
 for (const file of files) {
 const url = await uploadToCloudinary(file);
 if (!url) continue;
 media.unshift({ url, at: new Date().toISOString() });
 saveJSON(LS.media, media);
 if (pickerTarget?.type === 'product') {
 $('#f_image').value = url;
 $('#f_image_preview').src = url;
 } else if (pickerTarget?.type === 'supplement') {
 $('#s_image').value = url;
 const prev = $('#s_image_preview');
 if (prev) {
 prev.src = url;
 prev.style.display = 'block';
 }
 } else if (pickerTarget?.type === 'person') {
 $('#p_image').value = url;
 const prev = $('#p_image_preview');
 if (prev) {
 prev.src = url;
 prev.style.display = 'block';
 }
 } else if (pickerTarget?.type === 'eventGallery') {
 const k = pickerTarget.key || 'nrp';
 const arr = getEventGalleryList(k);
 if (arr.length >= EVENT_GALLERY_MAX) {
 toast('Máximo de ' + EVENT_GALLERY_MAX + ' imagens na galeria', 'error');
 } else {
 arr.push(url);
 setEventGalleryList(k, arr);
 }
 } else if (pickerTarget?.type === 'slot' && pickerTarget.key) {
 images[pickerTarget.key] = url;
 renderSlots();
 saveAndPublish('Imagem do site publicada');
 pickerTarget = null;
 continue;
 } else {
 pickerTarget = null;
 }
 }
 if (pickerTarget?.type === 'eventGallery') {
 const k = pickerTarget.key || 'nrp';
 renderEventGalleryAdmin(k);
 saveAndPublish('Galeria atualizada');
 }
 pickerTarget = null;
 renderMedia();
 if (files.length) toast('Upload concluído', 'ok');
 });


 function bindEventGalleryUpload(btnUploadId, btnPickId, key) {
 $('#' + btnUploadId)?.addEventListener('click', () => {
 const arr = getEventGalleryList(key);
 if (arr.length >= EVENT_GALLERY_MAX) {
 toast('Máximo de ' + EVENT_GALLERY_MAX + ' imagens', 'error');
 return;
 }
 pickerTarget = { type: 'eventGallery', key: key };
 $('#mediaFileInput')?.click();
 });
 $('#' + btnPickId)?.addEventListener('click', () => {
 const arr = getEventGalleryList(key);
 if (arr.length >= EVENT_GALLERY_MAX) {
 toast('Máximo de ' + EVENT_GALLERY_MAX + ' imagens', 'error');
 return;
 }
 openMediaPicker('eventGallery', key);
 });
 }
 bindEventGalleryUpload('btnEventGalleryUpload', 'btnEventGalleryPick', 'nrp');
 bindEventGalleryUpload('btnEventGalleryBicUpload', 'btnEventGalleryBicPick', 'bic');

 const uploadZone = $('#uploadZone');
 if (uploadZone) {
 uploadZone.addEventListener('click', () => $('#mediaFileInput')?.click());
 uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('dragover'); });
 uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
 uploadZone.addEventListener('drop', async (e) => {
 e.preventDefault();
 uploadZone.classList.remove('dragover');
 const files = [...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith('image/'));
 for (const file of files) {
 const url = await uploadToCloudinary(file);
 if (url) {
 media.unshift({ url, at: new Date().toISOString() });
 saveJSON(LS.media, media);
 }
 }
 renderMedia();
 });
 }

 function openMediaPicker(type, key) {
 if (type === 'slot') pickerTarget = { type: 'slot', key };
 else if (type === 'supplement') pickerTarget = { type: 'supplement' };
 else if (type === 'person') pickerTarget = { type: 'person' };
 else if (type === 'eventGallery') pickerTarget = { type: 'eventGallery', key: key || 'nrp' };
 else pickerTarget = { type: 'product' };
 const grid = $('#pickerGrid');
 if (grid) {
 grid.innerHTML = media.map((m, i) => `
 <div class="media-item" data-pick="${i}">
 <img src="${esc(m.url)}" alt="">
 </div>
 `).join('') || '<p style="color:var(--muted)">Biblioteca vazia.</p>';
 grid.querySelectorAll('[data-pick]').forEach((el) => {
 el.addEventListener('click', () => {
 const url = media[parseInt(el.dataset.pick, 10)]?.url;
 if (!url) return;
 if (pickerTarget?.type === 'product') {
 $('#f_image').value = url;
 $('#f_image_preview').src = url;
 } else if (pickerTarget?.type === 'supplement') {
 $('#s_image').value = url;
 const prev = $('#s_image_preview');
 if (prev) {
 prev.src = url;
 prev.style.display = 'block';
 }
 } else if (pickerTarget?.type === 'person') {
 $('#p_image').value = url;
 const prev = $('#p_image_preview');
 if (prev) {
 prev.src = url;
 prev.style.display = 'block';
 }
 } else if (pickerTarget?.type === 'eventGallery') {
 const k = pickerTarget.key || 'nrp';
 const arr = getEventGalleryList(k);
 if (arr.length >= EVENT_GALLERY_MAX) {
 toast('Máximo de ' + EVENT_GALLERY_MAX + ' imagens na galeria', 'error');
 closeModal('pickerModal');
 pickerTarget = null;
 return;
 }
 arr.push(url);
 setEventGalleryList(k, arr);
 renderEventGalleryAdmin(k);
 closeModal('pickerModal');
 pickerTarget = null;
 saveAndPublish('Foto adicionada à galeria');
 return;
 } else if (pickerTarget?.type === 'slot' && pickerTarget.key) {
 images[pickerTarget.key] = url;
 renderSlots();
 closeModal('pickerModal');
 pickerTarget = null;
 saveAndPublish('Imagem do site publicada');
 return;
 }
 closeModal('pickerModal');
 pickerTarget = null;
 toast('Imagem atribuída', 'ok');
 });
 });
 }
 openModal('pickerModal');
 }


 document.getElementById('btnUploadProductImage')?.addEventListener('click', () => {
 pickerTarget = { type: 'product' };
 document.getElementById('mediaFileInput')?.click();
 });
 document.getElementById('btnPickProductImage')?.addEventListener('click', () => {
 openMediaPicker('product');
 });

 // ── Publish ─────────────────────────────────────────────────────────────
 function buildCatalog() {
 return {
 updatedAt: new Date().toISOString(),
 products: products.filter((p) => p.active !== false),
 supplements: supplements.filter((s) => s.active !== false),
 corredores: corredores.filter((p) => p.active !== false),
 attituders: attituders.filter((p) => p.active !== false),
 zones,
 texts,
 images,
 eventGallery: (eventGallery || []).filter(Boolean).slice(0, EVENT_GALLERY_MAX),
 eventGalleryBic: (eventGalleryBic || []).filter(Boolean).slice(0, EVENT_GALLERY_MAX),
 };
 }

 let publishInFlight = false;

 /**
 * Save local state + publish catalog to the live store.
 * @param {{ quiet?: boolean, skipConfirm?: boolean, successMsg?: string }} opts
 * quiet/skipConfirm: used after modal saves (no confirm dialog)
 */
 async function publish(opts = {}) {
 const quiet = !!(opts.quiet || opts.skipConfirm);
 const catalog = buildCatalog();
 const n = catalog.products.length;
 const z = catalog.zones.length;
 const missingName = products.filter((p) => !((p.name_pt || p.name_en || '').trim()));
 if (missingName.length) {
 toast(missingName.length + ' produto(s) sem nome · corrige antes de publicar', 'error');
 return false;
 }

 // Persist local copy first (backup if network fails)
 saveJSON(LS.products, products);
 saveJSON(LS.supplements, supplements);
 saveJSON(LS.corredores, corredores);
 saveJSON(LS.attituders, attituders);
 saveJSON(LS.zones, zones);
 saveJSON(LS.texts, texts);
 saveJSON(LS.images, images);
 saveJSON(LS.eventGallery, eventGallery);
 saveJSON(LS.eventGalleryBic, eventGalleryBic);
 saveJSON(LS.media, media);

 if (publishInFlight) {
 toast('Já a publicar… espera um segundo', 'error');
 return false;
 }

 const password =
 sessionStorage.getItem('arc_publish_pw') ||
 localStorage.getItem('arc_admin_pw') ||
 DEFAULT_ADMIN_PASSWORD;

 if (!PUBLISH_URL) {
 localStorage.setItem('arc_catalog_published', JSON.stringify(catalog));
 toast('Sem PUBLISH_URL · guardado só neste browser. Configura o Worker.', 'error');
 updateStats();
 updatePublishStrip();
 return false;
 }

 publishInFlight = true;
 const btn = document.getElementById('btnPublish');
 if (btn) {
 btn.disabled = true;
 btn.textContent = 'A publicar…';
 }
 if (!quiet) toast('A publicar…');

 try {
 const res = await fetch(PUBLISH_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ password, catalog }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) {
 throw new Error(data.error || 'HTTP ' + res.status);
 }
 localStorage.setItem('arc_catalog_published', JSON.stringify(catalog));
 localStorage.setItem('arc_last_publish', data.updatedAt || catalog.updatedAt);
 toast(opts.successMsg || 'Publicado na loja', 'ok');
 updateStats();
 updatePublishStrip();
 return true;
 } catch (err) {
 toast('Publicar falhou: ' + (err.message || err), 'error');
 updatePublishStrip();
 return false;
 } finally {
 publishInFlight = false;
 if (btn) {
 btn.disabled = false;
 btn.textContent = 'Publicar alterações';
 }
 }
 }

 /** After a modal edit: save + publish without confirm */
 async function saveAndPublish(successMsg) {
 return publish({ quiet: true, skipConfirm: true, successMsg: successMsg || 'Guardado e publicado' });
 }

 $('#btnPublish')?.addEventListener('click', () => publish({ quiet: false }));

 // Change password (simple)
 $('#btnChangePw')?.addEventListener('click', () => {
 const next = prompt('Nova password de admin:');
 if (!next || next.length < 4) return;
 localStorage.setItem('arc_admin_pw', next);
 toast('Password atualizada neste browser', 'ok');
 });

 // ── Modal helpers ───────────────────────────────────────────────────────
 function syncStickyVisibility() {
 if (typeof updatePublishStrip === 'function') updatePublishStrip();
 }
 function openModal(id) {
 const m = document.getElementById(id);
 if (m) m.classList.add('open');
 syncStickyVisibility();
 }
 function closeModal(id) {
 const m = document.getElementById(id);
 if (m) m.classList.remove('open');
 syncStickyVisibility();
 }
 $$('[data-close-modal]').forEach((b) => {
 b.addEventListener('click', () => closeModal(b.dataset.closeModal));
 });
 $$('.modal-backdrop').forEach((bd) => {
 bd.addEventListener('click', (e) => {
 if (e.target === bd) {
 bd.classList.remove('open');
 syncStickyVisibility();
 }
 });
 });

 // ── Utils ───────────────────────────────────────────────────────────────
 function esc(s) {
 return String(s ?? '')
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .replace(/"/g, '&quot;');
 }
 function formatKz(n) {
 return (Number(n) || 0).toLocaleString('pt-AO') + ' Kz';
 }
 function resolveImg(src) {
 if (!src) return '';
 if (/^https?:\/\//i.test(src)) return src;
 // Admin is at /admin.html · relative paths need no ../ for images/
 if (src.startsWith('images/')) return src;
 if (src.startsWith('../images/')) return src.replace('../', '');
 return src;
 }

 // ── Inbox (pedidos & contactos) ─────────────────────────────────────────
 async function loadInbox() {
 const list = $('#inboxList');
 if (list) list.innerHTML = '<p class="inbox-empty">A carregar…</p>';
 updateStats({ inboxLoading: true });
 try {
 const res = await fetch(INBOX_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ password: adminPassword(), action: 'list' }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) {
 throw new Error(data.error || 'Falha ao carregar');
 }
 inboxItems = Array.isArray(data.items) ? data.items : [];
 renderInbox();
 updateStats();
 } catch (err) {
 if (list) {
 list.innerHTML = '<p class="inbox-empty">Não foi possível carregar o inbox. Confirma que o Worker está publicado com /inbox.</p>';
 }
 // Keep last known count if any; otherwise show 0 without loading state
 updateStats();
 toast('Inbox: ' + (err.message || err), 'error');
 }
 }

 function filteredInbox() {
 return inboxItems.filter((it) => {
 if (inboxFilter === 'all') return true;
 if (inboxFilter === 'new') return it.status === 'new';
 if (inboxFilter === 'done') return it.status === 'done';
 if (inboxFilter === 'order') return it.type === 'order';
 if (inboxFilter === 'contact') return it.type === 'contact';
 return true;
 });
 }

 function renderInbox() {
 const list = $('#inboxList');
 if (!list) return;
 const items = filteredInbox();
 if (!items.length) {
 list.innerHTML = '<p class="inbox-empty">Nenhum pedido ou contacto' +
 (inboxFilter !== 'all' ? ' neste filtro' : '') + '.</p>';
 return;
 }
 list.innerHTML = items.map((it) => {
 const isOrder = it.type === 'order';
 const status = it.status || 'new';
 const date = it.createdAt ? new Date(it.createdAt).toLocaleString('pt-AO') : ' · ';
 const meta = [];
 if (it.email) meta.push(`<a href="mailto:${esc(it.email)}">${esc(it.email)}</a>`);
 if (it.phone) meta.push(`<a href="https://wa.me/${esc(String(it.phone).replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(it.phone)}</a>`);
 if (it.city) meta.push(esc(it.city));
 const itemsHtml = isOrder && Array.isArray(it.items) && it.items.length
 ? '<ul class="inbox-items">' + it.items.map((line) =>
 `<li>${esc(line.name || '')} · ${esc(line.size || ' · ')}${line.color ? ' · ' + esc(line.color) : ''} · x${line.qty || 1} · ${formatKz(line.price * (line.qty || 1))}</li>`
 ).join('') + '</ul>' +
 (it.total ? `<p class="inbox-meta"><strong>Total estimado: ${formatKz(it.total)}</strong></p>` : '')
 : '';
 const msg = it.message || it.notes || '';
 return `
 <article class="inbox-card ${status === 'new' ? 'is-new' : ''}" data-id="${esc(it.id)}">
 <div class="inbox-card-top">
 <span class="inbox-type ${isOrder ? 'order' : 'contact'}">${isOrder ? 'Encomenda' : 'Contacto'}</span>
 <span class="inbox-status ${esc(status)}">${status === 'new' ? 'Novo' : status === 'done' ? 'Concluído' : 'Lido'}</span>
 <span class="inbox-date">${esc(date)}</span>
 </div>
 <p class="inbox-name">${esc(it.name || ' · ')}</p>
 ${meta.length ? `<p class="inbox-meta">${meta.join(' · ')}</p>` : ''}
 ${msg ? `<p class="inbox-msg">${esc(msg)}</p>` : ''}
 ${itemsHtml}
 <div class="inbox-actions">
 ${status !== 'read' && status !== 'done' ? `<button type="button" class="btn btn-ghost btn-sm" data-inbox-status="read" data-id="${esc(it.id)}">Marcar lido</button>` : ''}
 ${status !== 'done' ? `<button type="button" class="btn btn-ghost btn-sm" data-inbox-status="done" data-id="${esc(it.id)}">Concluir</button>` : ''}
 ${status === 'done' ? `<button type="button" class="btn btn-ghost btn-sm" data-inbox-status="new" data-id="${esc(it.id)}">Reabrir</button>` : ''}
 ${it.phone ? `<a class="btn btn-primary btn-sm" href="https://wa.me/${esc(String(it.phone).replace(/\D/g, ''))}?text=${encodeURIComponent('Olá ' + (it.name || '') + ', falamos da Attitude Run Club.')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
 <button type="button" class="btn btn-ghost btn-sm" data-inbox-delete data-id="${esc(it.id)}">Apagar</button>
 </div>
 </article>`;
 }).join('');
 }

 async function inboxSetStatus(id, status) {
 try {
 const res = await fetch(INBOX_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ password: adminPassword(), action: 'setStatus', id, status }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'Falha');
 const row = inboxItems.find((x) => x.id === id);
 if (row) row.status = status;
 renderInbox();
 updateStats();
 toast('Atualizado', 'ok');
 } catch (err) {
 toast(err.message || String(err), 'error');
 }
 }

 async function inboxDelete(id) {
 if (!confirm('Apagar este registo?')) return;
 try {
 const res = await fetch(INBOX_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ password: adminPassword(), action: 'delete', id }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'Falha');
 inboxItems = inboxItems.filter((x) => x.id !== id);
 renderInbox();
 updateStats();
 toast('Apagado', 'ok');
 } catch (err) {
 toast(err.message || String(err), 'error');
 }
 }

 $('#btnRefreshInbox')?.addEventListener('click', () => loadInbox());
 $$('#inboxFilters .chip').forEach((btn) => {
 btn.addEventListener('click', () => {
 $$('#inboxFilters .chip').forEach((b) => b.classList.remove('active'));
 btn.classList.add('active');
 inboxFilter = btn.dataset.filter || 'all';
 renderInbox();
 });
 });
 $('#inboxList')?.addEventListener('click', (e) => {
 const t = e.target.closest('[data-inbox-status], [data-inbox-delete]');
 if (!t) return;
 const id = t.dataset.id;
 if (!id) return;
 if (t.hasAttribute('data-inbox-delete')) inboxDelete(id);
 else if (t.dataset.inboxStatus) inboxSetStatus(id, t.dataset.inboxStatus);
 });

 // Load inbox when opening Pedidos tab
 $$('.admin-nav button').forEach((btn) => {
 btn.addEventListener('click', () => {
 if (btn.dataset.panel === 'inbox') loadInbox();
 if (btn.dataset.panel === 'results') loadResultsAdmin();
 });
 });

 function updateStats(opts = {}) {
 const set = (id, v, loading) => {
 const el = document.getElementById(id);
 if (!el) return;
 el.textContent = v;
 el.classList.toggle('is-loading', !!loading);
 };
 set('statProducts', products.filter((p) => p.active !== false).length);
 set('statCorredores', corredores.filter((p) => p.active !== false).length);
 set('statAttituders', attituders.filter((p) => p.active !== false).length);
 set('statZones', zones.length);
 set('statMedia', media.length);
 const newCount = inboxItems.filter((x) => x.status === 'new').length;
 if (opts.inboxLoading) {
 set('statInbox', '…', true);
 } else {
 set('statInbox', newCount);
 }
 const badge = document.getElementById('navInboxBadge');
 if (badge) {
 if (newCount > 0 && !opts.inboxLoading) {
 badge.hidden = false;
 badge.textContent = String(newCount);
 } else if (!opts.inboxLoading) {
 badge.hidden = true;
 }
 }
 const last = localStorage.getItem('arc_last_publish');
 set('statPublish', last ? new Date(last).toLocaleString('pt-AO') : ' · ');
 if (typeof updatePublishStrip === 'function') updatePublishStrip();
 }

 function renderAll() {
 bindTextsToolbar();
 renderProducts();
 renderSupplements();
 renderPeople();
 renderZones();
 renderTexts();
 renderSlots();
 renderAllEventGalleriesAdmin();
 renderMedia();
 // Local stats first (no zero flash), inbox shows loading until fetch returns
 updateStats({ inboxLoading: true });
 loadInbox();
 }


 // ── Results (Resultados) ───────────────────────────────────────────
 let resultsAdminItems = [];
 const RESULTS_URL = API_BASE + '/results';

 async function loadResultsAdmin() {
 const list = $('#resultsAdminList');
 if (list) list.innerHTML = '<p class="inbox-empty">A carregar…</p>';
 try {
 const res = await fetch(RESULTS_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ action: 'adminList', password: adminPassword() }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'Falha');
 resultsAdminItems = Array.isArray(data.items) ? data.items : [];
 renderResultsAdmin();
 } catch (e) {
 if (list) list.innerHTML = '<p class="inbox-empty">Não foi possível carregar. Confirma que o Worker tem POST /results e KV.</p>';
 }
 }

 function renderResultsAdmin() {
 const list = $('#resultsAdminList');
 if (!list) return;
 if (!resultsAdminItems.length) {
 list.innerHTML = '<p class="inbox-empty">Sem resultados registados.</p>';
 return;
 }
 list.innerHTML = resultsAdminItems.map((it) => {
 const meta = [it.distance, it.position, it.eventDate].filter(Boolean).join(' · ');
 const when = it.createdAt ? new Date(it.createdAt).toLocaleString('pt-AO') : '';
 const status = it.status || 'approved';
 const esc = (v) => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const img = (it.image && String(it.image).startsWith('https://res.cloudinary.com/'))
 ? `<a href="${esc(it.image)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:6px 0"><img src="${esc(it.image)}" alt="" width="48" height="48" style="object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,0.12)" loading="lazy"></a>`
 : '';
 return `<article class="inbox-card">
 <div class="inbox-card-top">
 <strong>${esc(it.name)}</strong>
 <span class="inbox-status">${esc(status)}</span>
 </div>
 <p class="inbox-meta">${esc(it.event)}${meta ? ' · ' + esc(meta) : ''}</p>
 <p class="inbox-msg"><strong>${esc(it.time)}</strong>${it.notes ? ' — ' + esc(it.notes) : ''}</p>
 ${img}
 <p class="inbox-meta">${esc(when)}</p>
 <div class="inbox-actions">
 ${status !== 'hidden' ? `<button type="button" class="btn btn-ghost btn-sm" data-res-hide data-id="${esc(it.id)}">Ocultar</button>` : ''}
 <button type="button" class="btn btn-ghost btn-sm" data-res-delete data-id="${esc(it.id)}">Apagar</button>
 </div>
 </article>`;
 }).join('');
 }

 async function resultsDelete(id) {
 if (!confirm('Apagar este resultado?')) return;
 try {
 const res = await fetch(RESULTS_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ action: 'delete', password: adminPassword(), id }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'Falha');
 resultsAdminItems = resultsAdminItems.filter((x) => x.id !== id);
 renderResultsAdmin();
 } catch (e) {
 alert(e.message || 'Erro ao apagar');
 }
 }

 async function resultsHide(id) {
 try {
 const res = await fetch(RESULTS_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ action: 'hide', password: adminPassword(), id }),
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok || !data.ok) throw new Error(data.error || 'Falha');
 const it = resultsAdminItems.find((x) => x.id === id);
 if (it) it.status = 'hidden';
 renderResultsAdmin();
 } catch (e) {
 alert(e.message || 'Erro ao ocultar');
 }
 }

 $('#btnRefreshResults')?.addEventListener('click', () => loadResultsAdmin());
 $('#resultsAdminList')?.addEventListener('click', (e) => {
 const t = e.target.closest('[data-res-delete], [data-res-hide]');
 if (!t) return;
 const id = t.dataset.id;
 if (!id) return;
 if (t.hasAttribute('data-res-delete')) resultsDelete(id);
 else if (t.hasAttribute('data-res-hide')) resultsHide(id);
 });

 // ── Keyboard ────────────────────────────────────────────────────────────
 document.addEventListener('keydown', (e) => {
 if (e.key === 'Escape') {
 document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
 }
 if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
 e.preventDefault();
 if (isAuthed()) publish({ quiet: true, successMsg: 'Guardado e publicado' });
 }
 });

 // ── Boot ────────────────────────────────────────────────────────────────
 if (isAuthed()) showApp();
 else showLogin();
})();
