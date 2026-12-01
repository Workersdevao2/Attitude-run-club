/**
 * Attitude Run Club · Live catalog loader
 * Merge order (public): remote catalog.json → local published backup → DEFAULT_*
 * Drafts (Admin localStorage) only with ?preview=1
 */
(function (global) {
 'use strict';

 const LS = {
 products: 'arc_products_override',
 supplements: 'arc_supplements_override',
 corredores: 'arc_corredores_override',
 attituders: 'arc_attituders_override',
 zones: 'arc_zones_override',
 texts: 'arc_texts_override',
 images: 'arc_images_override',
 eventGallery: 'arc_event_gallery_override',
 eventGalleryBic: 'arc_event_gallery_bic_override',
 published: 'arc_catalog_published',
 };

 /** Approximate hex for colour swatches (name → fill) */
 const COLOR_HEX = {
 preto: '#1a1a1a',
 preta: '#1a1a1a',
 black: '#1a1a1a',
 branco: '#f2f2f2',
 branca: '#f2f2f2',
 white: '#f2f2f2',
 'off white': '#e8e4dc',
 'off-white': '#e8e4dc',
 offwhite: '#e8e4dc',
 azul: '#2c4a7c',
 blue: '#2c4a7c',
 cinza: '#6b6b6b',
 'cinza claro': '#a8a8a8',
 grey: '#6b6b6b',
 gray: '#6b6b6b',
 rosa: '#d4a0b0',
 pink: '#d4a0b0',
 bordô: '#6b2035',
 bordo: '#6b2035',
 burgundy: '#6b2035',
 castanho: '#6b4a32',
 'castanho caqui': '#8a7a55',
 caqui: '#8a7a55',
 khaki: '#8a7a55',
 brown: '#6b4a32',
 verde: '#2d5a3d',
 green: '#2d5a3d',
 vermelho: '#8b2020',
 red: '#8b2020',
 laranja: '#c45c20',
 orange: '#c45c20',
 amarelo: '#c9a227',
 yellow: '#c9a227',
 roxo: '#5a3a6e',
 purple: '#5a3a6e',
 bege: '#c4b09a',
 beige: '#c4b09a',
 navy: '#1a2744',
 marinho: '#1a2744',
 };

 function colorHex(name) {
 const key = String(name || '')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '')
 .trim();
 if (COLOR_HEX[key]) return COLOR_HEX[key];
 // partial match
 for (const k of Object.keys(COLOR_HEX)) {
 if (key.includes(k) || k.includes(key)) return COLOR_HEX[k];
 }
 return '#555555';
 }

 /**
 * Infer shop category from product names / id (no admin field required).
 * @returns {string} category key
 */
 function inferCategory(p) {
 if (p && p.category) return String(p.category).toLowerCase();
 const blob = [p.id, p.name_pt, p.name_en]
 .filter(Boolean)
 .join(' ')
 .toLowerCase()
 .normalize('NFD')
 .replace(/[\u0300-\u036f]/g, '');

 if (/\b(kids|teens|infantil|crianc)/.test(blob)) return 'kids';
 if (/\b(short|shorts)\b/.test(blob)) return 'shorts';
 if (/\b(conjunto|set)\b/.test(blob) || /\bkit\b/.test(blob)) return 'conjuntos';
 if (/\b(legging|calca|macacao|fato|pants)\b/.test(blob)) return 'bottoms';
 if (/\b(jacket|casaco|pulover|pulôver|hoodie|wind)\b/.test(blob)) return 'outerwear';
 if (
 /\b(t-?shirt|tshirt|blusa|top|cropped|regata|singlet|long sleeve|polo)\b/.test(blob)
 )
 return 'tops';
 if (
 /\b(cap|pala|visor|mala|meia|sock|shaker|garrafa|toalha|bottle|towel|acessor)\b/.test(
 blob
 )
 )
 return 'acessorios';
 return 'outros';
 }

 const CATEGORY_META = {
 all: { pt: 'Todos', en: 'All' },
 shorts: { pt: 'Shorts', en: 'Shorts' },
 conjuntos: { pt: 'Conjuntos', en: 'Sets' },
 tops: { pt: 'Tops', en: 'Tops' },
 bottoms: { pt: 'Calças & Leggings', en: 'Bottoms' },
 outerwear: { pt: 'Casacos', en: 'Outerwear' },
 acessorios: { pt: 'Acessórios', en: 'Accessories' },
 kids: { pt: 'Kids & Teens', en: 'Kids & Teens' },
 outros: { pt: 'Outros', en: 'Other' },
 };

 function readLS(key) {
 try {
 const raw = localStorage.getItem(key);
 return raw ? JSON.parse(raw) : null;
 } catch {
 return null;
 }
 }

 /**
 * Resolve final catalog for the public site.
 * @returns {Promise<{products, zones, texts, images, source}>}
 *
 * Public pages always prefer the live Cloudinary catalog.
 * localStorage drafts (from Admin) only apply with ?preview=1 — otherwise a
 * normal browser that once opened Admin keeps showing old images/products.
 */
 async function loadCatalog() {
 const defaults = {
 products: global.DEFAULT_PRODUCTS || [],
 supplements: global.DEFAULT_SUPPLEMENTS || [],
 corredores: global.DEFAULT_CORREDORES || [],
 attituders: global.DEFAULT_ATTITUDERS || [],
 zones: global.DEFAULT_ZONES || [],
 texts: global.DEFAULT_TEXTS || { pt: {}, en: {} },
 images: global.DEFAULT_SITE_IMAGES || {},
 eventGallery: global.DEFAULT_EVENT_GALLERY || [],
 eventGalleryBic: [],
 };

 // Admin same-browser preview only (URL flag). Never on normal visits.
 const useDrafts =
 /(?:\?|&)preview=1(?:&|$)/.test(location.search || '') ||
 (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('arc_admin_preview') === '1');

 const draftProducts = useDrafts ? readLS(LS.products) : null;
 const draftSupplements = useDrafts ? readLS(LS.supplements) : null;
 const draftCorredores = useDrafts ? readLS(LS.corredores) : null;
 const draftAttituders = useDrafts ? readLS(LS.attituders) : null;
 const draftZones = useDrafts ? readLS(LS.zones) : null;
 const draftTexts = useDrafts ? readLS(LS.texts) : null;
 const draftImages = useDrafts ? readLS(LS.images) : null;
 const draftEventGallery = useDrafts ? readLS(LS.eventGallery) : null;
 const draftEventGalleryBic = useDrafts ? readLS(LS.eventGalleryBic) : null;
 const publishedLocal = readLS(LS.published);

 let remote = null;
 const url = global.CATALOG_JSON_URL || '';
 if (url) {
 try {
 const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), {
 cache: 'no-store',
 });
 if (res.ok) remote = await res.json();
 } catch (_) {
 /* keep defaults */
 }
 }

 const base = remote || publishedLocal || defaults;
 const useDraftProducts = useDrafts && Array.isArray(draftProducts) && draftProducts.length > 0;
 const useDraftSupplements = useDrafts && Array.isArray(draftSupplements) && draftSupplements.length > 0;
 const useDraftZones = useDrafts && Array.isArray(draftZones) && draftZones.length > 0;

 const defById = Object.fromEntries((defaults.products || []).map((p) => [p.id, p]));
 function enrich(list) {
 return (list || []).map((p) => {
 const d = defById[p.id];
 if (!d) {
 return {
 ...p,
 colors: Array.isArray(p.colors) ? p.colors : [],
 category: p.category || inferCategory(p),
 };
 }
 const next = { ...p };
 if (!Array.isArray(next.colors) || !next.colors.length) {
 next.colors = Array.isArray(d.colors) ? [...d.colors] : [];
 }
 if (!Array.isArray(next.sizes) || !next.sizes.length) {
 if (Array.isArray(d.sizes) && d.sizes.length) next.sizes = [...d.sizes];
 }
 next.category = next.category || inferCategory(next);
 return next;
 });
 }

 const rawProducts = useDraftProducts ? draftProducts : base.products || defaults.products;
 let rawSupplements = useDraftSupplements
 ? draftSupplements
 : base.supplements;
 if (!Array.isArray(rawSupplements) || !rawSupplements.length) {
 rawSupplements = defaults.supplements || [];
 }

 function pickPeople(draft, remoteList, fallback) {
 if (Array.isArray(draft) && draft.length) return draft;
 if (Array.isArray(remoteList) && remoteList.length) return remoteList;
 return fallback || [];
 }
 const rawCorredores = pickPeople(draftCorredores, base.corredores, defaults.corredores);
 const rawAttituders = pickPeople(draftAttituders, base.attituders, defaults.attituders);
 function sortPeople(list) {
 return (list || [])
 .filter((p) => p && p.active !== false)
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0));
 }

 return {
 products: enrich(rawProducts).filter((p) => p.active !== false),
 supplements: (rawSupplements || [])
 .filter((s) => s && s.active !== false)
 .slice()
 .sort((a, b) => (a.order || 0) - (b.order || 0)),
 corredores: sortPeople(rawCorredores),
 attituders: sortPeople(rawAttituders),
 zones: useDraftZones ? draftZones : base.zones || defaults.zones,
 texts: (function () {
 const baseTexts = base.texts || defaults.texts || { pt: {}, en: {} };
 const draft = draftTexts && typeof draftTexts === 'object' ? draftTexts : null;
 const merged = { pt: {}, en: {} };
 ['pt', 'en'].forEach(function (lang) {
 const def = (defaults.texts && defaults.texts[lang]) || {};
 const fromBase = (baseTexts && baseTexts[lang]) || {};
 const fromDraft = (draft && draft[lang]) || {};
 // defaults → published/remote → local admin draft (draft wins)
 merged[lang] = Object.assign({}, def, fromBase, fromDraft);
 });
 return merged;
 })(),
 images:
 draftImages && typeof draftImages === 'object'
 ? draftImages
 : base.images || defaults.images,
 eventGallery: (function () {
 const max = 100;
 const draft = Array.isArray(draftEventGallery) ? draftEventGallery : null;
 const remote = Array.isArray(base.eventGallery) ? base.eventGallery : null;
 const list = (draft && draft.length ? draft : remote && remote.length ? remote : defaults.eventGallery) || [];
 return list
 .map(function (u) {
 return typeof u === 'string' ? u : u && u.url ? u.url : '';
 })
 .filter(Boolean)
 .slice(0, max);
 })(),
 eventGalleryBic: (function () {
 const max = 100;
 const draft = Array.isArray(draftEventGalleryBic) ? draftEventGalleryBic : null;
 const remote = Array.isArray(base.eventGalleryBic) ? base.eventGalleryBic : null;
 const list = (draft && draft.length ? draft : remote && remote.length ? remote : defaults.eventGalleryBic) || [];
 return list
 .map(function (u) {
 return typeof u === 'string' ? u : u && u.url ? u.url : '';
 })
 .filter(Boolean)
 .slice(0, max);
 })(),
 source: useDraftProducts
 ? 'draft'
 : remote
 ? 'remote'
 : publishedLocal
 ? 'local-publish'
 : 'defaults',
 };
 }

 function resolveSiteUrl(url) {
 if (!url || typeof url !== 'string') return url;
 const u = url.trim();
 if (!u || /^https?:\/\//i.test(u) || u.startsWith('data:') || u.startsWith('/')) return u;
 return u;
 }

 function applySiteImages(images) {
 if (!images || typeof images !== 'object') return;
 document.querySelectorAll('[data-site-img]').forEach((el) => {
 const key = el.getAttribute('data-site-img');
 const url = resolveSiteUrl(images[key]);
 if (url) {
 if (el.tagName === 'IMG') el.src = url;
 else if (el.tagName === 'VIDEO') el.poster = url;
 }
 });
 document.querySelectorAll('[data-site-img-bg]').forEach((el) => {
 const key = el.getAttribute('data-site-img-bg');
 const url = resolveSiteUrl(images[key]);
 if (url) el.style.backgroundImage = `url('${url}')`;
 });
 if (images.hero) {
 document.documentElement.style.setProperty('--hero-bg', `url('${resolveSiteUrl(images.hero)}')`);
 }
 }

 function applyTexts(texts) {
 if (!texts || typeof global.translations !== 'object') return;
 ['pt', 'en'].forEach((lang) => {
 if (!texts[lang] || !global.translations[lang]) return;
 Object.assign(global.translations[lang], texts[lang]);
 });
 if (typeof global.setLanguage === 'function' && global.currentLang) {
 global.setLanguage(global.currentLang);
 }
 }

 function esc(s) {
 return String(s ?? '')
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .replace(/"/g, '&quot;');
 }

 function resolveImage(p, prefix) {
 let img = (p.image || '').trim();
 if (img && !/^https?:\/\//i.test(img) && !img.startsWith(prefix) && !img.startsWith('/')) {
 if (img.startsWith('images/')) img = prefix + img;
 else if (img.startsWith('../images/')) img = img;
 else img = prefix + 'images/' + img.replace(/^.*\//, '');
 }
 if (!img) {
 img =
 'data:image/svg+xml,' +
 encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
 '<rect fill="%23111111" width="400" height="400"/>' +
 '<text x="200" y="205" text-anchor="middle" fill="%23555555" font-family="system-ui,sans-serif" font-size="14">Attitude</text>' +
 '</svg>'
 );
 }
 return img;
 }

 function buildColorSwatches(colors) {
 if (!colors || !colors.length) return '';
 const swatches = colors
 .map((c, ci) => {
 const hex = colorHex(c);
 const light = ['#f2f2f2', '#e8e4dc', '#a8a8a8', '#c4b09a', '#c9a227'].includes(hex);
 return `<button type="button" class="color-swatch${ci === 0 ? ' is-active' : ''}${light ? ' is-light' : ''}" data-color="${esc(c)}" title="${esc(c)}" style="--swatch:${hex}" aria-label="${esc(c)}" aria-pressed="${ci === 0 ? 'true' : 'false'}"></button>`;
 })
 .join('');
 return `<div class="color-swatches" role="listbox" aria-label="Cor">${swatches}</div>`;
 }

 function productCardHTML(p, pathPrefix, lang) {
 const prefix = pathPrefix != null ? pathPrefix : '';
 const name = lang === 'en' ? p.name_en || p.name_pt : p.name_pt || p.name_en;
 const desc = lang === 'en' ? p.desc_en || p.desc_pt : p.desc_pt || p.desc_en;
 const img = resolveImage(p, prefix);
 const sizes = p.sizes && p.sizes.length ? p.sizes : ['Único'];
 const sizeOpts = sizes
 .map((s, si) => `<option value="${esc(s)}"${si === 0 ? ' selected' : ''}>${esc(s)}</option>`)
 .join('');
 const colors = p.colors && p.colors.length ? p.colors : [];
 const colorSelect = colors.length
 ? `<select class="product-color" aria-label="Cor" hidden>${colors
 .map(
 (c, ci) =>
 `<option value="${esc(c)}"${ci === 0 ? ' selected' : ''}>${esc(c)}</option>`
 )
 .join('')}</select>`
 : `<select class="product-color" aria-label="Cor" hidden><option value="">·</option></select>`;
 const swatches = buildColorSwatches(colors);
 const priceFmt = (Number(p.price) || 0).toLocaleString('pt-AO');
 const cat = p.category || inferCategory(p);
 const searchBlob = [p.name_pt, p.name_en, p.desc_pt, p.desc_en, p.id]
 .filter(Boolean)
 .join(' ')
 .toLowerCase();

 return `
 <article class="product-card" data-id="${esc(p.id)}" data-name-pt="${esc(p.name_pt || '')}" data-name-en="${esc(p.name_en || '')}" data-price="${Number(p.price) || 0}" data-category="${esc(cat)}" data-search="${esc(searchBlob)}">
 <div class="product-img-wrap">
 <img src="${esc(img)}" alt="${esc(name)}" loading="lazy" decoding="async" width="400" height="400">
 <button type="button" class="product-quick-btn" data-quick="${esc(p.id)}" aria-label="Vista rápida">
 <span data-i18n="loja.quick">Vista rápida</span>
 </button>
 </div>
 <div class="product-body">
 <h3 class="product-name">${esc(name)}</h3>
 <p class="product-desc">${esc(desc || '')}</p>
 <p class="product-price">${priceFmt} <span>Kz</span></p>
 ${swatches}
 <div class="product-meta">
 <label class="size-label" data-i18n="loja.size">Tamanho</label>
 <select class="product-size" aria-label="Tamanho">${sizeOpts}</select>
 ${colorSelect}
 <label class="qty-label" data-i18n="loja.qty">Qtd</label>
 <div class="qty-stepper" role="group" aria-label="Quantidade">
 <button type="button" class="qty-btn qty-minus" aria-label="Diminuir">−</button>
 <input type="number" class="product-qty" min="1" max="99" value="1" readonly inputmode="numeric" aria-label="Quantidade">
 <button type="button" class="qty-btn qty-plus" aria-label="Aumentar">+</button>
 </div>
 </div>
 <button type="button" class="product-add btn-outline-thin" data-i18n="loja.add">Adicionar</button>
 </div>
 </article>`;
 }

 /**
 * Render product cards into #productsGrid.
 * @param {Array} products
 * @param {string} pathPrefix
 * @param {{ append?: boolean }} opts
 */
 function renderProductGrid(products, pathPrefix, opts) {
 const grid = document.getElementById('productsGrid');
 if (!grid || !Array.isArray(products)) return;

 const lang = global.currentLang || document.documentElement.lang || 'pt';
 const html = products.map((p) => productCardHTML(p, pathPrefix, lang)).join('');

 if (opts && opts.append) {
 grid.insertAdjacentHTML('beforeend', html);
 } else {
 grid.innerHTML = html || '';
 }

 // Apply i18n only inside the grid. Never call full setLanguage here:
 // ARCShop patches setLanguage to re-render the grid → infinite recursion
 // and a dead store (add-to-cart, colour swatches, qty steppers never bind).
 const dict =
 (global.translations && global.translations[lang]) ||
 (typeof translations !== 'undefined' && translations[lang]) ||
 null;
 if (dict) {
 grid.querySelectorAll('[data-i18n]').forEach((el) => {
 const key = el.getAttribute('data-i18n');
 if (key && dict[key] !== undefined) el.innerHTML = dict[key];
 });
 grid.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
 const key = el.getAttribute('data-i18n-placeholder');
 if (key && dict[key] !== undefined) el.placeholder = dict[key];
 });
 }

 grid.dispatchEvent(new CustomEvent('arc:products-rendered'));
 }

 function suppCatLabel(cat, lang) {
 const map = global.SUPP_CATEGORY_LABELS || {};
 const row = map[cat];
 if (!row) return cat || '';
 return row[lang] || row.pt || row.en || cat;
 }

 function supplementCardHTML(s, lang) {
 const name = (lang === 'en' ? s.name_en || s.name_pt : s.name_pt || s.name_en) || s.id;
 const desc = (lang === 'en' ? s.desc_en || s.desc_pt : s.desc_pt || s.desc_en) || '';
 const cat = suppCatLabel(s.category, lang);
 const img = (s.image || '').trim();
 const visual = img
 ? '<div class="supp-visual"><img class="supp-photo" src="' +
 esc(resolveSiteUrl(img)) +
 '" alt="' +
 esc(name) +
 '" loading="lazy"></div>'
 : '<div class="supp-visual" aria-hidden="true"><div class="supp-jar"><div class="supp-jar-lid"></div><div class="supp-jar-body"></div></div></div>';
 const priceTbd =
 (global.translations &&
 global.translations[lang] &&
 global.translations[lang]['supp.priceTbd']) ||
 (lang === 'en' ? 'Price soon' : 'Preço em breve');
 return (
 '<article class="supp-card">' +
 visual +
 '<div class="supp-body">' +
 (cat ? '<p class="supp-cat">' + esc(cat) + '</p>' : '') +
 '<h3 class="supp-name">' +
 esc(name) +
 '</h3>' +
 (desc ? '<p class="supp-desc">' + esc(desc) + '</p>' : '') +
 '<p class="supp-price-tbd">' +
 esc(priceTbd) +
 '</p>' +
 '</div></article>'
 );
 }

 function renderSupplementsGrid(list, opts) {
 const grid = document.getElementById((opts && opts.gridId) || 'suppGrid');
 if (!grid) return;
 const lang = global.currentLang || document.documentElement.lang || 'pt';
 let items = (list || []).filter((s) => s && s.active !== false);
 if (!items.length) {
 items = (global.DEFAULT_SUPPLEMENTS || []).filter((s) => s && s.active !== false);
 }
 items = items.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
 grid.innerHTML =
 items.map((s) => supplementCardHTML(s, lang)).join('') ||
 '<p style="grid-column:1/-1;color:var(--muted,#888);padding:2rem 0;text-align:center;">Em breve.</p>';
 if (typeof global.setLanguage === 'function' && global.currentLang) {
 global.setLanguage(global.currentLang);
 }
 }


 function ensureLightbox() {
 let lb = document.getElementById('arcLightbox');
 if (lb) return lb;
 lb = document.createElement('div');
 lb.id = 'arcLightbox';
 lb.className = 'arc-lightbox';
 lb.setAttribute('hidden', '');
 lb.innerHTML =
 '<button type="button" class="arc-lightbox-close" aria-label="Fechar">&times;</button>' +
 '<button type="button" class="arc-lightbox-prev" aria-label="Anterior">&#10094;</button>' +
 '<button type="button" class="arc-lightbox-next" aria-label="Seguinte">&#10095;</button>' +
 '<img class="arc-lightbox-img" src="" alt="">' +
 '<p class="arc-lightbox-counter"></p>';
 document.body.appendChild(lb);
 let urls = [];
 let idx = 0;
 function show(i) {
 if (!urls.length) return;
 idx = (i + urls.length) % urls.length;
 const img = lb.querySelector('.arc-lightbox-img');
 const counter = lb.querySelector('.arc-lightbox-counter');
 img.src = urls[idx];
 if (counter) counter.textContent = idx + 1 + ' / ' + urls.length;
 }
 function open(list, start) {
 urls = list || [];
 lb.removeAttribute('hidden');
 document.body.style.overflow = 'hidden';
 show(start || 0);
 }
 function close() {
 lb.setAttribute('hidden', '');
 document.body.style.overflow = '';
 }
 lb.querySelector('.arc-lightbox-close').addEventListener('click', close);
 lb.querySelector('.arc-lightbox-prev').addEventListener('click', function () {
 show(idx - 1);
 });
 lb.querySelector('.arc-lightbox-next').addEventListener('click', function () {
 show(idx + 1);
 });
 lb.addEventListener('click', function (e) {
 if (e.target === lb) close();
 });
 document.addEventListener('keydown', function (e) {
 if (lb.hasAttribute('hidden')) return;
 if (e.key === 'Escape') close();
 if (e.key === 'ArrowLeft') show(idx - 1);
 if (e.key === 'ArrowRight') show(idx + 1);
 });

 // Touch swipe (horizontal) for mobile gallery
 let lbStartX = 0;
 let lbStartY = 0;
 let lbDragging = false;
 let lbAxis = null;
 lb.addEventListener('touchstart', function (e) {
 if (lb.hasAttribute('hidden') || !e.touches[0]) return;
 lbStartX = e.touches[0].clientX;
 lbStartY = e.touches[0].clientY;
 lbDragging = true;
 lbAxis = null;
 }, { passive: true });
 lb.addEventListener('touchmove', function (e) {
 if (!lbDragging || !e.touches[0]) return;
 const dx = e.touches[0].clientX - lbStartX;
 const dy = e.touches[0].clientY - lbStartY;
 if (lbAxis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
 lbAxis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
 }
 if (lbAxis === 'h' && e.cancelable) e.preventDefault();
 }, { passive: false });
 lb.addEventListener('touchend', function (e) {
 if (!lbDragging) return;
 lbDragging = false;
 if (lbAxis !== 'h' || !e.changedTouches[0]) return;
 const diff = lbStartX - e.changedTouches[0].clientX;
 if (Math.abs(diff) > 40) {
 if (diff > 0) show(idx + 1);
 else show(idx - 1);
 }
 lbAxis = null;
 }, { passive: true });

 lb._open = open;
 return lb;
 }

 function renderEventGallery(urls, container, opts) {
 if (!container) return;
 opts = opts || {};
 const alt = opts.alt || 'Evento';
 const list = (urls || []).filter(Boolean).slice(0, 100);
 if (!list.length) {
 if (opts.emptyMessage) {
 container.hidden = false;
 container.innerHTML =
 '<p class="event-gallery-empty">' + esc(opts.emptyMessage) + '</p>';
 return;
 }
 const fallback = global.DEFAULT_EVENT_GALLERY || [];
 if (fallback.length && !opts.noFallback) {
 return renderEventGallery(fallback, container, opts);
 }
 container.innerHTML = '';
 container.hidden = true;
 return;
 }
 container.hidden = false;
 const resolved = list.map(function (url) {
 return resolveSiteUrl(url);
 });
 const patterns = ['tall', '', '', 'wide', '', ''];
 container.innerHTML = resolved
 .map(function (src, i) {
 const cls = patterns[i % patterns.length];
 return (
 '<button type="button" class="gallery-item' +
 (cls ? ' ' + cls : '') +
 ' reveal visible" data-gallery-idx="' +
 i +
 '" aria-label="' +
 esc(alt) +
 ' ' +
 (i + 1) +
 '"><img src="' +
 esc(src) +
 '" alt="' +
 esc(alt) +
 '" loading="lazy" decoding="async"></button>'
 );
 })
 .join('');
 const lb = ensureLightbox();
 container.querySelectorAll('[data-gallery-idx]').forEach(function (btn) {
 btn.addEventListener('click', function () {
 lb._open(resolved, parseInt(btn.getAttribute('data-gallery-idx'), 10) || 0);
 });
 });
 }

 function openLightbox(urls, startIndex) {
 const lb = ensureLightbox();
 if (lb && typeof lb._open === 'function') {
 lb._open(urls || [], startIndex || 0);
 }
 }

 global.ARCCatalog = {
 loadCatalog,
 applySiteImages,
 renderEventGallery,
 openLightbox,
 applyTexts,
 renderProductGrid,
 renderSupplementsGrid,
 productCardHTML,
 inferCategory,
 colorHex,
 CATEGORY_META,
 esc,
 };
})(typeof window !== 'undefined' ? window : globalThis);
