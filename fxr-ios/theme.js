/* ===== FXR iOS — ثيم متجر آبل: الوضع النهاري/الليلي + صفحة المنتجات الرقمية ===== */
(function () {
  if (window.__fxIOS) return; window.__fxIOS = true;
  var H = document.documentElement;

  /* الوضع النهاري/الليلي يتبع إعداد الثيم «حسب جهاز الزائر»، والألوان معرّفة في CSS للحالتين */

  /* 2) المنتجات (من متجر سلة) */
  var STORE = '855037217', PAY = 'https://fxxr-store.com/ar/payment/p', CK = 'fxShop4';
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
  function getBtn(p, cls) {
    return p.out ? '<span class="fs-get off ' + (cls || '') + '">نفدت</span>'
      : '<span class="fs-get ' + (cls || '') + '">' + p.price + '<small>ر.س</small></span>';
  }
  function row(p) {
    var L = label(p);
    return '<div class="fs-row" data-fsp="' + p.id + '">' +
      '<img class="fs-ic" src="' + esc(p.img) + '" alt="" loading="lazy">' +
      '<div class="fs-tx"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small>' +
      (L.d && p.price ? '<i>≈ ' + (Math.round(p.price / L.d * 10) / 10) + ' ر.س / يوم</i>' : '') + '</div>' + getBtn(p) + '</div>';
  }
  function section(title, sub, list) {
    if (!list.length) return '';
    return '<div class="fs-sec"><div class="fs-h"><h3>' + title + '</h3>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>' + list.map(row).join('') + '</div>';
  }
  function pick(ids) { return ids.map(function (id) { return PRODS.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean); }
  function shopHTML() {
    var used = PKG.concat(SNAP, TIGER), other = PRODS.filter(function (p) { return used.indexOf(p.id) < 0; });
    var royal = pick(['1249359841'])[0];
    var hero = royal ? '<div class="fs-hero" data-fsp="' + royal.id + '"><small>الأكثر مبيعاً</small><b>الباقة الملكية</b><p>+11,000 تطبيق بلس للآيفون، وسناب بلس أسبوع هدية</p>' +
      '<img src="' + esc(royal.img) + '" alt="">' + getBtn(royal, 'fs-get') + '</div>' : '';
    return hero +
      section('باقات تطبيقات البلس', 'اشتراك سنة', pick(PKG)) +
      section('سناب بلس', 'اختر المدة', pick(SNAP)) +
      section('تايقر TV', 'اختر المدة', pick(TIGER)) +
      section('منتجات أخرى', '', other) +
      '<p class="fs-note">الدفع يفتح في سفاري عن طريق متجرنا في سلة، ويوصلك الكود بعد الدفع مباشرة.</p>';
  }

  /* 3) حقن الصفحة في «المنتجات الرقمية» */
  function isCards() { return /\/subscribers-hub\/cards/.test(location.pathname); }
  function mount() {
    if (!isCards()) return;
    var pg = document.querySelector('.page.page-current') || document.querySelector('.page'); if (!pg) return;
    var pc = pg.querySelector('.page-content'); if (!pc) return;
    if (pc.querySelector('#fx-shop')) return;
    var box = document.createElement('div'); box.id = 'fx-shop';
    box.innerHTML = '<div class="fs-wait">جاري تحميل المنتجات…</div>';
    var title = pc.querySelector('.iappcloud-page-title');
    [].forEach.call(pc.children, function (k) { if (k !== title && !k.classList.contains('ptr-preloader')) k.style.display = 'none'; });
    if (title && title.nextSibling) pc.insertBefore(box, title.nextSibling); else pc.appendChild(box);
    load().then(function () { box.innerHTML = shopHTML(); });
  }
  var pend = false;
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mount(); mountHome(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', function () { setTimeout(function () { mount(); mountHome(); }, 50); });
  mount();


  /* 5) الصفحة الرئيسية: الباقات + التطبيقات المختارة */
  var HAPPS = {"trend": [["a1df4709-5f5b-43eb-832f-441311718f33", "Snap FXR", "https://fxr-plus.com/storage/bc0cb044-543a-4a63-b09d-a91ffa1fd3c4/d1d64ce2-ebe6-4edb-b6c1-3d4458222b08.png", "سناب بمزايا فكسر الحصرية"], ["a1ed32ad-fe31-4eed-9cdc-9a77e440d593", "TikTok LRD", "https://fxr-plus.com/storage/86cfd6e7-84ae-4609-bc5d-c0acde590153/1.jpg", "حفظ الفيديو بدون علامة مائية"], ["a1db763b-9e42-427b-ba9d-c9f37b5a1149", "YouTube DLEasy", "https://fxr-plus.com/storage/d58c4cbd-dc42-46bd-b922-b0a870010fbc/512x512bb.jpg", "تنزيل الفيديوهات وبدون إعلانات"], ["a3377b13-3b46-4ab3-a431-414a9bdb818a", "INSTA BEEGRAM", "https://fxr-plus.com/storage/18df0c88-cc57-4d46-8f74-223d43fb0d50/Instagram-1024.png", "وضع الشبح وتحميل بجودة عالية"], ["a1fff0a2-473d-49c3-a130-cca9dff13d6a", "Locket LRD", "https://fxr-plus.com/storage/e15bbe30-b6af-4af8-9430-417363bc858d/512x512bb.jpg", "رفع الصور من ألبوم الكاميرا"], ["a1f791eb-a42f-4f2d-a06f-7f3577170ddb", "YouTube LRD", "https://fxr-plus.com/storage/75e5d85d-3174-4cdd-9012-b2966c70abd8/512x512bb.jpg", "تشغيل في الخلفية وبدون إعلانات"]], "tools": [["a1db779f-35d0-494b-a03d-5bf971b7385f", "TikTok DLEasy", "https://fxr-plus.com/storage/7122789a-53e4-4bb7-b003-167de33fa848/512x512bb.jpg", "تنزيل الفيديوهات بدون علامة مائية"], ["a1db7734-80e0-42f6-8f35-5f4da43a818c", "Instagram DLEasy", "https://fxr-plus.com/storage/5c1954e3-4f41-42c9-9822-25bc5748b858/512x512bb.jpg", "تنزيل الصور والفيديوهات والستوري"], ["a1db763b-9e42-427b-ba9d-c9f37b5a1149", "YouTube DLEasy", "https://fxr-plus.com/storage/d58c4cbd-dc42-46bd-b922-b0a870010fbc/512x512bb.jpg", "تنزيل الفيديوهات بجودات متعددة"], ["a1db7605-1fbc-46b8-be27-64c54c53d8f1", "Twitter DLEasy", "https://fxr-plus.com/storage/78863b1c-d807-444a-8b3e-18204d206f0c/512x512bb.jpg", "تنزيل الفيديوهات من العام والخاص"], ["a1df4709-5f5b-43eb-832f-441311718f33", "Snap FXR", "https://fxr-plus.com/storage/bc0cb044-543a-4a63-b09d-a91ffa1fd3c4/d1d64ce2-ebe6-4edb-b6c1-3d4458222b08.png", "سناب بمزايا فكسر الحصرية"], ["a207aa2a-0555-471a-9de2-68778d71e682", "كملنا - Kammelna", "https://fxr-plus.com/storage/644f3d0e-617b-4aff-9513-710654212556/512x512bb.jpg", "لعب بلا حدود وبدون إعلانات"], ["a1b21ca3-7c72-4b09-8a2d-3e4f31bf630d", "نمبر بوك السعودية", "https://fxr-plus.com/storage/8c1438b0-9b2e-40a8-90f2-4c95017ea8a6/512x512bb.jpg", "اكتشف الأرقام والأسماء بسهولة"], ["a1b24793-9941-4f06-90f9-55c6fcfa0b7b", "Twitter Sy", "https://fxr-plus.com/storage/1fa6b26c-6668-4b1f-8a49-d1d731478548/512x512bb.jpg", "تحميل الوسائط بالجودة اللي تبيها"], ["a1ed32ad-fe31-4eed-9cdc-9a77e440d593", "TikTok LRD", "https://fxr-plus.com/storage/86cfd6e7-84ae-4609-bc5d-c0acde590153/1.jpg", "حفظ الفيديو بدون علامة مائية"], ["a2a83fad-18e7-43f6-ac55-4fa3a8eddbb1", "X NeoFreeBird", "https://fxr-plus.com/storage/75ef1352-9e88-4576-ba6b-3abce6cc270a/512x512bb.jpg", "نسخة معدلة من BHTwitter"], ["a1e1d037-12ca-4f7b-a7a7-6ba99ce62c3a", "WhatsApp Messenger", "https://fxr-plus.com/storage/aa48d605-9bf5-49b6-8c6b-b93474c9aeb2/512x512bb.jpg", "أداة Watusi: إخفاء متصل الآن والكتابة"], ["a1b2088b-0d86-4d96-b143-ae9dd2f5839b", "Aloha VPN", "https://fxr-plus.com/storage/96ae94c3-e8e1-4007-89bd-9417fd539b37/512x512bb.jpg", "لتصفح المواقع المحجوبة"]], "films": [["a1b242dc-782f-4f5a-a89f-84fc4be9f7e6", "FlixHub Ultimate", "https://fxr-plus.com/default-app-icon.png", "الأفلام والمسلسلات بدون إعلانات"], ["a1b242dd-fbfe-4c23-8b8e-19c16054a579", "Wide", "https://fxr-plus.com/storage/e8f42bed-a75e-445f-ac8d-2ff766ed60e2/512x512bb.jpg", "المسلسلات والأفلام بدون إعلانات"], ["a1b242df-72f0-426d-a50a-ddf7c28ea94b", "Flicstools", "https://fxr-plus.com/default-app-icon.png", "الأفلام والمسلسلات بدون إعلانات"]]};
  function appRow(a) {
    return '<a class="fh-app" href="/ri/' + a[0] + '" data-fhapp="' + a[0] + '"><img class="fs-ic" src="' + esc(a[2]) + '" alt="" loading="lazy">' +
      '<div class="fs-tx"><b>' + esc(a[1]) + '</b><small>' + esc(a[3]) + '</small></div><span class="fs-get">عرض</span></a>';
  }
  function appShelf(title, sub, list) {
    var cols = '';
    for (var i = 0; i < list.length; i += 3) cols += '<div class="fh-col">' + list.slice(i, i + 3).map(appRow).join('') + '</div>';
    return '<div class="fs-sec"><div class="fs-h"><h3>' + title + '</h3>' + (sub ? '<span>' + sub + '</span>' : '') + '</div><div class="fh-shelf" dir="rtl">' + cols + '</div></div>';
  }
  function pkgTile(id, cls, name, count) {
    var p = (PRODS || []).filter(function (x) { return x.id === id; })[0] || {};
    return '<div class="fh-pkg ' + cls + '" data-fsp="' + id + '"><small>' + name + '</small><b>نسخة ' + count + ' تطبيق</b>' +
      '<div class="fh-pkb">' + (p.out ? '<span class="fs-get off">نفدت</span>' : '<span class="fs-get">' + (p.price || '') + '<small>ر.س</small></span>') +
      (p.old ? '<s>' + p.old + '</s>' : '') + '</div></div>';
  }
  function homeHTML() {
    return '<div class="fs-sec fh-pkgs-sec"><div class="fs-h"><h3>باقات البلس</h3><span>اشتراك سنة</span></div><div class="fh-pkgs">' +
      pkgTile('1249359841', 'royal', 'الباقة الملكية 👑', '11,000') + pkgTile('552199191', 'silver', 'الباقة الفضية 🥈', '5,000') + '</div></div>' +
      appShelf('التطبيقات الرائجة', 'هنا اكثر التطبيقات تحميلا', HAPPS.trend) +
      appShelf('ادوات اخرى', '', HAPPS.tools) +
      appShelf('افلام', '', HAPPS.films);
  }
  function isHome() { return /\/subscribers-hub\/home/.test(location.pathname); }
  function mountHome() {
    if (!isHome()) return;
    var pg = document.querySelector('.page.page-current') || document.querySelector('.page'); if (!pg) return;
    var pc = pg.querySelector('.page-content'); if (!pc || pc.querySelector('#fx-home')) return;
    var box = document.createElement('div'); box.id = 'fx-home'; box.className = 'fx-shopish';
    var ban = pc.querySelector('.banners-section'), title = pc.querySelector('.iappcloud-page-title');
    var after = ban || title;
    if (after && after.nextSibling) pc.insertBefore(box, after.nextSibling); else pc.appendChild(box);
    /* نخفي «مختارة لك» العشوائية، والباقي يبقى تحت */
    [].forEach.call(pc.querySelectorAll('.iappcloud-block-title'), function (t) {
      if (/مختارة لك/.test(t.textContent)) { t.style.display = 'none'; var n = t.nextElementSibling; if (n && n.classList.contains('list')) n.style.display = 'none'; }
    });
    box.innerHTML = homeHTML();
    load().then(function () { box.innerHTML = homeHTML(); });
  }

  /* 4) نافذة المنتج + الشراء في سفاري */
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
    if (!SH) return; SH.classList.remove('show'); H.classList.remove('fx-sheet-lock');
    setTimeout(function () { SH.classList.remove('open'); }, 320);
  }
  function openSheet(id) {
    var p = (PRODS || []).filter(function (x) { return x.id === id; })[0]; if (!p) return;
    var L = label(p);
    if (!SH) {
      SH = document.createElement('div'); SH.id = 'fx-sheet'; document.body.appendChild(SH);
      SH.addEventListener('click', function (e) {
        if (e.target.classList.contains('sh-bg') || e.target.closest('.sh-x')) { close(); return; }
        var b = e.target.closest('[data-pay]'); if (b) { e.preventDefault(); openPay(b.getAttribute('data-pay')); }
      });
    }
    var save = p.old && p.old > p.price ? '<div class="sh-old"><s>' + p.old + ' ر.س</s><em>وفّرت ' + fmt(p.old - p.price) + ' ر.س</em></div>' : '';
    SH.setAttribute('data-id', p.id);
    SH.innerHTML = '<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(L.t) + '"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><img class="sh-ic" src="' + esc(p.img) + '" alt=""><div class="sh-nm"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small>' +
      '<div class="sh-buyrow">' + (p.out ? '<span class="fs-get sh-buy off">نفدت</span>' : '<span class="fs-get sh-buy" data-pay="' + esc(p.url) + '">شراء</span>') + save + '</div></div></div>' +
      '<div class="sh-info"><div><small>السعر</small><b>' + p.price + ' ر.س</b></div><div><small>المدة</small><b>' + esc(L.d ? (L.d === 365 ? 'سنة' : L.s) : '—') + '</b></div><div><small>التسليم</small><b>فوري</b></div></div>' +
      '<div class="sh-desc">' + clean(p.full || p.desc) + '</div>' +
      (p.out ? '<span class="sh-pay off">نفدت الكمية</span>' : '<a class="sh-pay external" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-pay="' + esc(p.url) + '">شراء بـ ' + p.price + ' ر.س</a>') +
      '<div class="sh-safe">يفتح الدفع في سفاري</div></div>';
    SH.classList.add('open'); H.classList.add('fx-sheet-lock');
    if (!p.full) {
      fetch('https://api.salla.dev/store/v1/products/' + p.id + '/details', { headers: { 'Store-Identifier': STORE, 'Accept-Language': 'ar' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { var h = j && j.data && j.data.description; if (!h) return; p.full = h; var box = SH.querySelector('.sh-desc'); if (box && SH.getAttribute('data-id') === p.id) box.innerHTML = clean(h); })
        .catch(function () {});
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { SH.classList.add('show'); }); });
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#fx-shop [data-fsp], #fx-home [data-fsp]'); if (!r) return;
    e.preventDefault(); e.stopPropagation(); openSheet(r.getAttribute('data-fsp'));
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  mountHome();
})();
