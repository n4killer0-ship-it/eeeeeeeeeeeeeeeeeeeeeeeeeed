/* ===== إضافات فكسر: حسابي + المنتجات من سلة + الإشعار المنبثق + تنسيق الوصف ===== */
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
  function durBox(title, sub, ids, i, cls, tag, desc) {
    var list = pick(ids); if (!list.length) return '';
    var ip = list.filter(function (p) { return p.img; })[0];
    var hd = '<div class="fx-bx-hd">' + (ip ? pimg(ip, 'bx-ic') : '') + '<div><b>' + title + '</b><small>' + (desc || '') + '</small></div>' + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</div>';
    var best = null, bv = 1e9;
    list.forEach(function (p) { var d = label(p).d; if (d && p.price && !p.out && p.price / d < bv) { bv = p.price / d; best = p.id; } });
    var tiles = list.map(function (p) {
      var L = label(p);
      return '<div class="fx-d fx-tap' + (p.id === best ? ' best' : '') + (p.out ? ' off' : '') + '" data-fsp="' + p.id + '">' + (p.id === best ? '<em>أوفر قيمة</em>' : '') +
        '<b>' + esc(L.s) + '</b><strong>' + (p.out ? 'نفدت' : fmt(p.price) + '<small>ر.س</small>') + '</strong>' +
        (p.old && !p.out ? '<s>' + fmt(p.old) + '</s>' : (L.d > 1 && p.price && !p.out ? '<i>' + fmt(p.price / L.d) + ' ر.س يومياً</i>' : '')) + '</div>';
    }).join('');
    return '<div class="fx-box fx-in ' + (cls || '') + '" style="--i:' + i + '">' + hd + '<div class="fx-dur">' + tiles + '</div><p class="fx-bn">' + sub + '</p></div>';
  }
  function listRow(p) {
    var L = label(p);
    return '<div class="fx-app fx-tap" data-fsp="' + p.id + '">' + pimg(p, 'fx-ic') + '<div class="fx-tx"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small></div>' + pill(p) + '</div>';
  }
  function shopHTML() {
    var used = PKG.concat(SNAP, TIGER), other = PRODS.filter(function (p) { return used.indexOf(p.id) < 0; });
    return '<div class="fx-chips"><span class="fx-chip on" data-go="fx-s1">الباقات</span><span class="fx-chip sn" data-go="fx-s2">سناب بلس</span><span class="fx-chip tg" data-go="fx-s3">تايقر TV</span>' + (other.length ? '<span class="fx-chip" data-go="fx-s4">أخرى</span>' : '') + '</div>' +
      '<div id="fx-s1">' + head('باقات تطبيقات البلس', 'اشتراك سنة', 0) + '<div class="fx-pkgrid">' + pkCards() + '</div></div>' +
      '<div id="fx-s2">' + head('سناب بلس', 'اختر المدة', 3) + durBox('سناب بلس', 'يوصلك الكود فور الدفع', SNAP, 4, 'snap', 'كود سناب', 'كود تفعيل سناب شات بلس') + '</div>' +
      '<div id="fx-s3">' + head('تايقر TV', 'اختر المدة', 5) + durBox('تايقر TV', 'تفعيل فوري بعد الدفع', TIGER, 6, 'tiger', 'اشتراك TV', 'قنوات ومباريات وأفلام') + '</div>' +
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

  function applyLook() { return;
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
  function goPath(p, el) {
    var url = hubBase() + p, ap = document.getElementById('app'), va = ap && ap.__vue_app__, IN = va && va.config.globalProperties.$inertia;
    if (el) { el.classList.add('fx-busy'); setTimeout(function () { el.classList.remove('fx-busy'); }, 4000); }
    if (IN && IN.visit) { try { IN.visit(url, { onFinish: function () { if (el) el.classList.remove('fx-busy'); } }); return; } catch (e) {} }
    location.href = url;
  }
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
    if (!iso) return null;
    var raw = String(iso).trim(), d = new Date(raw);
    if (isNaN(d)) d = new Date(raw.replace(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(:\d{2})?).*$/, '$1T$2'));
    if (isNaN(d) && /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}/.test(raw)) { var q = raw.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/); d = new Date(+q[1], q[2] - 1, +q[3]); }
    if (isNaN(d)) return { full: raw, short: raw, rel: raw };
    var days = Math.floor((Date.now() - d.getTime()) / 864e5), rel = days <= 0 ? 'اليوم' : days === 1 ? 'أمس' : days === 2 ? 'قبل يومين' : days < 11 ? 'قبل ' + days + ' أيام' : days < 30 ? 'قبل ' + days + ' يوم' : '';
    var full; try { full = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { full = d.toISOString().slice(0, 10); }
    var sh; try { sh = d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' }); } catch (e) { sh = full; }
    return { full: full, short: sh, rel: rel };
  }
  function short(a) { return { u: a.uuid, n: a.name, i: a.image, s: a.rowSize, b: a.bundle, v: a.version, z: a.size, up: a.updatedAt || a.updated_at || a.lastUpdate || a.last_update || a.updated || '', d: descText(a.description), t: Date.now() }; }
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
    return '<div class="fx-ar" data-u="' + esc(a.u) + '"><img class="fx-ai" src="' + esc(a.i) + '" alt="" loading="lazy"><div class="fx-at"><b>' + esc(a.n) + '</b><small>' + esc(desc || firstLine(a.d)) + '</small>' + (function () { var U = a.up ? dateAr(a.up) : null; return U ? '<i class="fx-up">آخر تحديث: ' + esc(U.rel || U.short) + '</i>' : ''; })() + '</div>' +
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
      window.axios.post(window.route('subscriber.iapps.duplicate', { iapp: a.u }), f).then(function (res) {
        b.textContent = 'تم التكرار ✓ يتجهز للتثبيت…';
        var got = res && res.data && res.data.response; got = got && got.uuid ? got : null;
        (got ? Promise.resolve(got) : findCustom(f)).then(function (c) {
          if (!c) { dlgClose(); toast('تم التكرار ✓ ثبّته من «تطبيقاتي»'); return; }
          installCustom({ uuid: c.uuid, name: c.name || f.name, size: c.size }, b, function () { dlgClose(); });
        });
      }).catch(function (e) {
        var m = e && e.response && e.response.data && e.response.data.message; b.disabled = false; b.textContent = 'تكرار'; toast(m || 'ما تم التكرار، جرّب مرة ثانية');
      });
    });
  }
  /* التطبيقات المكررة والمرفوعة (custom) */
  function customList(n) {
    return window.axios.get(window.route('subscriber.iapps.custom.index', { page: 1, perPage: n || 30 })).then(function (r) {
      return (r.data && r.data.response && r.data.response.data) || [];
    });
  }
  function findCustom(f) {
    var tries = 0;
    return new Promise(function (ok) {
      (function look() {
        customList(15).then(function (arr) {
          var hit = arr.filter(function (c) { return f.bundle && c.bundle === f.bundle; })[0] || arr.filter(function (c) { return c.name === f.name; })[0];
          if (hit || ++tries > 3) ok(hit || null); else setTimeout(look, 1200);
        }).catch(function () { if (++tries > 3) ok(null); else setTimeout(look, 1200); });
      })();
    });
  }
  var CUSTOM_BUSY = null;
  function installCustom(c, btn, done) {
    var reset = function (t) { if (btn) { btn.disabled = false; btn.textContent = t || 'تثبيت'; } };
    if (!window.IappcloudChannel) { reset(); if (done) done(); toast('التثبيت يشتغل من داخل تطبيق فكسر'); return; }
    var sig = window.iappSigning, cur = sig && sig.getIappUuid && val(sig.getIappUuid());
    if (CUSTOM_BUSY || cur) { reset(); toast('فيه تطبيق يتجهز الحين، انتظر يخلص وبعدين ثبّت'); return; }
    CUSTOM_BUSY = c.uuid;
    var t0 = Date.now(), sz = parseFloat(c.size) || 10;
    if (btn) { btn.disabled = true; btn.textContent = 'يتجهز للتثبيت 0%'; }
    var tick = setInterval(function () { if (btn) btn.textContent = 'يتجهز للتثبيت ' + Math.min(99, Math.round((Date.now() - t0) / 1000 / (0.8 * sz) * 100)) + '%'; }, 700);
    var A = auth();
    window.axios.post(window.route('api.subscriber.iapps.custom.install', { customIapp: c.uuid, subscriptionUuid: A.uuid })).then(function (r) {
      var u = r && r.data && r.data.response && r.data.response.plistURL;
      clearInterval(tick); CUSTOM_BUSY = null;
      if (!u) throw 0;
      reset('تثبيت'); if (done) done();
      toast('وافق على «تثبيت» في الرسالة');
      window.location.href = 'itms-services://?action=download-manifest&url=' + encodeURIComponent(u);
    }).catch(function () { clearInterval(tick); CUSTOM_BUSY = null; reset('جرّب مرة ثانية'); toast('ما قدرت أجهز التطبيق، جرّب مرة ثانية'); });
  }
  function myAppsSheet() {
    var D = dlg('<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><div class="sh-nm"><b>تطبيقاتي</b><small>التطبيقات المكررة واللي رفعتها</small></div></div></div>' +
      '<div class="sh-bd"><div class="fx-homel fx-lst fx-my">' + skRows(3) + '</div></div>' +
      '<div class="sh-ft"><button type="button" class="sh-pay" data-up style="background:rgba(255,255,255,.12);color:#fff!important">رفع تطبيق (ملف IPA أو رابط)</button></div>');
    var box = D.querySelector('.fx-my'), L = {};
    D.querySelector('[data-up]').addEventListener('click', function () { dlgClose(); setTimeout(function () { openNative('تطبيقاتي'); }, 380); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ci]'); if (!b || b.disabled) return;
      var c = L[b.getAttribute('data-ci')]; if (c) installCustom(c, b);
    });
    customList(50).then(function (arr) {
      if (!arr.length) { box.innerHTML = '<div class="fx-empty">ما عندك تطبيقات مكررة أو مرفوعة للحين. كرر أي تطبيق من زر التكرار جنب «تثبيت».</div>'; return; }
      box.innerHTML = arr.map(function (c) {
        L[c.uuid] = c;
        return '<div class="fx-ar"><img class="fx-ai" src="' + esc(c.image || '/default-app-icon.png') + '" alt="" loading="lazy"><div class="fx-at"><b>' + esc(c.name) + '</b><small dir="ltr" style="text-align:right">' + esc(c.bundle || '') + '</small>' +
          '<i class="fx-up">' + esc([c.version ? 'v' + c.version : '', c.size || ''].filter(Boolean).join(' · ')) + '</i></div><button type="button" class="fx-ins" data-ci="' + esc(c.uuid) + '">تثبيت</button></div>';
      }).join('');
    }).catch(function () { box.innerHTML = '<div class="fx-empty">ما قدرت أجيب تطبيقاتك، جرّب مرة ثانية.</div>'; });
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
  /* ===== بحث مباشر داخل نافذة (بدون التنقل لصفحة التطبيقات) ===== */
  var SQ = { t: null, n: 0 };
  function searchSheet(q0) {
    var D = dlg('<div class="sh-hd"><div class="sh-grab"></div>' +
      '<form class="fx-sq" role="search" action="#"><span aria-hidden="true">' + I.search + '</span><input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ابحث عن تطبيق أو لعبة..." aria-label="ابحث عن تطبيق أو لعبة"><button type="button" class="fx-sq-x">إلغاء</button></form></div>' +
      '<div class="sh-bd"><div class="fx-homel fx-lst fx-sres"><div class="fx-empty">اكتب اسم التطبيق أو اللعبة</div></div></div>');
    D.querySelector('.sh').classList.add('fx-srch');
    var inp = D.querySelector('.fx-sq input'), box = D.querySelector('.fx-sres');
    try { inp.focus(); } catch (e) {}
    D.querySelector('.fx-sq-x').addEventListener('click', dlgClose);
    D.querySelector('.fx-sq').addEventListener('submit', function (e) { e.preventDefault(); try { inp.blur(); } catch (x) {} go(true); });
    inp.addEventListener('input', function () { clearTimeout(SQ.t); SQ.t = setTimeout(go, 280); });
    function go(now) {
      var q = inp.value.trim(), my = ++SQ.n;
      if (q.length < 2) { box.innerHTML = '<div class="fx-empty">اكتب اسم التطبيق أو اللعبة</div>'; return; }
      if (!box.querySelector('.fx-ar')) box.innerHTML = skRows(4);
      window.axios.get(window.route('subscriber.iapps.search'), { params: { filter: { name: q }, perPage: 30 } }).then(function (r) {
        if (my !== SQ.n) return;
        var arr = (r.data && r.data.response && r.data.response.data) || [];
        if (!arr.length) { box.innerHTML = '<div class="fx-empty">ما لقيت «' + esc(q) + '»، جرّب اسم ثاني أو بالإنجليزي.</div>'; return; }
        box.innerHTML = arr.map(function (a) { var s = short(a); acache()[s.n] = s; return rowHTML(s); }).join('');
      }).catch(function () { if (my === SQ.n) box.innerHTML = '<div class="fx-empty">ما قدرت أبحث الحين، جرّب مرة ثانية.</div>'; });
    }
    if (q0) { inp.value = q0; go(true); }
  }
  window.__fxSearch = searchSheet;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-search], .mx-nx-s'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); searchSheet();
  }, true);
  /* فتح وصف التطبيق مباشرة (يستخدمه قسم التطبيقات المميزة) */
  window.__fxDetails = function (name) {
    return findApp(name).then(function (a) { if (!a) return false; details(a); return true; });
  };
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
      '<button type="button" class="fx-sr" data-search="1" aria-label="بحث">' + I.search + '</button></div>';
  }
  function fillSec(box, sec) {
    var items = (sec.apps || []).map(function (l) { var p = String(l).split('|'); return { n: p[0].trim(), d: (p[1] || '').trim() }; }).filter(function (x) { return x.n; });
    Promise.all(items.map(function (x) { return findApp(x.n).then(function (a) { return a ? rowHTML(a, x.d) : ''; }); })).then(function (rows) {
      var h = rows.join('');
      if (h) box.innerHTML = h; else { box.style.setProperty('display', 'none', 'important'); if (box.previousElementSibling) box.previousElementSibling.style.setProperty('display', 'none', 'important'); }
    });
  }
  function mountHome() { return;
    if (!/\/subscribers-hub\/home/.test(location.pathname)) return;
    var pc = pageContent(); if (!pc || pc.querySelector('#fx-home')) return;
    var title = pc.querySelector('.iappcloud-page-title'), ban = pc.querySelector('.banners-section');
    var top = document.createElement('div'); top.id = 'fx-home';
    top.innerHTML = topHTML() + '<h1 class="fx-ttl">اكتشف</h1>';
    if (title) { title.style.setProperty('display', 'none', 'important'); pc.insertBefore(top, title.nextSibling); } else pc.insertBefore(top, pc.firstChild);
    var box = document.createElement('div'); box.id = 'fx-home-list'; box.className = 'fx-homel';
    var after = ban || top; after.parentNode.insertBefore(box, after.nextSibling);
    [].forEach.call(pc.querySelectorAll('.iappcloud-block-title'), function (t) { t.style.setProperty('display', 'none', 'important'); var n = t.nextElementSibling; if (n && n.classList.contains('list')) n.style.setProperty('display', 'none', 'important'); });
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

  /* المفضلة والمدفوعات: ما لها نافذة أصلية في صفحة حسابي، فنعرضها في نافذة من الثيم */
  function listSheet(kind) {
    var fav = kind === 'favourite', ttl = fav ? 'التطبيقات المفضلة' : 'مدفوعاتي';
    var D = dlg('<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><div class="sh-nm"><b>' + ttl + '</b><small>' + (fav ? 'اضغط التطبيق تشوف وصفه' : 'سجل عمليات الدفع') + '</small></div></div></div>' +
      '<div class="sh-bd"><div class="fx-homel fx-lst">' + skRows(4) + '</div></div>');
    var box = D.querySelector('.fx-lst');
    var url = hubBase() + (fav ? '/iapps/favourite' : '/payments');
    window.axios.get(url, { params: { page: 1, perPage: 50 } }).then(function (r) {
      var arr = (r.data && r.data.response && r.data.response.data) || [];
      if (!arr.length) { box.innerHTML = '<div class="fx-empty">' + (fav ? 'ما عندك تطبيقات مفضلة للحين. اضغط القلب في صفحة أي تطبيق عشان تحفظه هنا.' : 'ما فيه مدفوعات مسجلة على اشتراكك.') + '</div>'; return; }
      if (fav) { box.innerHTML = arr.map(function (a) { return rowHTML(short(a)); }).join(''); return; }
      box.innerHTML = arr.map(function (p) {
        var nm = (p.package && p.package.name) || (p.card && p.card.name) || p.title || p.description || p.note || ('عملية ' + String(p.uuid || p.id || '').slice(-6));
        var am = p.amount != null ? p.amount : p.total != null ? p.total : p.price;
        var cur = p.currencySymbol || p.currency || 'ر.س';
        var st = p.statusDescription || p.statusLabel || p.status || '';
        var dt = dateAr(p.createdAt || p.created_at || p.date); 
        return '<div class="fx-pay"><div><b>' + esc(nm) + '</b><small>' + esc([dt ? dt.full : '', p.gateway || p.method || ''].filter(Boolean).join(' · ')) + '</small></div>' +
          '<div class="fx-pay-r">' + (am != null ? '<b>' + esc(String(am)) + ' <i>' + esc(String(cur)) + '</i></b>' : '') + (st ? '<span>' + esc(String(st)) + '</span>' : '') + '</div></div>';
      }).join('');
    }).catch(function () { box.innerHTML = '<div class="fx-empty">ما قدرت أجيب البيانات، جرّب مرة ثانية.</div>'; });
  }
  function mountProf() {
    if (!/\/subscribers-hub\/more/.test(location.pathname)) return;
    var pc = pageContent(); if (!pc || pc.querySelector('#fx-prof')) return;
    var A = auth(), D = A.device || {}, k = pkgInfo(), nm = who();
    var title = pc.querySelector('.iappcloud-page-title > span'); if (title) title.textContent = 'حسابي';
    var kids = [].slice.call(pc.children), nat = { list: null, block: null };
    kids.forEach(function (c) { if (!nat.list && c.classList.contains('list')) nat.list = c; else if (!nat.block && c.classList.contains('block') && /تطبيقاتي|منتجاتي/.test(c.textContent)) nat.block = c; });
    if (nat.list) nat.list.style.setProperty('display', 'none', 'important'); if (nat.block) nat.block.style.setProperty('display', 'none', 'important');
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
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" aria-hidden="true"><path d="M4 6v12M7 6v12M10 6v12M13 6v12M16 6v12M19 6v12"/></svg>', 'rgba(65,183,253,.14)', 'منتجاتي الرقمية', 'الأكواد اللي اشتريتها', 'data-native="منتجاتي الرقمية"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D6DDEA" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M10 12h5M10 16h5"/></svg>', 'rgba(255,255,255,.08)', 'مدفوعاتي', 'سجل المدفوعات', 'data-list="payments"') +
      '</div><div class="fx-sh2"><h3>التطبيقات</h3></div><div class="fx-gl">' +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="#FF5A6E" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 16.4 12 21 12 21z"/></svg>', 'rgba(255,90,110,.14)', 'التطبيقات المفضلة', 'التطبيقات اللي حفظتها', 'data-list="favourite"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7CF0C0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', 'rgba(75,227,163,.14)', 'التطبيقات المثبتة', 'كل اللي ثبّته على جوالك', 'data-native="التطبيقات المثبتة"') +
      lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9A2FF" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>', 'rgba(150,110,255,.16)', 'تطبيقاتي', 'المكررة واللي رفعتها، ورفع ملف IPA', 'data-my="1"') +
      '</div>' +
      (updUrl() ? '<div class="fx-sh2"><h3>تطبيق المتجر</h3></div><div class="fx-gl">' +
        lk('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7CD4FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/></svg>', 'rgba(65,183,253,.14)', 'تحديث تطبيق المتجر', 'ثبّت آخر نسخة فوق الحالية بدون ما تحذفها', 'data-upd="1"') + '</div>' : '') +
      (cm.length ? '<div class="fx-sh2"><h3>تواصل معنا</h3></div><div class="fx-soc">' + cm.slice(0, 4).map(function (c) {
        var u = /^(https?:|tel:|mailto:)/.test(String(c.value || '')) ? String(c.value) : String(c.prefix || '') + String(c.value || ''); if (!/^https?:|^tel:|^mailto:/.test(u)) u = 'https://' + u.replace(/^\/+/, '');
        var ic = String(c.icon || ''), m = /src=["']([^"']+)["']/.exec(ic), src = m ? m[1] : (/^(https?:\/\/|\/)[^<\s]+$/.test(ic) ? ic : '');
        return '<a href="' + esc(u) + '" target="_blank" rel="noopener" class="external">' + (src ? '<img src="' + esc(src) + '" alt="">' : '') + '<span>' + esc(c.name || '') + '</span></a>';
      }).join('') + '</div>' : '') +
      '<div class="fx-sh2"><h3>التفضيلات</h3></div>';
    var title2 = pc.querySelector('.iappcloud-page-title');
    pc.insertBefore(box, title2 ? title2.nextSibling : pc.firstChild);
    box.__nat = nat;
    var bt = [].filter.call(pc.querySelectorAll('.block-title'), function (b) { return /التفضيلات/.test(b.textContent); })[0]; if (bt) bt.style.setProperty('display', 'none', 'important');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#fx-prof [data-copy], #fx-prof [data-path], #fx-prof [data-native], #fx-prof [data-upd], #fx-prof [data-list], #fx-prof [data-my]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-upd')) return doUpdate();
    if (t.hasAttribute('data-copy')) return copyTxt(t.getAttribute('data-copy'));
    if (t.hasAttribute('data-path')) return goPath(t.getAttribute('data-path'), t);
    if (t.hasAttribute('data-list')) return listSheet(t.getAttribute('data-list'));
    if (t.hasAttribute('data-my')) return myAppsSheet();
    openNative(t.getAttribute('data-native'));
  }, true);
  /* يفتح نافذة أصلية من القائمة المخفية، ويطلّعها لجذر التطبيق لو انفتحت داخل القسم المخفي */
  function openNative(word) {
    var box = document.getElementById('fx-prof'), blk = box && box.__nat && box.__nat.block;
    var it = blk && ([].filter.call(blk.querySelectorAll('.item-content'), function (x) { return x.textContent.indexOf(word) >= 0; })[0] || [].filter.call(blk.querySelectorAll('a, li'), function (x) { return x.textContent.indexOf(word) >= 0; }).pop());
    if (!it) { toast('افتحها من قائمة التطبيقات'); return; }
    var root = document.getElementById('framework7-root') || document.querySelector('.framework7-root') || document.body, K = ['position', 'visibility', 'height', 'overflow'];
    blk.style.setProperty('display', 'block', 'important'); blk.style.setProperty('position', 'absolute', 'important'); blk.style.setProperty('visibility', 'hidden', 'important'); blk.style.setProperty('height', '0', 'important'); blk.style.setProperty('overflow', 'hidden', 'important');
    it.click();
    var n = 0;
    (function chk() {
      var p = blk.querySelector('.popup, .sheet-modal');
      if (p) { root.appendChild(p); p.style.visibility = 'visible'; }
      if (!p && ++n < 30) setTimeout(chk, 60);
      else setTimeout(function () { K.forEach(function (k) { blk.style.removeProperty(k); }); blk.style.setProperty('display', 'none', 'important'); }, 120);
    })();
  }

  /* ===== الإشعار المنبثق ===== */
  /* ===== تحديث تطبيق المتجر من الداخل ===== */
  function updUrl() { var A = auth(); return A.uuid ? location.origin + '/dp/' + encodeURIComponent(A.uuid) : ''; }
  function doUpdate() {
    var u = updUrl(); if (!u) { toast('ما قدرت أجيب رابط التحديث'); return; }
    var U = C('upd') || {}; try { if (U.id) { var s = JSON.parse(localStorage.getItem('fxUpd') || '{}'); s[U.id] = Date.now(); localStorage.setItem('fxUpd', JSON.stringify(s)); } } catch (e) { }
    toast('يفتح التحديث… وافق على «تثبيت» في الرسالة');
    var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.className = 'external'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
  }
  function showUpd() {
    var U = C('upd') || {}; if (!+U.on || !U.id || !updUrl() || document.getElementById('fx-pop')) return false;
    var seen = {}; try { seen = JSON.parse(localStorage.getItem('fxUpd') || '{}'); } catch (e) { }
    if (seen[U.id]) return false;
    try { if (sessionStorage.getItem('fxUpdLater' + U.id)) return false; } catch (e) { }
    var el = document.createElement('div'); el.id = 'fx-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="bg"></div><div class="bx"><button type="button" class="x" aria-label="إغلاق">✕</button><div class="in" style="text-align:center">' +
      '<div style="width:64px;height:64px;margin:6px auto 12px;border-radius:20px;display:grid;place-items:center;background:linear-gradient(135deg,#41B7FD,#1d8fe0);box-shadow:0 10px 24px rgba(29,143,224,.5)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/></svg></div>' +
      '<h3>' + esc(U.title || 'تحديث جديد لتطبيق المتجر') + (U.ver ? ' <span style="font-size:13px;color:#7CD4FF">' + esc(U.ver) + '</span>' : '') + '</h3>' +
      (U.note ? '<p style="text-align:right">' + esc(U.note) + '</p>' : '<p>ثبّت النسخة الجديدة فوق الحالية، وبياناتك تبقى زي ما هي.</p>') +
      '<div class="ac"><a href="#" class="go">حدّث الحين</a><button type="button" class="cl">لاحقاً</button></div></div></div>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('show'); }); });
    function done() { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 380); }
    el.addEventListener('click', function (e) {
      if (e.target.closest('.go')) { e.preventDefault(); doUpdate(); done(); return; }
      if (e.target.classList.contains('bg') || e.target.closest('.x,.cl')) { try { sessionStorage.setItem('fxUpdLater' + U.id, '1'); } catch (x) { } done(); }
    });
    return true;
  }
  function showPop() {
    if (showUpd()) return;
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

  /* وصف المنتج داخل التطبيق: نحوّل وصف سلة لعناصر بسيطة بستايل الثيم */
  function pdHTML(h) {
    var d = document.createElement('div'); d.innerHTML = String(h || '');
    [].forEach.call(d.querySelectorAll('script,style,iframe,link'), function (x) { x.remove(); });
    var root = d.querySelector('.font-default') || d, out = [];
    function tx(e) { return (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
    function K(e) { return [].slice.call(e.children); }
    function mark(t) { var c = /^[✔✓]/.test(t) ? ' class="ok"' : /^[✖✗×]/.test(t) ? ' class="no"' : ''; return '<span' + c + '>' + esc(t) + '</span>'; }
    function table(t) {
      var rows = K(t.tBodies && t.tBodies[0] || t).filter(function (r) { return r.tagName === 'TR'; });
      var lines = [].slice.call(t.querySelectorAll('td > div'));
      if (lines.length && lines.every(function (v) { return /^[✓✔]/.test(tx(v)); }))
        return '<ul class="pd-ck">' + lines.map(function (v) { return '<li>' + esc(tx(v).replace(/^[✓✔]\s*/, '')) + '</li>'; }).join('') + '</ul>';
      var cards = rows.length && rows.every(function (r) { return K(r).every(function (td) { var f = td.firstElementChild; return td.children.length === 1 && f && f.children.length >= 2; }); });
      if (cards) {
        var items = []; rows.forEach(function (r) { K(r).forEach(function (td) { items.push(K(td.firstElementChild).map(tx)); }); });
        var st = rows.length === 1 && items.length >= 3;
        return '<div class="' + (st ? 'pd-stats' : 'pd-feat') + '">' + items.map(function (q) { return '<div><i>' + esc(q[0]) + '</i><b>' + esc(q[1] || '') + '</b>' + (q[2] ? '<small>' + esc(q[2]) + '</small>' : '') + '</div>'; }).join('') + '</div>';
      }
      return '<div class="pd-tb">' + rows.map(function (r, i) { return '<div' + (i ? '' : ' class="hd"') + '>' + K(r).map(function (td) { return mark(tx(td)); }).join('') + '</div>'; }).join('') + '</div>';
    }
    function walk(e) {
      var t = tx(e); if (!t) return;
      if (/متجر فكسر بلس الرسمي/.test(t) && t.length < 40) return;
      if (e.tagName === 'TABLE') { out.push(table(e)); return; }
      var k = K(e);
      if (k.length === 1 && k[0].tagName === 'TABLE') { out.push(table(k[0])); return; }
      if (k.length === 2 && k.every(function (x) { return x.tagName === 'SPAN'; }) && !tx(k[0])) { out.push('<div class="pd-h">' + esc(tx(k[1])) + '</div>'); return; }
      var last = k[k.length - 1];
      if (k.length >= 2 && last && last.children.length >= 2 && K(last).every(function (x) { return x.tagName === 'SPAN'; })) {
        var tag = k.length >= 3 ? tx(k[k.length - 2]) : '';
        if (tag) out.push('<p class="pd-lead">' + esc(tag) + '</p>');
        out.push('<div class="pd-chips">' + K(last).map(function (x) { return '<span>' + esc(tx(x)) + '</span>'; }).join('') + '</div>'); return;
      }
      if (k.length >= 2 && k.every(function (x) { return x.tagName === 'DIV' && !x.querySelector('table,div'); })) {
        var ti = tx(k[0]), li = [], ps = [];
        k.slice(1).forEach(function (x) { var v = tx(x); if (!v) return; if (/^[•·\-]/.test(v)) li.push('<li>' + esc(v.replace(/^[•·\-]\s*/, '')) + '</li>'); else ps.push('<p>' + esc(v) + '</p>'); });
        out.push('<div class="pd-note' + (/⚠/.test(ti) ? ' warn' : '') + '"><b>' + esc(ti) + '</b>' + ps.join('') + (li.length ? '<ul>' + li.join('') + '</ul>' : '') + '</div>'); return;
      }
      if (!k.length || k.every(function (x) { return /^(SPAN|B|STRONG|EM|BR|A)$/.test(x.tagName); })) { out.push('<p class="pd-p">' + esc(t) + '</p>'); return; }
      k.forEach(walk);
    }
    K(root).forEach(walk);
    if (!out.length) { var tt = descText(h); return tt ? '<div class="fx-desc">' + descHTML(tt) + '</div>' : ''; }
    return out.join('');
  }
  /* صورة تايقر: نقص شاشة FXR بدل المدة المكتوبة تحتها */
  function pimg(p, cls) {
    if (TIGER.indexOf(p.id) >= 0 && p.img) return '<span class="' + cls + ' fx-tv" style="background-image:url(\'' + esc(p.img).replace(/'/g, '%27') + '\')"></span>';
    return '<img class="' + cls + '" src="' + esc(p.img) + '" alt="" loading="lazy">';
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
    SH.setAttribute('data-id', p.id); SH.classList.remove('snap', 'tiger'); if (SNAP.indexOf(p.id) >= 0) SH.classList.add('snap'); else if (TIGER.indexOf(p.id) >= 0) SH.classList.add('tiger');
    SH.innerHTML = '<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(L.t) + '">' +
      '<div class="sh-hd"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top">' + pimg(p, 'sh-ic') + '<div class="sh-nm"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small>' +
      (p.old && p.old > p.price && !p.out ? '<span class="sh-sv">توفّر ' + fmt(p.old - p.price) + ' ر.س</span>' : '') + '</div></div></div>' +
      '<div class="sh-bd"><div class="sh-info"><div><small>السعر</small><b>' + fmt(p.price) + (p.old && !p.out ? '<s>' + fmt(p.old) + '</s>' : '') + '</b></div><div><small>المدة</small><b>' + esc(dur) + '</b></div><div><small>التسليم</small><b>فوري</b></div></div>' +
      '<div class="sh-desc pd">' + pdHTML(p.full || p.desc) + '</div></div>' +
      '<div class="sh-ft">' + (p.out ? '<span class="sh-pay off">نفدت الكمية</span>' : '<a class="sh-pay external" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-pay="' + esc(p.url) + '">شراء · ' + fmt(p.price) + ' ر.س</a>') +
      '<div class="sh-safe">يفتح الدفع في سفاري بأمان</div></div></div>';
    wireDrag();
    SH.classList.add('open'); H.classList.add('fx-sheet-lock');
    if (!p.full) {
      fetch('https://api.salla.dev/store/v1/products/' + p.id + '/details', { headers: { 'Store-Identifier': STORE, 'Accept-Language': 'ar' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { var h = j && j.data && j.data.description; if (!h) return; p.full = h; var b = SH.querySelector('.sh-desc'); if (b && SH.getAttribute('data-id') === p.id) b.innerHTML = pdHTML(h); })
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
    [].forEach.call(pc.children, function (k) { if (k !== title && !k.classList.contains('ptr-preloader')) k.style.setProperty('display', 'none', 'important'); });
    if (title && title.nextSibling) pc.insertBefore(box, title.nextSibling); else pc.appendChild(box);
    load().then(function () { box.innerHTML = shopHTML(); chipsWire(box, pc); });
  }
  var popT = 0;
  function fmtNative() {
    var P = document.querySelectorAll('.popup.modal-in, .sheet-modal.modal-in'); 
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
  function ours(ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; t = t.nodeType === 1 ? t : t.parentElement; if (!t || !t.closest || !t.closest('#fx-dlg,#fx-toast,#fx-pop,#fx-sheet,.fx-ins,.fx-homel,.mx-fc-b,.mx-toast')) return false; } return true; }
  window.__fxOurs = ours;
  new MutationObserver(function (ms) { if (ours(ms) || pend) return; pend = true; requestAnimationFrame(function () { pend = false; run(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', function () { setTimeout(run, 50); });
  var tries = 0, iv = setInterval(function () { run(); if (++tries > 20) clearInterval(iv); }, 600);
  document.addEventListener('visibilitychange', run);
  run();
})();

/* FXR PLUS — تطبيق المتجر (مبني على مش بلس بهوية فكسر) */
(function(){
if(window.__fxx1)return;window.__fxx1=1;
function logo(full,cls){return '<img class="'+(cls||'')+'" src="/logos/primary.png" alt="FXR" style="width:'+(full?'92px':'110px')+';height:auto">';}
var LOC=(location.pathname.split('/')[1]==='en')?'en':'ar';var AR=LOC==='ar';
function t(a,e){return AR?a:e}
var BASE='/'+LOC+'/subscribers-hub';
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n){try{return Number(n).toLocaleString('en-US')}catch(e){return n}}
var ICO={
 games:'<path d="M6 11h4M8 9v4"/><path d="M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-3.96 3.43L2 14.5A2.5 2.5 0 0 0 6.36 16.2L8 14h8l1.64 2.2A2.5 2.5 0 0 0 22 14.5l-.74-6.07A4 4 0 0 0 17.3 5z"/>',
 social:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.1A8.4 8.4 0 1 1 21 11.5z"/>',
 media:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 photo:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
 crown:'<path d="M2 18l2-11 5 5 3-7 3 7 5-5 2 11z"/><path d="M4 21h16"/>',
 tools:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'
};
function catIcon(n){n=(n||'').toLowerCase();
 if(/لعب|العاب|ألعاب|game/.test(n))return ICO.games;if(/تواصل|اجتماع|إجتماع|social|chat|واتس|whats/.test(n))return ICO.social;
 if(/فيديو|افلام|أفلام|مشاهد|video|movie|tv|بث/.test(n))return ICO.media;if(/موسيق|صوت|music|audio/.test(n))return ICO.music;
 if(/صور|تصوير|كاميرا|photo|camera/.test(n))return ICO.photo;if(/حصري|vip|exclusive|ملكي/.test(n))return ICO.crown;
 if(/مدفوع|paid|premium|بلس|plus/.test(n))return ICO.star;if(/ادوات|أدوات|tool|util|انتاج|إنتاج/.test(n))return ICO.tools;
 if(/تعليم|كتب|قراءة|book|educ/.test(n))return ICO.book;return ICO.grid}
function svg(p,cls){return '<svg viewBox="0 0 24 24"'+(cls?' class="'+cls+'"':'')+'>'+p+'</svg>'}

/* ---------- البيانات ---------- */
function inertiaVersion(){try{return JSON.parse(document.getElementById('app').dataset.page).version}catch(e){return ''}}
function cacheGet(k,ttl){try{var o=JSON.parse(sessionStorage.getItem(k));if(o&&Date.now()-o.t<ttl)return o.v}catch(e){}return null}
function cacheSet(k,v){try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),v:v}))}catch(e){}}
function apiApps(page,per){return fetch(BASE+'/iapps/search?search=&perPage='+(per||100)+'&page='+(page||1),{headers:{'Accept':'application/json','X-Requested-With':'XMLHttpRequest'},credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){return j.response})}
var _pool=null;
function pool(){if(_pool)return _pool;var c=cacheGet('fxx_pool',30*60e3);if(c){_pool=Promise.resolve(c);return _pool}
 _pool=Promise.all([apiApps(1,100),apiApps(2,100),apiApps(3,100)]).then(function(rs){var total=(rs[0].meta&&rs[0].meta.total)||0;var list=[];rs.forEach(function(r){(r.data||[]).forEach(function(a){list.push({u:a.uuid,n:a.name,i:a.image,d:a.downloads||0,v:a.views||0,s:a.rowSize||0,c:(a.categories&&a.categories[0]&&a.categories[0].name)||'',ver:a.version||''})})});var o={total:total,list:list};cacheSet('fxx_pool',o);return o}).catch(function(){_pool=null;return {total:0,list:[]}});return _pool}
function cats(){var c=cacheGet('fxx_cats',60*60e3);if(c)return Promise.resolve(c);
 return fetch(BASE+'/iapps',{headers:{'X-Inertia':'true','X-Inertia-Version':inertiaVersion(),'X-Requested-With':'XMLHttpRequest','Accept':'text/html, application/xhtml+xml'},credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){var l=((j.props&&j.props.featuredCategories)||[]).map(function(x){return {u:x.uuid,n:x.name,k:x.iappsCount||0,img:x.image}});cacheSet('fxx_cats',l);return l}).catch(function(){return []})}

/* ---------- تنبيه صغير ---------- */
var toastEl;function toast(msg,ok){if(!toastEl){toastEl=document.createElement('div');toastEl.className='mx-toast';document.body.appendChild(toastEl)}
 toastEl.className='mx-toast'+(ok?' ok':'');toastEl.innerHTML=(ok?'<i>✓</i>':'<i></i>')+esc(msg);requestAnimationFrame(function(){toastEl.classList.add('show')});clearTimeout(toastEl._t);if(ok)toastEl._t=setTimeout(hideToast,1800)}
function hideToast(){if(toastEl)toastEl.classList.remove('show')}

/* ---------- فتح تفاصيل أي تطبيق (عبر البحث الأصلي للمتجر) ---------- */
var opening=false;
function tabs(){return document.querySelectorAll('.toolbar-bottom .toolbar-inner a:not(.m-hide)')}
function appsTab(){var l=document.querySelectorAll('.toolbar-bottom .toolbar-inner a');for(var i=0;i<l.length;i++){if(/layers|التطبيقات|Apps/i.test(l[i].textContent))return l[i]}return l[1]}
async function openApp(name,inst){if(window.__fxSearch&&name){window.__fxSearch(name);return}if(opening||!name)return;opening=true;toast((inst?t('جاري تجهيز ','Preparing '):t('جاري فتح ','Opening '))+name+'…');
 var norm=function(s){return String(s||'').replace(/\s+/g,' ').trim().toLowerCase()};var want=norm(name);var inp=null,li=null;
 try{appsTab().click();
  for(var i=0;i<75&&!inp;i++){await sleep(200);inp=document.querySelector('.view.tab-active .searchbar input[type=search]')}
  if(!inp)throw 0;var sb=inp.closest('.searchbar');
  inp.dispatchEvent(new FocusEvent('focus'));inp.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));try{inp.focus()}catch(e){}
  for(var w=0;w<20&&sb&&!sb.classList.contains('searchbar-enabled');w++)await sleep(100);
  await sleep(300);var fire=function(v){inp.value=v;inp.dispatchEvent(new InputEvent('input',{bubbles:true,data:v?v.slice(-1):null,inputType:v?'insertText':'deleteContentBackward'}))};
  var setQ=async function(){fire('');await sleep(150);fire(name)};await setQ();
  for(var k=0;k<100&&!li;k++){await sleep(200);if(k===25||k===60)await setQ();
   var ls=[].slice.call(document.querySelectorAll('.view.tab-active .search-result-list li'));var exact=null,part=null;
   for(var m=0;m<ls.length;m++){var im=ls[m].querySelector('img[alt]');var n=norm(im?im.getAttribute('alt'):'');if(n===want){exact=ls[m];break}if(!part&&n&&n.indexOf(want)>=0)part=ls[m]}
   li=exact||(k>20?(part||(ls.length===1?ls[0]:null)):null)}
  if(!li)throw 1;
  try{inp.blur()}catch(e){};var ibt=null;if(inst){for(var z=0;z<20&&!(ibt=li.querySelector('button'));z++)await sleep(150)}(ibt||li.querySelector('.item-content')||li).click();hideToast();if(ibt){for(var q=0;q<30&&!document.querySelector('.dialog.modal-in');q++)await sleep(200);for(var q2=0;q2<600&&document.querySelector('.dialog.modal-in');q2++)await sleep(300)}
  var gone=false;for(var g=0;g<600&&!gone;g++){await sleep(300);gone=!document.querySelector('.popup.modal-in')}
  var cancel=document.querySelector('.view.tab-active .searchbar-disable-button');if(cancel)cancel.click();if(inst){await sleep(300);var ht=document.querySelector('.toolbar a');if(ht)ht.click()}
 }catch(e){if(inp&&inp.value){toast(t('اختر التطبيق من النتائج','Pick the app from the results'))}else{toast(t('جرّب مرة ثانية','Please try again'),true)}}
 opening=false}
window.fxOpenApp=openApp;window.fxDemoProgress=function(h){var b=h&&h.querySelector&&h.querySelector('.iapps-table-list-button .button,.category-iapps-list-button .button');startProg(null,b)};

/* ---------- شاهدتها مؤخرًا ---------- */
function recent(){try{return JSON.parse(localStorage.getItem('fxx_recent'))||[]}catch(e){return []}}
function pushRecent(n,i){if(!n)return;var l=recent().filter(function(x){return x.n!==n});l.unshift({n:n,i:i});l=l.slice(0,12);try{localStorage.setItem('fxx_recent',JSON.stringify(l))}catch(e){}renderRecentAll()}
var lastPopup=null;
function watchPopup(){var p=document.querySelector('.popup.modal-in');if(!p||p===lastPopup)return;lastPopup=p;
 var title=p.querySelector('.navbar .title');var img=p.querySelector('.page-content>.list .item-media img');
 var nameEl=p.querySelector('.page-content>.list .item-title>div>div>div:first-child');var name=(nameEl&&nameEl.textContent.trim())||(title&&title.textContent.trim());
 if(img&&name&&!/تكرار|duplicate/i.test(title?title.textContent:'')){var src=img.getAttribute('src')||'';if(src.indexOf('data:')===0)src=img.getAttribute('data-src')||'';pushRecent(name,src);if(!src||src.indexOf('data:')===0){var fix=function(){var s=img.getAttribute('src')||'';if(s&&s.indexOf('data:')!==0){pushRecent(name,s);img.removeEventListener('load',fix)}};img.addEventListener('load',fix);setTimeout(fix,1500)}}
 if(img&&!p.querySelector('.mx-actions')){var stats=p.querySelector('.divide-x');var host=stats?stats.parentElement:null;if(host){
   var bundleEl=p.querySelector('.page-content>.list .item-title>div>div>div:nth-child(2)');var bundle=bundleEl?bundleEl.textContent.trim():'';
   var a=document.createElement('div');a.className='mx-actions';
   a.innerHTML='<button type="button" data-a="share">'+svg('<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/>')+t('مشاركة','Share')+'</button><button type="button" data-a="copy">'+svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>')+t('نسخ المعرّف','Copy ID')+'</button>';
   host.appendChild(a);
   a.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='share'){var txt=t('حمّل ','Get ')+name+t(' من فكسر بلس ',' on FXR Plus ')+'https://fxr-plus.com';
      if(navigator.share){navigator.share({title:name,text:txt}).catch(function(){})}else{copy(txt);toast(t('تم نسخ رابط المشاركة','Share text copied'),true)}}
    else{copy(bundle||name);toast(t('تم نسخ المعرّف','ID copied'),true)}});
 }}}
function copy(s){try{navigator.clipboard.writeText(s)}catch(e){var ta=document.createElement('textarea');ta.value=s;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(x){}ta.remove()}}

/* ---------- الشعار ---------- */
function brand(){}

/* ---------- إخفاء الأقسام الفارغة ---------- */
function hideEmpty(){/* v12: قسم البطاقات ظاهر، باسم أقصر */
 document.querySelectorAll('.toolbar-bottom .toolbar-inner a').forEach(function(a){a.classList.remove('m-hide');var l=a.querySelector('.tabbar-label');if(l&&/المنتجات الرقمية|Digital Products/i.test(l.textContent)){var v=t('المنتجات','Products');if(l.textContent!==v)l.textContent=v}});
 document.querySelectorAll('.iappcloud-page-title').forEach(function(ti){var s=ti.querySelector(':scope>span');var lg=!!(s&&s.textContent.trim().length>9);if(ti.classList.contains('mx-long-t')!==lg)ti.classList.toggle('mx-long-t',lg)})}

/* ---------- الرئيسية ---------- */
function heroHTML(){return '<span class="m-hero-mark">'+logo(false)+'</span><span class="m-hero-eyebrow"><i></i>FXR PLUS</span>'+
 (AR?'<h2>تطبيقاتك المفضّلة<br><span>بنسخة بلس</span></h2><p>اكتشف أحدث التطبيقات وثبّتها بضغطة</p><a class="m-hero-cta" href="#">تصفّح التطبيقات '+svg('<path d="M15 18l-6-6 6-6"/>')+'</a>'
     :'<h2>Your favorite apps<br><span>in Plus edition</span></h2><p>Discover the latest apps and install in one tap</p><a class="m-hero-cta" href="#">Browse apps '+svg('<path d="M9 18l6-6-6-6"/>')+'</a>')}
function head(title,link){return '<div class="mx-head"><div class="block-title">'+esc(title)+'</div>'+(link?'<a href="#" data-x="'+link[1]+'">'+esc(link[0])+'</a>':'')+'</div>'}
function home(){document.querySelectorAll('.page').forEach(function(p){
 if(!p.querySelector('.iapps-table-list'))return;var title=p.querySelector('.iappcloud-page-title');if(!title)return;
 var h=p.querySelector('.m-hero');if(h&&!h.classList.contains('mx-v3')){h.remove();h=null}
 if(!h){h=document.createElement('div');h.className='m-hero mx-v3';h.innerHTML=heroHTML();title.insertAdjacentElement('afterend',h);
  h.querySelector('.m-hero-cta').addEventListener('click',function(e){e.preventDefault();appsTab().click()})}
 if(p.querySelector('.mx-home'))return;
 var box=document.createElement('div');box.className='mx-home';
 box.innerHTML='<div class="mx-stats"><div class="mx-stat mx-card"><b data-s="apps">—</b><span>'+t('تطبيق متاح','apps')+'</span></div><div class="mx-stat mx-card"><b data-s="cats">—</b><span>'+t('تصنيف','categories')+'</span></div><div class="mx-stat mx-card"><b>1</b><span>'+t('ضغطة للتثبيت','tap to install')+'</span></div></div>'+
  homeBlocks()+
  shopHTML()+'<div class="mx-recent-wrap"></div>';
 h.insertAdjacentElement('afterend',box);
 box.addEventListener('click',function(e){var x=e.target.closest('[data-x]');if(x){e.preventDefault();if(x.dataset.x==='apps')appsTab().click();if(x.dataset.x==='clear'){try{localStorage.removeItem('fxx_recent')}catch(er){}renderRecentAll()}return}
  var cp=e.target.closest('.mx-coupon');if(cp){e.preventDefault();e.stopPropagation();copy(cp.dataset.code);cp.classList.add('ok');setTimeout(function(){cp.classList.remove('ok')},1600);toast(t('تم نسخ الكوبون M10','Coupon M10 copied'),true);return}
  var sh=e.target.closest('.mx-shop');if(sh){e.preventDefault();window.open('https://fxxr-store.com','_blank');return}
  var c=e.target.closest('.mx-cat');if(c){openCat(c.dataset.n);return}
  var ib=e.target.closest('[data-inst]');if(ib){e.preventDefault();e.stopPropagation();var ia=ib.closest('[data-app]');if(ia){var sg=signer();if(sg&&ia.dataset.u){if(vipLocked(ia.dataset.u)){var lb=ia.querySelector('.mx-fc-b');if(lb){lb.classList.add('lock');lb.textContent=t('باقة أعلى','Upgrade')}toast(t('هذا التطبيق متاح في باقة أعلى','Available on a higher package'),true);return}try{sg.downloadIapp({uuid:ia.dataset.u,size:parseFloat(ia.dataset.s)||10,name:ia.dataset.app});featProg()}catch(er){openApp(ia.dataset.app,true)}}else openApp(ia.dataset.app,true)}return}
  var a=e.target.closest('[data-app]');if(a){var nm=a.dataset.app;if(window.__fxDetails){window.__fxDetails(nm).then(function(ok){if(!ok)openApp(nm)}).catch(function(){openApp(nm)})}else openApp(nm)}});
 fillHome(box);renderRecent(box)})}
var FDESC={};var FEATDEF=['Snap FXR | سناب بمزايا فكسر الحصرية','TikTok LRD | حفظ بدون علامة مائية','YouTube DLEasy | تنزيل وبدون إعلانات','INSTA BEEGRAM | وضع الشبح','Locket LRD | رفع الصور من الألبوم','YouTube LRD | تشغيل بالخلفية'];
function featList(){var c=window.FXR_APPCFG,s=(c&&c.secs&&c.secs[0]&&c.secs[0].apps&&c.secs[0].apps.length)?c.secs[0].apps:FEATDEF;return s.slice(0,6).map(function(l){var p=String(l).split('|');return {n:p[0].trim(),d:(p[1]||'').trim()}}).filter(function(x){return x.n})}
function featOne(x,n){return fetch(BASE+'/iapps/search?filter[name]='+encodeURIComponent(x.n)+'&perPage=8&page=1',{headers:{'Accept':'application/json','X-Requested-With':'XMLHttpRequest'},credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('s'+r.status);return r.json()}).then(function(j){var l=(j&&j.response&&j.response.data)||[];var low=x.n.toLowerCase();var a=l.filter(function(q){return (q.name||'').toLowerCase()===low})[0]||l[0];if(!a)throw new Error('empty');var dd=String(a.description||'').split(/[\r\n]+/).map(function(q){return q.replace(/[\s\-•*✓✔✅️✦]+/g,' ').trim()}).filter(function(q){return q.length>6})[0]||'';return {u:a.uuid,s:a.rowSize||0,n:a.name,i:a.image,d:a.downloads||0,v:a.views||0,c:(a.categories&&a.categories[0]&&a.categories[0].name)||('v'+(a.version||'')),x:x.d||dd}}).catch(function(){return n>0?new Promise(function(res){setTimeout(res,700)}).then(function(){return featOne(x,n-1)}):null})}
function feat(){var L=featList(),key='fxx_feat_'+L.map(function(x){return x.n}).join(',').length+'_'+L.length;var c=cacheGet(key,30*60e3);if(c&&c.length)return Promise.resolve(c);
 return Promise.all(L.map(function(x){return featOne(x,2)})).then(function(l){l=l.filter(Boolean);if(l.length)cacheSet(key,l);return l})}
function signer(){if(window.iappSigning&&window.iappSigning.downloadIapp)return window.iappSigning;return procStore()}
function curUuid(){var s=window.iappSigning,pv=s&&s.processingIapp&&s.processingIapp.value;if(pv&&pv.uuid)return pv.uuid;var st=procStore();if(!st)return null;try{var v=st.getIappUuid&&st.getIappUuid();v=v&&typeof v==='object'&&'value' in v?v.value:v;if(v)return v}catch(e){}var p=st.$state&&st.$state.processingIapp;return p&&p.uuid||null}
function vipLocked(u){try{var v=document.getElementById('app').__vue_app__.config.globalProperties.$pinia._s.get('vipApps');return v&&v.isLocked&&v.isLocked(u)}catch(e){return false}}
var fpT=null;function featProg(){if(fpT)return;var tick=function(){var cu=curUuid();document.querySelectorAll('.mx-fc').forEach(function(c){var b=c.querySelector('.mx-fc-b');if(!b)return;if(cu&&cu===c.dataset.u){if(!b.classList.contains('ld')){b.classList.add('ld');b.textContent=t('جاري التجهيز','Preparing')}}else if(b.classList.contains('ld')){b.classList.remove('ld');b.classList.add('ok');b.textContent=t('✓ جاهز','✓ Ready');setTimeout(function(){b.classList.remove('ok');b.textContent=t('تثبيت','Install')},1800)}});if(!cu){clearInterval(fpT);fpT=null}};fpT=setInterval(tick,300);setTimeout(tick,400)}
function hidePicks(){document.querySelectorAll('.page-content > .block-title.iappcloud-block-title').forEach(function(b){if(/مختارة لك|Picked for you|Selected for you/i.test(b.textContent)&&b.style.display!=='none'){b.style.setProperty('display','none','important');var n=b.nextElementSibling;if(n&&n.classList.contains('list'))n.style.setProperty('display','none','important')}})}
/* ---------- ترتيب الرئيسية والتصنيفات (من استوديو اللوحة) ---------- */
function hcfg(){var c=(window.FXR_APPCFG&&window.FXR_APPCFG.home)||{};var o=(c.order&&c.order.length)?c.order.slice():['cats','feat'];['cats','feat'].forEach(function(k){if(o.indexOf(k)<0)o.push(k)});return {order:o,cats:c.cats==null?1:+c.cats,feat:c.feat==null?1:+c.feat,ct:c.ct||'',ft:c.ft||''}}
function homeBlocks(){var H=hcfg(),B={
 cats:head(H.ct||t('تصفّح حسب التصنيف','Browse by category'),[t('الكل','All'),'apps'])+'<div class="mx-rail" data-r="cats">'+'<div class="mx-skel" style="width:94px;height:118px"></div>'.repeat(4)+'</div>',
 feat:head(H.ft||t('تطبيقات مميزة','Featured apps'))+'<div class="mx-rail" data-r="top">'+'<div class="mx-skel"></div>'.repeat(2)+'</div>'};
 return H.order.filter(function(k){return B[k]&&H[k]}).map(function(k){return B[k]}).join('')}
function catSort(l){var C=(window.FXR_APPCFG&&window.FXR_APPCFG.cats)||{},ord=C.order||[],hid=C.hide||[];
 return l.map(function(c,i){return {c:c,i:i}}).filter(function(x){return hid.indexOf(x.c.n)<0}).sort(function(a,b){var ia=ord.indexOf(a.c.n),ib=ord.indexOf(b.c.n);ia=ia<0?1e4+a.i:ia;ib=ib<0?1e4+b.i:ib;return ia-ib}).map(function(x){return x.c})}
function fillHome(box){
 var s0=box.querySelector('[data-s=apps]');if(s0)s0.textContent='+'+(pkg().cnt||'11,000');
 if(box.querySelector('[data-r=top]'))feat().then(function(l){var r=box.querySelector('[data-r=top]');if(!r)return;
  if(!l.length){r.parentElement&&(r.previousElementSibling.style.display='none',r.style.display='none');return}
  r.className='mx-fg';r.innerHTML=l.map(function(a){var fd=FDESC[a.n];return '<div class="mx-fc" data-app="'+esc(a.n)+'" data-u="'+esc(a.u)+'" data-s="'+esc(a.s||0)+'"><span class="mx-fc-top"></span><img loading="lazy" src="'+esc(a.i)+'" alt=""><span class="mx-fc-n">'+esc(a.n)+'</span><span class="mx-fc-d">'+esc(fd?t(fd[0],fd[1]):(a.x||a.c))+'</span><button type="button" class="mx-fc-b" data-inst="1">'+t('تثبيت','Install')+'</button></div>'}).join('')});
 cats().then(function(l){l=catSort(l);var s=box.querySelector('[data-s=cats]');if(s)s.textContent=l.length||'—';var r=box.querySelector('[data-r=cats]');if(!r)return;
  if(!l.length){r.style.display='none';r.previousElementSibling.style.display='none';return}
  r.innerHTML=l.map(function(c){return '<div class="mx-cat mx-card" data-n="'+esc(c.n)+'"><i>'+svg(catIcon(c.n))+'</i><b>'+esc(c.n)+'</b><small>'+fmt(c.k)+' '+t('تطبيق','apps')+'</small></div>'}).join('');railStart(r)})}
function renderRecent(box){var w=box.querySelector('.mx-recent-wrap');if(!w)return;var l=recent();
 if(!l.length){w.innerHTML='';return}
 var m=statMap||{};w.innerHTML=head(t('شاهدتها مؤخرًا','Recently viewed'),[t('مسح','Clear'),'clear'])+'<div class="mx-rail">'+l.map(function(a){var src=(a.i&&a.i.indexOf('data:')!==0)?a.i:((m[a.n]&&m[a.n].i)||'');return '<div class="mx-rec" data-app="'+esc(a.n)+'"><img loading="lazy" src="'+esc(src)+'" alt=""><b>'+esc(a.n)+'</b></div>'}).join('')+'</div>';if(!statMap)ensureStats().then(function(){if(l.some(function(a){return !a.i||a.i.indexOf('data:')===0}))renderRecent(box)})}
function renderRecentAll(){document.querySelectorAll('.mx-home').forEach(renderRecent)}
async function openCat(n){appsTab().click();var chip=null;for(var i=0;i<40&&!chip;i++){await sleep(120);var cs=document.querySelectorAll('.view.tab-active .categories-toolbar a');for(var k=0;k<cs.length;k++){if(cs[k].textContent.trim()===n||cs[k].textContent.indexOf(n)>=0){chip=cs[k];break}}}
 if(chip){chip.click();centerIn(chip);}}

function shopHTML(){return ''}

/* ---------- شريط تحميل التثبيت ---------- */
var progs=[];
function procStore(){try{return document.getElementById('app').__vue_app__.config.globalProperties.$pinia._s.get('processingIapp')}catch(e){return null}}
function pctOf(st){if(!st)return null;var o=st.processingIapp||st;if(!o||typeof o!=='object')return null;var k=['percentage','percent','progress','value'];for(var i=0;i<k.length;i++){var v=o[k[i]];if(typeof v==='number')return v<=1&&v>0&&k[i]!=='percentage'?v*100:v;if(typeof v==='string'&&!isNaN(parseFloat(v)))return parseFloat(v)}return null}
function startProg(host,btn){if(btn){if(btn.querySelector('.mx-bprog'))return;var be=document.createElement('span');be.className='mx-bprog';be.innerHTML='<i></i><b>0%</b>';btn.appendChild(be);var bp={el:be,host:btn,v:0,real:false,seen:false,t0:Date.now()};progs.push(bp);setP(bp,3);tick();return}
 if(!host||host.querySelector('.mx-prog'))return;host.classList.add('mx-prog-host');
 var el=document.createElement('div');el.className='mx-prog';el.innerHTML='<span class="mx-bar"><i></i></span><b>0%</b>';
 var target=host.matches('.popup .page-content')?host.querySelector('.mx-actions')||host.querySelector('.divide-x'):null;
 if(target)target.insertAdjacentElement('afterend',el);else host.appendChild(el);
 var p={el:el,host:host,v:0,real:false,seen:false,t0:Date.now()};progs.push(p);tick()}
function setP(p,v,label){p.v=Math.max(p.v,Math.min(100,v));p.el.querySelector('i').style.width=p.v+'%';p.el.querySelector('b').textContent=label||Math.round(p.v)+'%'}
function finish(p){p.el.classList.add('done');setP(p,100,'✓');toast(t('تم تجهيز التطبيق، اتبع خطوات التثبيت','App ready — follow the install prompt'),true);
 setTimeout(function(){p.el.style.transition='opacity .4s';p.el.style.opacity='0';setTimeout(function(){p.el.remove();if(p.host.classList)p.host.classList.remove('mx-prog-host')},400)},2600);progs=progs.filter(function(x){return x!==p})}
var tickT=null;
function tick(){clearTimeout(tickT);if(!progs.length)return;var st=procStore();var real=pctOf(st&&st.$state);var active=!!(st&&st.$state&&st.$state.processingIapp);
 progs.slice().forEach(function(p){var el=Date.now()-p.t0;
  if(active){p.seen=true;if(real!=null){p.real=true;setP(p,real)}else setP(p,p.v+(92-p.v)*0.05)}
  else if(p.seen){finish(p);return}
  else{var goal=el<2500?60:el<6000?95:100;setP(p,p.v+(goal-p.v)*0.12);if(el>6500){finish(p);return}}
  if(!document.body.contains(p.el)){progs=progs.filter(function(x){return x!==p})}});
 if(progs.length)tickT=setTimeout(tick,300)}
document.addEventListener('click',function(e){var b=e.target.closest('.button');if(!b)return;var txt=(b.textContent||'').trim();
 if(!/^(تثبيت|Install|تحميل|Download)$/i.test(txt))return;
 setTimeout(function(){startProg(null,b)},60)},true);

/* ---------- ترتيب صفحة التطبيقات ---------- */
var SORTS=[['def',t('الافتراضي','Default')],['dl',t('الأكثر تحميلًا','Most downloaded')],['views',t('الأكثر مشاهدة','Most viewed')],['size',t('الأصغر حجمًا','Smallest')],['az',t('أ - ي','A - Z')]];
function sizeOf(li){var s=li.querySelector('.category-iapps-list-button>span');if(!s)return 1e12;var m=/([\d.]+)\s*(GB|MB|KB)/i.exec(s.textContent);if(!m)return 1e12;var v=parseFloat(m[1]);var u=m[2].toUpperCase();return u==='GB'?v*1024:u==='KB'?v/1024:v}
function nameOf(li){var e=li.querySelector('.category-iapps-list-title');return e?e.textContent.trim():''}
function centerIn(el){try{var p=el.parentElement;while(p&&p!==document.body&&!(p.scrollWidth>p.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(p).overflowX)))p=p.parentElement;if(p&&p!==document.body){var r=el.getBoundingClientRect(),pr=p.getBoundingClientRect();p.scrollBy({left:(r.left+r.width/2)-(pr.left+pr.width/2),behavior:'smooth'})}}catch(e){}fixX()}
function railStart(r){if(!r)return;var snap=r.style.scrollSnapType;r.style.scrollSnapType='none';
 var go=function(){var f=r.firstElementChild;if(!f)return;var rr=r.getBoundingClientRect(),fr=f.getBoundingClientRect();
  if(!rr.width)return;var rtl=getComputedStyle(r).direction==='rtl',pad=6;
  var d=rtl?(fr.right-(rr.right-pad)):(fr.left-(rr.left+pad));if(Math.abs(d)>3)r.scrollLeft+=d};
 go();requestAnimationFrame(go);[80,250,600].forEach(function(ms){setTimeout(go,ms)});setTimeout(function(){go();r.style.scrollSnapType=snap},900)}
