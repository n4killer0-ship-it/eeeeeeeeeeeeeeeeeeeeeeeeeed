/* ===== FXR iOS — ثيم متجر آبل: الوضع النهاري/الليلي + صفحة المنتجات الرقمية ===== */
(function () {
  if (window.__fxIOS) return; window.__fxIOS = true;
  var H = document.documentElement;

  /* 1) نهاري/ليلي حسب إعداد الجوال */
  var MQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var busy = false;
  function applyMode() {
    if (busy) return; busy = true;
    var dark = MQ ? MQ.matches : true;
    H.classList.toggle('dark', dark); H.classList.toggle('theme-dark', dark); H.classList.toggle('fx-light', !dark);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#000000' : '#FFFFFF');
    busy = false;
  }
  applyMode();
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener('change', applyMode); else if (MQ.addListener) MQ.addListener(applyMode); }
  new MutationObserver(function () { var dark = MQ ? MQ.matches : true; if (H.classList.contains('dark') !== dark) applyMode(); }).observe(H, { attributes: true, attributeFilter: ['class'] });

  /* 2) المنتجات (من متجر سلة) */
  var STORE = '855037217', PAY = 'https://fxxr-store.com/ar/payment/p', CK = 'fxShop1';
  var PKG = ['1249359841', '552199191'];
  var SNAP = ['719210863', '703517182', '993603223', '1954080050', '451601276', '492165119'];
  var TIGER = ['1043306794', '275516734', '1008094008', '442350786'];
  var FALLBACK = [
    { id: '1249359841', name: 'تطبيقات بلس للآيفون · الباقة الملكية', price: 99, old: 169 },
    { id: '552199191', name: 'تطبيقات بلس للآيفون · الباقة الفضية', price: 49, old: 80 },
    { id: '719210863', name: 'كود سناب بلس · يوم', price: 14 }, { id: '703517182', name: 'كود سناب بلس · أسبوع', price: 24 },
    { id: '993603223', name: 'كود سناب بلس · شهر', price: 49 }, { id: '1954080050', name: 'كود سناب بلس · 3 شهور', price: 99 },
    { id: '451601276', name: 'كود سناب بلس · 6 شهور', price: 149 }, { id: '492165119', name: 'كود سناب بلس · سنة', price: 199 },
    { id: '1043306794', name: 'شهر', price: 29 }, { id: '275516734', name: '3 شهور', price: 49 },
    { id: '1008094008', name: '6 شهور', price: 69 }, { id: '442350786', name: 'سنة', price: 99 }
  ];
  var DAYS = { 'يوم': 1, 'أسبوع': 7, 'شهر': 30, '3 شهور': 90, '6 شهور': 180, 'سنة': 365 };
  var PRODS = null, loading = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { if (v && typeof v === 'object') v = v.amount; v = parseFloat(v); return isNaN(v) ? 0 : v; }
  function norm(p) {
    var price = num(p.price), reg = num(p.regular_price), sale = num(p.sale_price);
    if (sale && sale < price) price = sale;
    return { id: String(p.id), name: p.name || '', price: price || num(p.old) || 0, old: Math.max(reg, num(p.old)) > price ? Math.max(reg, num(p.old)) : 0,
      img: (p.image && p.image.url) || (p.thumbnail) || '', desc: p.description || '', out: p.is_out_of_stock === true || p.status === 'out' || p.is_available === false, url: PAY + p.id };
  }
  function load() {
    if (PRODS) return Promise.resolve(PRODS);
    if (loading) return loading;
    try { var c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c && Date.now() - c.t < 600000 && c.d && c.d.length) { PRODS = c.d; return Promise.resolve(PRODS); } } catch (e) {}
    loading = fetch('https://api.salla.dev/store/v1/products?per_page=60', { headers: { 'Store-Identifier': STORE, 'Accept-Language': 'ar' } })
      .then(function (r) { return r.json(); })
      .then(function (j) { var d = (j && j.data || []).map(norm); if (!d.length) throw 0; PRODS = d; try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} return d; })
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
  new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mount(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('popstate', function () { setTimeout(mount, 50); });
  mount();

  /* 4) نافذة المنتج + الشراء في سفاري */
  var SH = null;
  function clean(html) {
    var doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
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
    var save = p.old && p.old > p.price ? '<div class="sh-old"><s>' + p.old + ' ر.س</s><em>وفّرت ' + (p.old - p.price) + ' ر.س</em></div>' : '';
    SH.innerHTML = '<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(L.t) + '"><div class="sh-grab"></div><button type="button" class="sh-x" aria-label="إغلاق">✕</button>' +
      '<div class="sh-top"><img class="sh-ic" src="' + esc(p.img) + '" alt=""><div class="sh-nm"><b>' + esc(L.t) + '</b><small>' + esc(L.s) + '</small>' +
      '<div class="sh-buyrow">' + (p.out ? '<span class="fs-get sh-buy off">نفدت</span>' : '<span class="fs-get sh-buy" data-pay="' + esc(p.url) + '">شراء</span>') + save + '</div></div></div>' +
      '<div class="sh-info"><div><small>السعر</small><b>' + p.price + ' ر.س</b></div><div><small>المدة</small><b>' + esc(L.d ? (L.d === 365 ? 'سنة' : L.s) : '—') + '</b></div><div><small>التسليم</small><b>فوري</b></div></div>' +
      '<div class="sh-desc">' + clean(p.desc) + '</div>' +
      (p.out ? '<span class="sh-pay off">نفدت الكمية</span>' : '<a class="sh-pay external" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-pay="' + esc(p.url) + '">شراء بـ ' + p.price + ' ر.س</a>') +
      '<div class="sh-safe">يفتح الدفع في سفاري</div></div>';
    SH.classList.add('open'); H.classList.add('fx-sheet-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { SH.classList.add('show'); }); });
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#fx-shop [data-fsp]'); if (!r) return;
    e.preventDefault(); e.stopPropagation(); openSheet(r.getAttribute('data-fsp'));
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
