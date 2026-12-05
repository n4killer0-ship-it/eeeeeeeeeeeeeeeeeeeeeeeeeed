/* ===== FXR iOS — ثيم «زجاج الشفق»: الرئيسية + حسابي + المنتجات + الإشعار المنبثق ===== */
(function () {
  if (window.__fxIOS) return; window.__fxIOS = true;
  var H = document.documentElement;
  /* 2) المنتجات (من متجر سلة) */
  var STORE = '855037217', PAY = 'https://fxxr-store.com/ar/payment/p', CK = 'fxShop6';
  var PKG = ['1249359841', '552199191'];
  var SNAP = ['719210863', '703517182', '993603223', '1954080050', '451601276', '492165119'];
  var TIGER = ['1043306794', '275516734', '1008094008', '442350786'];
  var FALLBACK = [
    { id: '1249359841', name: 'تطبيقات بلس للآيفون · الباقة الملكية', price: 99, old: 169 },
    { id: '552199191', name: 'تطبيقات بلس للآيفون · الباقة الفضية', price: 49, old: 80, thumbnail: 'https://cdn.files.salla.network/products/855037217/54023480-bb73-4a36-862f-60ef6f06d1eb-standard.webp' },
    { id: '719210863', name: 'كود سناب بلس · يوم', price: 14 }, { id: '703517182', name: 'كود سناب بلس · أسبوع', price: 24 },
    { id: '993603223', name: 'كود سناب بلس · شهر', price: 49 }, { id: '1954080050', name: 'كود سناب بلس · 3 شهور', price: 99 },
    { id: '451601276', name: 'كود سناب بلس · 6 شهور', price: 149 }, { id: '492165119', name: 'كود سناب بلس · سنة', price: 199 },
    { id: '1043306794', name: 'شهر', price: 29 }, { id: '275516734', name: '3 شهور', price: 49 },
    { id: '1008094008', name: '6 شهور', price: 69 }, { id: '442350786', name: 'سنة', price: 99 }
  ];
  var DAYS = { 'يوم': 1, 'أسبوع': 7, 'شهر': 30, '3 شهور': 90, '6 شهور': 180, 'سنة': 365 };
  var PRODS = null, loading = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return String(Math.round(n * 100) / 100); }
  function num(v) { if (v && typeof v === 'object') v = v.amount; v = parseFloat(v); return isNaN(v) ? 0 : v; }
  function norm(p) {
    var price = num(p.price), reg = num(p.regular_price), sale = num(p.sale_price);
    if (sale && sale < price) price = sale;
    price = Math.round(price * 100) / 100; reg = Math.round(reg * 100) / 100;
    return { id: String(p.id), name: p.name || '', price: price || num(p.old) || 0, old: Math.max(reg, num(p.old)) > price ? Math.max(reg, num(p.old)) : 0,
      img: (p.image && p.image.url) || (p.thumbnail) || '', desc: p.description || '', out: p.is_out_of_stock === true || p.status === 'out' || p.is_available === false, url: PAY + p.id };
  }
  function load() {
    if (PRODS) return Promise.resolve(PRODS);
    if (loading) return loading;
    try { var c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c && Date.now() - c.t < 600000 && c.d && c.d.length) { PRODS = c.d; return Promise.resolve(PRODS); } } catch (e) {}
    loading = fetch('https://api.salla.dev/store/v1/products?per_page=60', { headers: { 'Store-Identifier': STORE, 'Accept-Language': 'ar' } })
      .then(function (r) { return r.json(); })
      .then(function (j) { var d = (j && j.data || []).map(norm); if (!d.length) throw 0; FALLBACK.forEach(function (f) { if (!d.some(function (x) { return x.id === f.id; })) d.push(norm(f)); }); PRODS = d; try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} return d; })
      .catch(function () { PRODS = FALLBACK.map(norm); return PRODS; });
    return loading;
  }
  function label(p) {
    var n = p.name;
    if (SNAP.indexOf(p.id) >= 0) return { t: 'سناب بلس', s: n.replace(/^.*·\s*/, ''), d: DAYS[n.replace(/^.*·\s*/, '')] };
    if (TIGER.indexOf(p.id) >= 0) return { t: 'تايقر TV', s: n, d: DAYS[n] };
    if (PKG.indexOf(p.id) >= 0) { var k = n.replace(/^.*·\s*/, ''); return { t: k, s: 'تطبيقات بلس للآيفون', d: 365 }; }
    var parts = n.split('·'); return { t: parts[parts.length - 1].trim(), s: parts.length > 1 ? parts[0].trim() : '', d: 0 };
  }
  function P(id) { return (PRODS || []).filter(function (x) { return x.id === id; })[0]; }
  function pick(ids) { return ids.map(P).filter(Boolean); }
  function pill(p) { return p.out ? '<span class="fx-pill off">نفدت</span>' : '<span class="fx-pill">' + fmt(p.price) + '<small>ر.س</small></span>'; }
  function head(t, s, i) { return '<div class="fx-h fx-in" style="--i:' + (i || 0) + '"><h3>' + t + '</h3>' + (s ? '<span>' + s + '</span>' : '') + '</div>'; }
  /* بطاقة باقة */
  function pkCard(id, cls, name, count, i) {
    var p = P(id) || {};
    return '<div class="fx-pk ' + cls + ' fx-tap fx-in" style="--i:' + (i || 0) + '" data-fsp="' + id + '">' +
      '<div class="ey">' + name + '</div><div class="lb">نسخة</div><div class="nm">' + count + '<small>تطبيق</small></div>' +
      '<div class="bt">' + (p.price ? (p.out ? '<span class="pr">نفدت</span>' : '<span class="pr">' + fmt(p.price) + '<small>ر.س</small></span>') : '<span class="pr fx-sk" style="width:74px"></span>') +
      (p.old && !p.out ? '<span class="od">' + fmt(p.old) + '</span>' : '') + '<span class="yr">اشتراك سنة</span></div></div>';
  }
  function pkCards() { return pkCard('1249359841', 'royal', 'الباقة الملكية', '11,000', 1) + pkCard('552199191', 'silver', 'الباقة الفضية', '5,000', 2); }
  /* صفحة المنتجات */
  function durBox(title, sub, ids, i) {
    var list = pick(ids); if (!list.length) return '';
    var best = null, bv = 1e9;
    list.forEach(function (p) { var d = label(p).d; if (d && p.price && !p.out && p.price / d < bv) { bv = p.price / d; best = p.id; } });
    var tiles = list.map(function (p) {
      var L = label(p);
      return '<div class="fx-d fx-tap' + (p.id === best ? ' best' : '') + (p.out ? ' off' : '') + '" data-fsp="' + p.id + '">' + (p.id === best ? '<em>أوفر قيمة</em>' : '') +
        '<b>' + esc(L.s) + '</b><strong>' + (p.out ? 'نفدت' : fmt(p.price) + '<small>ر.س</small>') + '</strong>' +
        (p.old && !p.out ? '<s>' + fmt(p.old) + '</s>' : (L.d > 1 && p.price && !p.out ? '<i>' + fmt(p.price / L.d) + ' ر.س يومياً</i>' : '')) + '</div>';
    }).join('');
    return '<div class="fx-box fx-in" style="--i:' + i + '"><div class="fx-dur">' + tiles + '</div><p class="fx-bn">' + sub + '</p></div>';
  }
  function listRow(p) {
    var L = label(p);
    return '<div class="fx-app fx-tap" data-fsp="' + p.id + '"><img class="fx-ic" src="' + esc(p.img) + '" alt="" loading="lazy"><div class="fx-tx"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small></div>' + pill(p) + '</div>';
  }
  function shopHTML() {
    var used = PKG.concat(SNAP, TIGER), other = PRODS.filter(function (p) { return used.indexOf(p.id) < 0; });
    return '<div class="fx-chips"><span class="fx-chip on" data-go="fx-s1">الباقات</span><span class="fx-chip" data-go="fx-s2">سناب بلس</span><span class="fx-chip" data-go="fx-s3">تايقر TV</span>' + (other.length ? '<span class="fx-chip" data-go="fx-s4">أخرى</span>' : '') + '</div>' +
      '<div id="fx-s1">' + head('باقات تطبيقات البلس', 'اشتراك سنة', 0) + '<div class="fx-pkgrid">' + pkCards() + '</div></div>' +
      '<div id="fx-s2">' + head('سناب بلس', 'اختر المدة', 3) + durBox('سناب بلس', 'يوصلك الكود فور الدفع', SNAP, 4) + '</div>' +
      '<div id="fx-s3">' + head('تايقر TV', 'اختر المدة', 5) + durBox('تايقر TV', 'قنوات ومباريات وأفلام · تفعيل فوري', TIGER, 6) + '</div>' +
      (other.length ? '<div id="fx-s4">' + head('منتجات أخرى', '', 7) + '<div class="fx-list fx-in" style="--i:8">' + other.map(listRow).join('') + '</div></div>' : '') +
      '<p class="fx-note">الدفع يفتح في سفاري عن طريق متجرنا في سلة،<br>ويوصلك الكود بعد الدفع مباشرة.</p>';
  }
  function chipsWire(box, pc) {
    var chips = box.querySelectorAll('.fx-chip'), tick = false;
    function sync() {
      tick = false; var on = null, base = pc.getBoundingClientRect().top + 90;
      [].forEach.call(chips, function (c) { var s = document.getElementById(c.getAttribute('data-go')); if (s && s.getBoundingClientRect().top <= base) on = c; });
      on = on || chips[0];
      [].forEach.call(chips, function (c) { c.classList.toggle('on', c === on); });
    }
    pc.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(sync); } }, { passive: true });
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.fx-chip'); if (!c) return;
      var s = document.getElementById(c.getAttribute('data-go')); if (!s) return;
      pc.scrollTo({ top: pc.scrollTop + s.getBoundingClientRect().top - pc.getBoundingClientRect().top - 50, behavior: 'smooth' });
    });
  }


  /* ===== إعدادات اللوحة (تنكتب من «استوديو تطبيق المتجر» في اللوحة) ===== */
  var DEF = {
    colors: { c1: '#2F7BFF', c2: '#41B7FD', c3: '#5B4BFF', bg: '#060A16' }, anim: 1, speed: 'normal', dots: 1,
    pkgs: [['الملكية', '11,000'], ['الفضية', '5,000']],
    secs: [
      { t: 'التطبيقات الرائجة', s: 'الأكثر تحميلاً', apps: ['Snap FXR | سناب بمزايا فكسر الحصرية', 'TikTok LRD | حفظ الفيديو بدون علامة مائية', 'YouTube DLEasy | تنزيل الفيديوهات وبدون إعلانات', 'INSTA BEEGRAM | وضع الشبح وتحميل بجودة عالية', 'Locket LRD | رفع الصور من ألبوم الكاميرا', 'YouTube LRD | تشغيل في الخلفية وبدون إعلانات'] },
      { t: 'أدوات أخرى', s: '', apps: ['TikTok DLEasy | تنزيل الفيديوهات بدون علامة مائية', 'Instagram DLEasy | تنزيل الصور والفيديوهات والستوري', 'Twitter DLEasy | تنزيل الفيديوهات من العام والخاص', 'كملنا - Kammelna | لعب بلا حدود وبدون إعلانات', 'نمبر بوك السعودية | اكتشف الأرقام والأسماء بسهولة', 'X NeoFreeBird | نسخة معدلة من BHTwitter', 'WhatsApp Messenger | إخفاء متصل الآن والكتابة', 'Aloha VPN | لتصفح المواقع المحجوبة'] },
      { t: 'أفلام', s: '', apps: ['FlixHub Ultimate | الأفلام والمسلسلات بدون إعلانات', 'Wide | المسلسلات والأفلام بدون إعلانات', 'Flicstools | الأفلام والمسلسلات بدون إعلانات'] }
    ],
    latest: 1, popup: { on: 0 }
  };
  var CFG = window.FXR_APPCFG || {};
  function C(k) { return CFG[k] != null ? CFG[k] : DEF[k]; }

  function applyLook() {
    var c = C('colors') || {}, s = H.style;
    if (c.c1) s.setProperty('--fx-c1', c.c1); if (c.c2) s.setProperty('--fx-c2', c.c2);
    if (c.c3) s.setProperty('--fx-c3', c.c3); if (c.bg) s.setProperty('--fx-bgc', c.bg);
    s.setProperty('--fx-spd', { slow: 1.7, normal: 1, fast: .55 }[C('speed')] || 1);
    if (!document.getElementById('fx-aurora') && document.body) {
      var a = document.createElement('div'); a.id = 'fx-aurora'; a.setAttribute('aria-hidden', 'true');
      a.innerHTML = '<i class="a1"></i><i class="a2"></i><i class="a3"></i><i class="a4"></i><b></b>';
      if (!+C('anim')) a.classList.add('still'); if (!+C('dots')) a.classList.add('nodots');
      document.body.insertBefore(a, document.body.firstChild);
    }
  }

  /* ===== بيانات المتجر من التطبيق نفسه ===== */
  function pageData() { try { return JSON.parse(document.querySelector('[data-page]').getAttribute('data-page')); } catch (e) { return null; } }
  var AUTH = null, APPDATA = null;
  function auth() { if (!AUTH) { var d = pageData(); AUTH = d && d.props && d.props.auth; APPDATA = d && d.props && d.props.app; } return AUTH || {}; }
  function vueApp() { var el = document.getElementById('app'); if (el && el.__vue_app__) return el.__vue_app__; var all = document.querySelectorAll('body > *'); for (var i = 0; i < all.length; i++) if (all[i].__vue_app__) return all[i].__vue_app__; return null; }
  function store(n) { var a = vueApp(), p = a && a.config.globalProperties.$pinia; return p && p._s.get(n); }
  function val(x) { return x && typeof x === 'object' && 'value' in x ? x.value : x; }
  function hubBase() { var p = location.pathname, i = p.indexOf('/subscribers-hub'); return (i >= 0 ? p.slice(0, i) : '/ar') + '/subscribers-hub'; }
  function goPath(p) { location.href = hubBase() + p; }
  function tab(i) { var t = document.querySelectorAll('.tabbar a, .toolbar-bottom a'); if (t[i]) t[i].click(); }
  var TOAST;
  function toast(m) {
    if (!TOAST) { TOAST = document.createElement('div'); TOAST.id = 'fx-toast'; TOAST.setAttribute('role', 'status'); document.body.appendChild(TOAST); }
    TOAST.textContent = m; TOAST.classList.add('show'); clearTimeout(TOAST.t); TOAST.t = setTimeout(function () { TOAST.classList.remove('show'); }, 2600);
  }
  function pkgInfo() {
    var A = auth(), n = (A.package && A.package.name) || '', cnt = '';
    (C('pkgs') || []).forEach(function (p) { if (p && p[0] && n.indexOf(p[0]) >= 0) cnt = p[1]; });
    return { name: n, cnt: cnt, exp: !!A.isExpired };
  }
  function who() { var D = auth().device || {}; return (D.ownerName || D.name || '').trim(); }
  function initials(s) { var w = String(s || '').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean); if (!w.length) return 'ف'; return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
  var I = {
    crown: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD27A" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',
    search: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    dup: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A8DEFF" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    phone: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#7CF0C0" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    id: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="12" height="16" rx="3"/><path d="M5 7v12a2 2 0 0 0 2 2h9"/></svg>',
    box: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#C9A2FF" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
    grp: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.8-3.5 3.2-5 6-5s5.2 1.5 6 5M15 15.5c2.6-.4 4.6.9 5.5 3.5"/></svg>',
    copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
  };

  /* ===== التطبيقات: البحث بالاسم + التثبيت + التكرار ===== */
  var AK = 'fxApps4', AC = null, APPS = {};
  function acache() { if (!AC) { try { AC = JSON.parse(localStorage.getItem(AK) || '{}'); } catch (e) { AC = {}; } } return AC; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  /* تنسيق الوصف: عناوين ✦ ونقاط • وخط عريض ** وكل نقطة بسطر */
  function descText(h) {
    var t = String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]+>/g, '');
    var x = document.createElement('textarea'); x.innerHTML = t; t = x.value.replace(/\r/g, '').replace(/\u00a0/g, ' ');
    t = t.replace(/[ \t]*([•✦●▪◆])[ \t]*/g, '\n$1 ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    return t.trim().slice(0, 4000);
  }
  function descHTML(t) {
    return String(t || '').split('\n').map(function (l) {
      l = l.trim(); if (!l) return '';
      var h = esc(l).replace(/\*\*\s*(.+?)\s*\*\*/g, '<b>$1</b>').replace(/\*\*/g, '');
      if (/^✦/.test(l)) return '<div class="dh">' + h.replace(/^✦\s*/, '') + '</div>';
      if (/^[•●▪◆]/.test(l)) return '<div class="dl"><i></i><span>' + h.replace(/^[•●▪◆]\s*/, '') + '</span></div>';
      return '<p>' + h + '</p>';
    }).join('');
  }
  function firstLine(t) { var L = String(t || '').split('\n').map(function (l) { return l.replace(/\*\*/g, '').replace(/^[•✦●▪◆]\s*/, '').trim(); }).filter(Boolean); return L[1] && /:$/.test(L[0]) ? L[1] : (L[0] || ''); }
  function dateAr(iso) {
    var d = new Date(iso); if (isNaN(d)) return null;
    var days = Math.floor((Date.now() - d.getTime()) / 864e5), rel = days <= 0 ? 'اليوم' : days === 1 ? 'أمس' : days === 2 ? 'قبل يومين' : days < 11 ? 'قبل ' + days + ' أيام' : days < 30 ? 'قبل ' + days + ' يوم' : '';
    var full; try { full = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { full = d.toISOString().slice(0, 10); }
    var sh; try { sh = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }); } catch (e) { sh = full; }
    return { full: full, short: sh, rel: rel };
  }
  function short(a) { return { u: a.uuid, n: a.name, i: a.image, s: a.rowSize, b: a.bundle, v: a.version, z: a.size, up: a.updatedAt || a.updated_at || '', d: descText(a.description), t: Date.now() }; }
  function findApp(name) {
    var c = acache()[name]; if (c && Date.now() - c.t < 6 * 3600e3) return Promise.resolve(c);
    if (!window.axios || !window.route) return Promise.resolve(null);
    return window.axios.get(window.route('subscriber.iapps.search'), { params: { filter: { name: name }, perPage: 8 } }).then(function (r) {
      var arr = (r.data && r.data.response && r.data.response.data) || []; if (!arr.length) return null;
      var low = name.toLowerCase(), hit = arr.filter(function (a) { return (a.name || '').toLowerCase() === low; })[0] || arr[0];
      var s = short(hit); acache()[name] = s; try { localStorage.setItem(AK, JSON.stringify(AC)); } catch (e) {} return s;
    }).catch(function () { return null; });
  }
  function rowHTML(a, desc) {
    APPS[a.u] = a;
    return '<div class="fx-ar" data-u="' + esc(a.u) + '"><img class="fx-ai" src="' + esc(a.i) + '" alt="" loading="lazy"><div class="fx-at"><b>' + esc(a.n) + '</b><small>' + esc(desc || firstLine(a.d)) + '</small></div>' +
      '<button type="button" class="fx-dup" data-act="dup" aria-label="تكرار ' + esc(a.n) + '">' + I.dup + '</button><button type="button" class="fx-ins" data-act="ins">تثبيت</button></div>';
  }
  function skRows(n) { var h = ''; for (var i = 0; i < n; i++) h += '<div class="fx-ar sk"><span class="fx-ai"></span><div class="fx-at"><b>.</b><small>.</small></div></div>'; return h; }
  function install(a, btn) {
    var go = function () {
      var pr = store('processingIapp');
      if (!pr || !pr.downloadIapp) { toast('ما قدرت أبدأ التثبيت، جرّب من صفحة التطبيقات'); return; }
      pr.downloadIapp({ uuid: a.u, size: a.s, name: a.n });
      if (btn) watch(a, btn, pr);
    };
    var vip = store('vipApps');
    if (vip && vip.fetchFor) Promise.resolve(vip.fetchFor([a.u])).then(function () {
      if (vip.isLocked && vip.isLocked(a.u)) { if (btn) { btn.textContent = 'حصري'; btn.classList.add('lock'); } toast('هذا التطبيق متاح في باقة أعلى'); return; }
      go();
    }, go); else go();
  }
  function watch(a, btn, pr) {
    btn.classList.add('on'); btn.textContent = '0%'; var n = 0;
    var t = setInterval(function () {
      var cur = val(pr.getIappUuid && pr.getIappUuid()), p = val(pr.getIappPercentage && pr.getIappPercentage());
      if (cur === a.u) { btn.textContent = (p || 0) + '%'; }
      else if (++n > 1) { clearInterval(t); btn.classList.remove('on'); btn.textContent = 'تثبيت'; }
    }, 700);
  }
  function dlg(html) {
    var D = document.getElementById('fx-dlg');
    if (!D) {
      D = document.createElement('div'); D.id = 'fx-dlg'; document.body.appendChild(D);
      D.addEventListener('click', function (e) { if (e.target.classList.contains('sh-bg') || e.target.closest('.sh-x')) dlgClose(); });
    }
    D.innerHTML = '<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true">' + html + '</div>';
    D.classList.add('open'); H.classList.add('fx-sheet-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { D.classList.add('show'); }); });
    return D;
  }
  function dlgClose() { var D = document.getElementById('fx-dlg'); if (!D) return; D.classList.remove('show'); H.classList.remove('fx-sheet-lock'); setTimeout(function () { if (!D.classList.contains('show')) D.classList.remove('open'); }, 480); }
  function duplicate(a) {
    var r = function () { return Math.floor(100 * Math.random()); };
    var D = dlg('<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><img class="sh-ic" src="' + esc(a.i) + '" alt=""><div class="sh-nm"><b>تكرار التطبيق</b><small>' + esc(a.n) + '</small></div></div></div>' +
      '<div class="sh-bd"><p style="margin:0 0 14px;font-size:13.5px;color:var(--fx-ink2)">نسخة ثانية من التطبيق باسم ومعرّف مختلف، تقدر تثبّتها جنب الأصلية.</p>' +
      '<label class="fx-fld"><span>الاسم</span><input name="name" value="' + esc(a.n + r()) + '"></label>' +
      '<label class="fx-fld"><span>المعرّف (Bundle)</span><input name="bundle" dir="ltr" value="' + esc((a.b || '') + r()) + '"></label>' +
      '<label class="fx-fld"><span>الإصدار</span><input name="version" dir="ltr" value="' + esc(a.v || '') + '"></label></div>' +
      '<div class="sh-ft"><button type="button" class="sh-pay" data-go>تكرار</button></div>');
    D.querySelector('[data-go]').addEventListener('click', function () {
      var b = this; if (b.disabled) return; b.disabled = true; b.textContent = 'جاري التكرار…';
      var f = {}; [].forEach.call(D.querySelectorAll('input'), function (x) { f[x.name] = x.value.trim(); });
      window.axios.post(window.route('subscriber.iapps.duplicate', { iapp: a.u }), f).then(function () {
        dlgClose(); toast('تم تكرار التطبيق ✓ تلقاه في «تطبيقاتي»');
      }).catch(function (e) {
        var m = e && e.response && e.response.data && e.response.data.message; b.disabled = false; b.textContent = 'تكرار'; toast(m || 'ما تم التكرار، جرّب مرة ثانية');
      });
    });
  }
  function details(a) {
    var U = a.up ? dateAr(a.up) : null;
    var D = dlg('<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><img class="sh-ic" src="' + esc(a.i) + '" alt=""><div class="sh-nm"><b>' + esc(a.n) + '</b><small>' + (U ? 'آخر تحديث ' + esc(U.rel || U.full) : esc(a.v ? 'الإصدار ' + a.v : '')) + '</small></div></div></div>' +
      '<div class="sh-bd"><div class="sh-info"><div><small>آخر تحديث</small><b>' + esc(U ? U.short : '—') + '</b></div><div><small>الإصدار</small><b dir="ltr">' + esc(a.v || '—') + '</b></div><div><small>الحجم</small><b dir="ltr">' + esc(a.z || '—') + '</b></div></div>' +
      (U ? '<p class="sh-upd">آخر تحديث للتطبيق: ' + esc(U.full) + '</p>' : '') +
      (a.d ? '<div class="sh-desc fx-desc">' + descHTML(a.d) + '</div>' : '') + '</div>' +
      '<div class="sh-ft" style="display:flex;gap:10px"><button type="button" class="sh-pay" data-i>تثبيت</button><button type="button" class="sh-pay" data-d style="background:rgba(255,255,255,.12);color:#fff!important">تكرار</button></div>');
    D.querySelector('[data-i]').addEventListener('click', function () { dlgClose(); install(a, document.querySelector('.fx-ar[data-u="' + a.u + '"] .fx-ins')); });
    D.querySelector('[data-d]').addEventListener('click', function () { setTimeout(function () { duplicate(a); }, 60); });
  }
  document.addEventListener('click', function (e) {
    var row = e.target.closest && e.target.closest('.fx-homel .fx-ar[data-u]'); if (!row) return;
    var a = APPS[row.getAttribute('data-u')]; if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var b = e.target.closest('[data-act]');
    if (b && b.getAttribute('data-act') === 'ins') { if (!b.classList.contains('on')) install(a, b); }
    else if (b) duplicate(a);
    else details(a);
  }, true);

  /* ===== الرئيسية ===== */
  function topHTML() {
    var k = pkgInfo();
    return '<div id="fx-top"><button type="button" class="fx-av" data-tab="3" aria-label="حسابي">' + esc(initials(who())) + '</button>' +
      (k.name ? '<div class="fx-pkc' + (k.exp ? ' exp' : '') + '">' + I.crown + '<div><b>' + esc(k.name) + '</b><small>' + (k.exp ? 'الاشتراك منتهي' : (k.cnt ? esc(k.cnt) + ' تطبيق' : 'اشتراكك فعّال')) + '</small></div><i aria-hidden="true"></i></div>' : '') +
      '<button type="button" class="fx-sr" data-tab="1" aria-label="بحث">' + I.search + '</button></div>';
  }
  function fillSec(box, sec) {
    var items = (sec.apps || []).map(function (l) { var p = String(l).split('|'); return { n: p[0].trim(), d: (p[1] || '').trim() }; }).filter(function (x) { return x.n; });
    Promise.all(items.map(function (x) { return findApp(x.n).then(function (a) { return a ? rowHTML(a, x.d) : ''; }); })).then(function (rows) {
      var h = rows.join('');
      if (h) box.innerHTML = h; else { box.style.display = 'none'; if (box.previousElementSibling) box.previousElementSibling.style.display = 'none'; }
    });
  }
  function mountHome() {
    if (!/\/subscribers-hub\/home/.test(location.pathname)) return;
    var pc = pageContent(); if (!pc || pc.querySelector('#fx-home')) return;
    var title = pc.querySelector('.iappcloud-page-title'), ban = pc.querySelector('.banners-section');
    var top = document.createElement('div'); top.id = 'fx-home';
    top.innerHTML = topHTML() + '<h1 class="fx-ttl">اكتشف</h1>';
    if (title) { title.style.display = 'none'; pc.insertBefore(top, title.nextSibling); } else pc.insertBefore(top, pc.firstChild);
    var box = document.createElement('div'); box.id = 'fx-home-list'; box.className = 'fx-homel';
    var after = ban || top; after.parentNode.insertBefore(box, after.nextSibling);
    [].forEach.call(pc.querySelectorAll('.iappcloud-block-title'), function (t) { t.style.display = 'none'; var n = t.nextElementSibling; if (n && n.classList.contains('list')) n.style.display = 'none'; });
    var h = '', secs = C('secs') || [];
    secs.forEach(function (s, i) { if (!s || !(s.apps || []).length) return; h += '<div class="fx-sh2 fx-in" style="--i:' + i + '"><h3>' + esc(s.t || '') + '</h3><span>' + esc(s.s || '') + '</span></div><div class="fx-gl fx-in" style="--i:' + i + '" data-sec="' + i + '">' + skRows(Math.min(3, s.apps.length)) + '</div>'; });
    var d = pageData(), lat = +C('latest') && d && d.props && d.props.lastAddedIapps;
    if (lat && lat.length) h += '<div class="fx-sh2"><h3>أحدث التطبيقات</h3><span>انضافت جديد</span></div><div class="fx-gl">' + lat.slice(0, 6).map(function (a) { return rowHTML(short(a)); }).join('') + '</div>';
    box.innerHTML = h;
    [].forEach.call(box.querySelectorAll('[data-sec]'), function (el) { fillSec(el, secs[+el.getAttribute('data-sec')]); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tab]'); if (b && b.closest('#fx-home,#fx-prof,.fx-homel')) { e.preventDefault(); tab(+b.getAttribute('data-tab')); } }, true);

  /* ===== حسابي ===== */
  function copyTxt(t) {
    var ok = function () { toast('تم النسخ ✓'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { fb(); }); else fb();
    function fb() { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) {} x.remove(); }
  }
  function lk(ic, bg, t, s, attr) { return '<a href="#" class="fx-lk" ' + attr + '><span class="ic" style="background:' + bg + '">' + ic + '</span><div><b>' + t + '</b><small>' + s + '</small></div>' + I.chev + '</a>'; }
  function mountProf() {
    if (!/\/subscribers-hub\/more/.test(location.pathname)) return;
    var pc = pageContent(); if (!pc || pc.querySelector('#fx-prof')) return;
    var A = auth(), D = A.device || {}, k = pkgInfo(), nm = who();
    var title = pc.querySelector('.iappcloud-page-title > span'); if (title) title.textContent = 'حسابي';
    var kids = [].slice.call(pc.children), nat = { list: null, block: null };
    kids.forEach(function (c) { if (!nat.list && c.classList.contains('list')) nat.list = c; else if (!nat.block && c.classList.contains('block') && /تطبيقاتي|منتجاتي/.test(c.textContent)) nat.block = c; });
    if (nat.list) nat.list.style.display = 'none'; if (nat.block) nat.block.style.display = 'none';
    var cm = (APPDATA && APPDATA.contactMethods) || [];
    var box = document.createElement('div'); box.id = 'fx-prof';
    box.innerHTML =
      '<div class="fx-pc fx-in"><div class="fx-ph"><span class="fx-av" aria-hidden="true">' + esc(initials(nm)) + '</span><div><b>' + esc(nm || 'مشترك فكسر') + '</b>' +
      '<span class="fx-badge' + (A.isExpired ? ' bad' : '') + '">' + (A.isExpired ? 'الاشتراك منتهي' : 'اشتراك فعّال') + '</span></div></div>' +
      (D.ownerPhone ? '<div class="fx-kv"><span class="ic">' + I.phone + '</span><div><small>رقم الجوال</small><b class="ltr">' + esc(D.ownerPhone) + '</b></div></div>' : '') +
      (D.udid ? '<div class="fx-kv"><span class="ic">' + I.id + '</span><div><small>UDID</small><b class="ltr">' + esc(D.udid) + '</b></div><button type="button" class="fx-cp" data-copy="' + esc(D.udid) + '" aria-label="نسخ UDID">' + I.copy + '</button></div>' : '') +
      (k.name ? '<div class="fx-kv"><span class="ic">' + I.box + '</span><div><small>الباقة</small><b>' + esc(k.name) + (k.cnt ? ' · ' + esc(k.cnt) + ' تطبيق' : '') + '</b></div></div>' : '') +
      (A.profile && A.profile.name ? '<div class="fx-kv"><span class="ic">' + I.grp + '</span><div><small>المجموعة</small><b>' + esc(A.profile.name) + '</b></div></div>' : '') +
      '</div>' +
      '<div class="fx-sh2"><h3>المنتجات الرقمية والمدفوعات</h3></div><div class="fx-gl">' +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" aria-hidden="true"><path d="M4 6v12M7 6v12M10 6v12M13 6v12M16 6v12M19 6v12"/></svg>', 'rgba(65,183,253,.14)', 'منتجاتي الرقمية', 'الأكواد اللي اشتريتها', 'data-path="/cards/my-codes"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D6DDEA" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M10 12h5M10 16h5"/></svg>', 'rgba(255,255,255,.08)', 'مدفوعاتي', 'سجل المدفوعات', 'data-path="/payments"') +
      '</div><div class="fx-sh2"><h3>التطبيقات</h3></div><div class="fx-gl">' +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="#FF5A6E" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 16.4 12 21 12 21z"/></svg>', 'rgba(255,90,110,.14)', 'التطبيقات المفضلة', 'التطبيقات اللي حفظتها', 'data-path="/iapps/favourite"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7CF0C0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', 'rgba(75,227,163,.14)', 'التطبيقات المثبتة', 'كل اللي ثبّته على جوالك', 'data-path="/iapps/installed"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9A2FF" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>', 'rgba(150,110,255,.16)', 'تطبيقاتي', 'المكررة واللي رفعتها، ورفع ملف IPA', 'data-native="تطبيقاتي"') +
      '</div>' +
      (cm.length ? '<div class="fx-sh2"><h3>تواصل معنا</h3></div><div class="fx-soc">' + cm.slice(0, 4).map(function (c) {
        var u = String(c.prefix || '') + String(c.value || ''); if (!/^https?:|^tel:|^mailto:/.test(u)) u = 'https://' + u.replace(/^\/+/, '');
        return '<a href="' + esc(u) + '" target="_blank" rel="noopener" class="external">' + (c.icon ? '<img src="' + esc(c.icon) + '" alt="">' : '') + '<span>' + esc(c.name || '') + '</span></a>';
      }).join('') + '</div>' : '') +
      '<div class="fx-sh2"><h3>التفضيلات</h3></div>';
    var title2 = pc.querySelector('.iappcloud-page-title');
    pc.insertBefore(box, title2 ? title2.nextSibling : pc.firstChild);
    box.__nat = nat;
    var bt = [].filter.call(pc.querySelectorAll('.block-title'), function (b) { return /التفضيلات/.test(b.textContent); })[0]; if (bt) bt.style.display = 'none';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#fx-prof [data-copy], #fx-prof [data-path], #fx-prof [data-native]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-copy')) return copyTxt(t.getAttribute('data-copy'));
    if (t.hasAttribute('data-path')) return goPath(t.getAttribute('data-path'));
    var box = document.getElementById('fx-prof'), blk = box && box.__nat && box.__nat.block, word = t.getAttribute('data-native');
    var it = blk && [].filter.call(blk.querySelectorAll('.item-content, a, li'), function (x) { return x.textContent.trim().indexOf(word) === 0 || (x.querySelector && x.querySelector('.item-title') && x.querySelector('.item-title').textContent.trim() === word); }).pop();
    if (it) { blk.style.display = ''; it.click(); setTimeout(function () { blk.style.display = 'none'; }, 50); } else toast('افتحها من قائمة التطبيقات');
  }, true);

  /* ===== الإشعار المنبثق ===== */
  function showPop() {
    var P = C('popup') || {}; if (!+P.on || !P.id || document.getElementById('fx-pop')) return;
    var seen = {}; try { seen = JSON.parse(localStorage.getItem('fxPop') || '{}'); } catch (e) {}
    var last = seen[P.id], now = Date.now();
    if (last && (P.freq || 'once') === 'once') return;
    if (last && P.freq === 'daily' && now - last < 864e5) return;
    try { if (P.freq === 'always' && sessionStorage.getItem('fxPopS' + P.id)) return; } catch (e) {}
    var link = String(P.link || '').trim(); if (link && !/^https?:\/\//.test(link)) link = '';
    var el = document.createElement('div'); el.id = 'fx-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="bg"></div><div class="bx"><button type="button" class="x" aria-label="إغلاق">✕</button>' +
      (P.img ? '<img src="' + esc(P.img) + '" alt="">' : '') + '<div class="in">' + (P.title ? '<h3>' + esc(P.title) + '</h3>' : '') + (P.text ? '<p>' + esc(P.text) + '</p>' : '') +
      '<div class="ac">' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener" class="external">' + esc(P.btn || 'افتح') + '</a>' : '') + '<button type="button" class="cl">' + (link ? 'لاحقاً' : 'تمام') + '</button></div></div></div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('show'); }); });
    function done() { seen[P.id] = Date.now(); try { localStorage.setItem('fxPop', JSON.stringify(seen)); sessionStorage.setItem('fxPopS' + P.id, '1'); } catch (e) {} el.classList.remove('show'); setTimeout(function () { el.remove(); }, 380); }
    el.addEventListener('click', function (e) { if (e.target.classList.contains('bg') || e.target.closest('.x,.cl') || e.target.closest('.ac a')) done(); });
  }

  /* ===== تسمية «المزيد» ← «حسابي» ===== */
  function relabel() {
    var t = document.querySelectorAll('.tabbar a, .toolbar-bottom a'); if (t.length < 4) return;
    var a = t[3], lab = a.querySelector('.tabbar-label') || [].filter.call(a.querySelectorAll('span'), function (s) { return !s.children.length && /المزيد/.test(s.textContent); })[0];
    if (lab && /المزيد/.test(lab.textContent)) lab.textContent = 'حسابي';
  }
  /* نافذة المنتج + الشراء في سفاري */
  var SH = null;
  function clean(html) {
    html = String(html || ''); if (!/<(p|br|ul|li|div|h\d)\b/i.test(html)) html = html.replace(/\r?\n/g, '<br>');
    var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    var OK = { P: 1, BR: 1, UL: 1, OL: 1, LI: 1, B: 1, STRONG: 1, EM: 1, H1: 1, H2: 1, H3: 1, H4: 1, SPAN: 1, DIV: 1, IMG: 1 };
    (function walk(n) {
      [].slice.call(n.children).forEach(function (c) {
        if (!OK[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
        var src = c.tagName === 'IMG' ? c.getAttribute('src') : null;
        [].slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
        if (src && /^https:\/\//.test(src)) c.setAttribute('src', src);
        walk(c);
      });
    })(doc.body.firstChild);
    return doc.body.firstChild.innerHTML;
  }
  function openPay(url) {
    var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.className = 'external';
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
  }
  function close() {
    if (!SH || !SH.classList.contains('show')) return;
    var s = SH.querySelector('.sh'); if (s) { s.classList.remove('drag'); s.style.transform = ''; }
    SH.classList.remove('show'); H.classList.remove('fx-sheet-lock');
    setTimeout(function () { if (!SH.classList.contains('show')) SH.classList.remove('open'); }, 480);
  }
  function wireDrag() {
    var s = SH.querySelector('.sh'), hd = SH.querySelector('.sh-hd'), y0 = 0, dy = 0, on = false;
    hd.addEventListener('touchstart', function (e) { on = true; y0 = e.touches[0].clientY; dy = 0; s.classList.add('drag'); }, { passive: true });
    hd.addEventListener('touchmove', function (e) { if (!on) return; dy = Math.max(0, e.touches[0].clientY - y0); s.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    hd.addEventListener('touchend', function () { if (!on) return; on = false; s.classList.remove('drag'); if (dy > 110) close(); else s.style.transform = ''; });
  }
  function openSheet(id) {
    var p = P(id); if (!p) return;
    var L = label(p);
    if (!SH) {
      SH = document.createElement('div'); SH.id = 'fx-sheet'; document.body.appendChild(SH);
      SH.addEventListener('click', function (e) {
        if (e.target.classList.contains('sh-bg') || e.target.closest('.sh-x')) { close(); return; }
        var b = e.target.closest('[data-pay]'); if (b) { e.preventDefault(); openPay(b.getAttribute('data-pay')); }
      });
    }
    var dur = L.d ? (L.d === 365 ? 'سنة' : L.s) : '—';
    SH.setAttribute('data-id', p.id);
    SH.innerHTML = '<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(L.t) + '">' +
      '<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><img class="sh-ic" src="' + esc(p.img) + '" alt=""><div class="sh-nm"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small>' +
      (p.old && p.old > p.price && !p.out ? '<span class="sh-sv">توفّر ' + fmt(p.old - p.price) + ' ر.س</span>' : '') + '</div></div></div>' +
      '<div class="sh-bd"><div class="sh-info"><div><small>السعر</small><b>' + fmt(p.price) + (p.old && !p.out ? '<s>' + fmt(p.old) + '</s>' : '') + '</b></div><div><small>المدة</small><b>' + esc(dur) + '</b></div><div><small>التسليم</small><b>فوري</b></div></div>' +
      '<div class="sh-desc">' + clean(p.full || p.desc) + '</div></div>' +
      '<div class="sh-ft">' + (p.out ? '<span class="sh-pay off">نفدت الكمية</span>' : '<a class="sh-pay external" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-pay="' + esc(p.url) + '">شراء · ' + fmt(p.price) + ' ر.س</a>') +
      '<div class="sh-safe">يفتح الدفع في سفاري بأمان</div></div></div>';
    wireDrag();
    SH.classList.add('open'); H.classList.add('fx-sheet-lock');
    if (!p.full) {
      fetch('https://api.salla.dev/store/v1/products/' + p.id + '/details', { headers: { 'Store-Identifier': STORE, 'Accept-Language': 'ar' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { var h = j && j.data && j.data.description; if (!h) return; p.full = h; var b = SH.querySelector('.sh-desc'); if (b && SH.getAttribute('data-id') === p.id) b.innerHTML = clean(h); })
        .catch(function () {});
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { SH.classList.add('show'); }); });
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#fx-shop [data-fsp], #fx-home [data-fsp]'); if (!r) return;
    e.preventDefault(); e.stopPropagation(); openSheet(r.getAttribute('data-fsp'));
  }, true);

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); dlgClose(); } });

  /* ===== التركيب ===== */
  function pageContent() { var pg = document.querySelector('.page.page-current') || document.querySelector('.page'); return pg && pg.querySelector('.page-content'); }
  function mountShop() {
    if (!/\/subscribers-hub\/cards\/?$/.test(location.pathname)) return;
    var pc = pageContent(); if (!pc || pc.querySelector('#fx-shop')) return;
    var box = document.createElement('div'); box.id = 'fx-shop';
    box.innerHTML = '<div class="fx-wait">جاري تحميل المنتجات…</div>';
    var title = pc.querySelector('.iappcloud-page-title');
    [].forEach.call(pc.children, function (k) { if (k !== title && !k.classList.contains('ptr-preloader')) k.style.display = 'none'; });
    if (title && title.nextSibling) pc.insertBefore(box, title.nextSibling); else pc.appendChild(box);
    load().then(function () { box.innerHTML = shopHTML(); chipsWire(box, pc); });
  }
  var popT = 0;
  function fmtNative() {
    var P = document.querySelectorAll('.popup.modal-in, .sheet-modal.modal-in, .page-current'); 
    [].forEach.call(P, function (p) {
      [].forEach.call(p.querySelectorAll('p, div, span'), function (el) {
        if (el.__fxf || el.closest('.fx-desc,#fx-home,#fx-home-list,#fx-prof,#fx-shop,#fx-dlg,#fx-sheet,#fx-pop')) return;
        if (el.querySelector('div,p,ul,img,button,a,input')) return;
        var t = el.textContent || ''; if (t.length < 40 || !(/\*\*/.test(t) || (t.match(/[•✦]/g) || []).length >= 2)) return;
        el.__fxf = 1; el.classList.add('fx-desc'); el.innerHTML = descHTML(descText(el.innerHTML));
      });
    });
  }
  function run() {
    applyLook(); relabel(); try { fmtNative(); } catch (e) {}
    try { mountHome(); } catch (e) {}
    try { mountShop(); } catch (e) {}
    try { mountProf(); } catch (e) {}
    if (!popT && document.querySelector('.page')) popT = setTimeout(showPop, 900);
  }
  var pend = false;
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; run(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', function () { setTimeout(run, 50); });
  var tries = 0, iv = setInterval(function () { run(); if (++tries > 20) clearInterval(iv); }, 600);
  document.addEventListener('visibilitychange', run);
  run();
})();