function fixX(){document.querySelectorAll('.framework7-root,.views,.view,.page,.page-content').forEach(function(x){if(x.scrollLeft)x.scrollLeft=0})}
function sortBars(){document.querySelectorAll('.page').forEach(function(p){var list=p.querySelector('.category-iapps-list');if(!list||p.querySelector('.mx-sort'))return;
 var bar=document.createElement('div');bar.className='mx-sort';
 bar.innerHTML='<span class="mx-sort-l">'+svg('<path d="M3 6h18M6 12h12M10 18h4"/>')+t('ترتيب','Sort')+'</span>'+SORTS.map(function(s,i){return '<button type="button" data-s="'+s[0]+'"'+(i?'':' class="on"')+'>'+s[1]+'</button>'}).join('');
 list.parentElement.insertBefore(bar,list);
 bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;bar.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});centerIn(b);list.dataset.mxSort=b.dataset.s;applySort(list)})})}
var statMap=null;
function ensureStats(){if(statMap)return Promise.resolve(statMap);return pool().then(function(o){statMap={};o.list.forEach(function(a){statMap[a.n]=a});return statMap})}
function applySort(list){var mode=list.dataset.mxSort||'def';var lis=[].slice.call(list.querySelectorAll('ul>li'));
 if(mode==='def'){list.classList.remove('mx-sorted');lis.forEach(function(li){li.style.order=''});return}
 var go=function(m){var keyed=lis.map(function(li,idx){var n=nameOf(li);var st=m&&m[n];var k=mode==='size'?sizeOf(li):mode==='az'?n.toLowerCase():mode==='dl'?-((st&&st.d)||0):-((st&&st.v)||0);return {li:li,k:k,i:idx}});
  keyed.sort(function(a,b){if(a.k<b.k)return -1;if(a.k>b.k)return 1;return a.i-b.i});list.classList.add('mx-sorted');keyed.forEach(function(o,i){o.li.style.order=i})};
 if(mode==='dl'||mode==='views'){ensureStats().then(go)}else go(null)}
var sortTimer;function resort(){clearTimeout(sortTimer);sortTimer=setTimeout(function(){document.querySelectorAll('.category-iapps-list[data-mx-sort]').forEach(function(l){if(l.dataset.mxSort!=='def')applySort(l)})},250)}



/* ---------- باقة العميل (من بيانات التطبيق) ---------- */
function authData(){try{return JSON.parse(document.querySelector('[data-page]').getAttribute('data-page')).props.auth||{}}catch(e){return {}}}
var _pk=null;function pkg(){if(_pk)return _pk;var A=authData(),n=(A.package&&A.package.name)||'',cnt='',P=(window.FXR_APPCFG&&window.FXR_APPCFG.pkgs)||[['الملكية','11,000'],['الفضية','5,000']];P.forEach(function(p){if(p&&p[0]&&n.indexOf(p[0])>=0)cnt=p[1]});_pk={name:n,cnt:cnt,exp:!!A.isExpired};return _pk}
function pkgChip(){var k=pkg();if(!k.name)return '';return '<span class="fx-pkx'+(k.exp?' exp':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="#FFD27A" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg><b>'+esc(k.name)+'</b><small>'+(k.exp?t('الاشتراك منتهي','Expired'):(k.cnt?esc(k.cnt)+t(' تطبيق',' apps'):t('اشتراك فعّال','Active')))+'</small></span>'}
/* ---------- رأس البحث (v10) ---------- */
function nxBar(){document.querySelectorAll('.page .m-hero.mx-v3').forEach(function(h){var n=h.nextElementSibling;
 if(!n||!n.classList.contains('mx-nx')){n=document.createElement('div');n.className='mx-nx';
  n.innerHTML=pkgChip()+'<h3><b class="mx-nx-c">'+t('آلاف التطبيقات','Thousands of apps')+'</b><br><span>'+t('بنسخة بلس، بضغطة وحدة','Plus versions, one tap away')+'</span></h3><a href="#" class="mx-nx-s">'+svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')+'<span>'+t('ابحث عن تطبيق أو لعبة...','Search apps & games...')+'</span><em>'+t('بحث','Search')+'</em></a>';
  h.insertAdjacentElement('afterend',n);
  n.querySelector('.mx-nx-s').addEventListener('click',async function(e){e.preventDefault();appsTab().click();var inp=null;for(var i=0;i<40&&!inp;i++){await sleep(100);inp=document.querySelector('.view.tab-active input[type=search]')}if(inp){inp.focus();inp.click()}})}
 var p=h.closest('.page');var s=p&&p.querySelector('[data-s=apps]');var c=n.querySelector('.mx-nx-c');
 if(s&&/\d/.test(s.textContent)){var txt=t('أكثر من ','Over ')+s.textContent.replace('+','')+t(' تطبيق في باقتك',' apps in your plan');if(c.textContent!==txt)c.textContent=txt}})}

/* ---------- اختيار مدة الاشتراك داخل صفحة التطبيق (v14) ---------- */
var planCache={};
function planNum(n){n=Math.round(Number(n)*100)/100;return String(n%1?n.toFixed(2):n)}
async function planCards(name,ver){var key=name+'|'+ver;if(planCache[key])return planCache[key];
 var r=await fetch('/'+(AR?'ar':'en')+'/subscribers-hub/iapps/search?filter[name]='+encodeURIComponent(name)+'&perPage=50&page=1',{headers:{Accept:'application/json'}});var j=await r.json();var l=(j.response&&j.response.data)||[];
 var a=l.filter(function(x){return x.name===name&&(!ver||x.version===ver)})[0]||l.filter(function(x){return x.name===name})[0];if(!a)return planCache[key]=[];
 var d=await (await fetch('/'+(AR?'ar':'en')+'/subscribers-hub/iapps/'+a.uuid,{headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}})).json();
 var f=function(o){if(o&&typeof o==='object'){if(Array.isArray(o.cards))return o.cards;for(var k in o){var x=f(o[k]);if(x)return x}}return null};
 return planCache[key]=(f(d)||[]).filter(function(c){return c.externalUrl})}
function planPrice(c){var p=c.price||{};var fin=Number(p.finalPrice||p.priceAfterDiscount||p.price||c.finalPrice||0),old=Number(p.price||0);return {fin:fin,old:old>fin?old:0}}
function planHTML(fam,list,sel){var c=list[sel],pr=planPrice(c);
 return '<div class="mx-plan-h"><span class="mx-plan-ic">'+svg('<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/>')+'</span><span><b>'+esc(t('اشترك في ','Subscribe to ')+fam)+'</b><small>'+t('اختر المدة اللي تناسبك','Pick your duration')+'</small></span></div>'+
 '<div class="mx-plan-seg" style="--n:'+list.length+';--i:'+sel+'"><i></i>'+list.map(function(x,i){return '<button type="button" data-i="'+i+'"'+(i===sel?' class="on"':'')+'>'+esc(x._lbl)+'</button>'}).join('')+'</div>'+
 '<div class="mx-plan-p"><b>'+planNum(pr.fin)+'</b><span>'+t('ر.س','SAR')+'</span>'+(pr.old?'<s>'+planNum(pr.old)+'</s><em>'+t('وفّرت ','Save ')+planNum(pr.old-pr.fin)+' '+t('ر.س','SAR')+'</em>':'')+'</div>'+
 '<a href="#" class="mx-plan-go">'+t('اشترك الحين','Subscribe now')+svg('<path d="M15 18l-6-6 6-6"/>')+'</a>'+
 '<div class="mx-plan-f">'+svg('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')+t('دفع آمن عبر متجر فكسر في سلة','Secure checkout via FXR Store')+'</div>'}
function plans(){var p=document.querySelector('.popup.modal-in');if(!p)return;var seg=p.querySelector('.block.iapp-segmented');if(!seg)return;
 var tt=p.querySelector('.navbar .title,.title');var name=tt?tt.textContent.trim():'';if(!name||p.dataset.mxPlan===name)return;p.dataset.mxPlan=name;
 var old=p.querySelector('.mx-plan-wrap');if(old)old.remove();
 var vl=[].slice.call(p.querySelectorAll('*')).filter(function(e){return e.children.length===0&&/^(الإصدار|Version)$/.test(e.textContent.trim())})[0];var ver=vl&&vl.nextElementSibling?vl.nextElementSibling.textContent.trim():'';
 if(!ver&&vl){var m=vl.parentElement.innerText.match(/\d+(\.\d+)+/);ver=m?m[0]:''}
 planCards(name,ver).then(function(cards){if(!cards.length||p.dataset.mxPlan!==name)return;
  var fams={};cards.forEach(function(c){var n=(typeof c.name==='string'?c.name:(c.name&&(c.name.ar||c.name.en)))||'';var s=n.split(/\s[–-]\s/);var fam=s.length>1?s[0]:n;var x=Object.assign({},c);x._lbl=s.length>1?s.slice(1).join(' - '):n;(fams[fam]=fams[fam]||[]).push(x)});
  var wrap=document.createElement('div');wrap.className='mx-plan-wrap';
  Object.keys(fams).forEach(function(fam){var list=fams[fam].sort(function(a,b){return planPrice(a).fin-planPrice(b).fin});
   var sel=0;list.forEach(function(x,i){if(/شهر|Month/i.test(x._lbl))sel=i});
   var box=document.createElement('div');box.className='mx-plan';box.innerHTML=planHTML(fam,list,sel);wrap.appendChild(box);
   box.addEventListener('click',function(e){var b=e.target.closest('.mx-plan-seg button');if(b){sel=+b.dataset.i;box.innerHTML=planHTML(fam,list,sel);box.classList.remove('mx-bump');void box.offsetWidth;box.classList.add('mx-bump');return}
    if(e.target.closest('.mx-plan-go')){e.preventDefault();location.href=list[sel].externalUrl}})});
  seg.insertAdjacentElement('beforebegin',wrap);
  [].slice.call(seg.querySelectorAll('a,button')).forEach(function(b){if(/المنتجات الرقمية|Digital Products/i.test(b.textContent))b.style.display='none'})})}


/* ---------- صور الأقسام (v19): أيقونات أول تطبيقات في كل قسم ---------- */
var catImgs=null;
function catArt(){var els=[].slice.call(document.querySelectorAll('.mx-cat[data-n]:not([data-art])'));if(!els.length)return;
 if(!catImgs){try{catImgs=JSON.parse(sessionStorage.getItem('fxx_catimg')||'{}')}catch(e){catImgs={}}}
 cats().then(function(l){var map={};l.forEach(function(c){map[c.n]=c.u});
  els.forEach(function(el){if(el.dataset.art)return;el.dataset.art='1';var u=map[el.dataset.n];if(!u)return;
   var draw=function(ims){if(!ims||!ims.length)return;var i=el.querySelector('i');if(!i)return;var h=document.createElement('span');h.className='mx-cat-art n'+Math.min(ims.length,3);h.innerHTML=ims.slice(0,3).map(function(s){return '<img loading="lazy" src="'+esc(s)+'" alt="">'}).join('');i.replaceWith(h)};
   if(catImgs[u]){draw(catImgs[u]);return}
   fetch(BASE+'/categories/'+u+'/iapps/search?perPage=3&page=1',{headers:{Accept:'application/json'}}).then(function(r){return r.json()}).then(function(j){var ims=((j.response&&j.response.data)||[]).map(function(a){return a.image}).filter(Boolean);catImgs[u]=ims;try{sessionStorage.setItem('fxx_catimg',JSON.stringify(catImgs))}catch(e){}draw(ims)}).catch(function(){})})})}

/* ---------- التشغيل ---------- */
var busy=false;
function run(){if(busy)return;busy=true;try{hideEmpty();brand();home();nxBar();catArt();plans();sortBars();watchPopup();resort();hidePicks();fixX()}catch(e){}busy=false}
run();var mo=new MutationObserver(function(ms){if(window.__fxOurs&&window.__fxOurs(ms))return;clearTimeout(mo._t);mo._t=setTimeout(run,180)});mo.observe(document.documentElement,{childList:true,subtree:true});
})();