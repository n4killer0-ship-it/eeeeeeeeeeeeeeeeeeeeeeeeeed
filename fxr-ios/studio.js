
/* ===== FXR: استوديو تطبيق المتجر =====
   يظهر أعلى صفحة «الثيم الافتراضي» لتطبيق المتجر (تطبيق متجر ال IOS ← الثيمات ← تعديل).
   منه تغيّر الألوان والخلفية المتحركة وعدد تطبيقات كل باقة وأقسام الرئيسية، وترسل إشعار منبثق بصورة.
   يكتب سطر FXR_APPCFG في أول «Custom JS» للثيم ويضغط حفظ. */
(function () {
  if (window.__fxrAppStudio) return;
  window.__fxrAppStudio = true;
  if (!/\/employees-hub(\/|$)/.test(location.pathname)) return;

  var MA = '/*FXR_' + 'APPCFG*/', MB = '/*/FXR_' + 'APPCFG*/';
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  var RE = new RegExp(escRe(MA) + 'window\\.FXR_APPCFG=([\\s\\S]*?);' + escRe(MB) + '\\n?');
  var DEF = {
    colors: { c1: '#2F7BFF', c2: '#41B7FD', c3: '#5B4BFF', bg: '#060A16' }, anim: 1, speed: 'normal', dots: 1,
    pkgs: [['الملكية', '11,000'], ['الفضية', '5,000']],
    secs: [
      { t: 'التطبيقات الرائجة', s: 'الأكثر تحميلاً', apps: ['Snap FXR | سناب بمزايا فكسر الحصرية', 'TikTok LRD | حفظ الفيديو بدون علامة مائية', 'YouTube DLEasy | تنزيل الفيديوهات وبدون إعلانات', 'INSTA BEEGRAM | وضع الشبح وتحميل بجودة عالية', 'Locket LRD | رفع الصور من ألبوم الكاميرا', 'YouTube LRD | تشغيل في الخلفية وبدون إعلانات'] },
      { t: 'أدوات أخرى', s: '', apps: ['TikTok DLEasy | تنزيل الفيديوهات بدون علامة مائية', 'Instagram DLEasy | تنزيل الصور والفيديوهات والستوري', 'Twitter DLEasy | تنزيل الفيديوهات من العام والخاص', 'كملنا - Kammelna | لعب بلا حدود وبدون إعلانات', 'نمبر بوك السعودية | اكتشف الأرقام والأسماء بسهولة', 'X NeoFreeBird | نسخة معدلة من BHTwitter', 'WhatsApp Messenger | إخفاء متصل الآن والكتابة', 'Aloha VPN | لتصفح المواقع المحجوبة'] },
      { t: 'أفلام', s: '', apps: ['FlixHub Ultimate | الأفلام والمسلسلات بدون إعلانات', 'Wide | المسلسلات والأفلام بدون إعلانات', 'Flicstools | الأفلام والمسلسلات بدون إعلانات'] }
    ],
    latest: 1, popup: { on: 0, id: '', title: '', text: '', img: '', btn: '', link: '', freq: 'once' }
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function props() { try { return JSON.parse(document.getElementById('app').dataset.page).props; } catch (e) { return {}; } }
  function onPage() { return /\/mobile-themes\/default\/?$/.test(location.pathname); }
  function codeNow() {
    var ta = document.getElementById('custom-js'); if (ta) return ta.value;
    var p = props(); return (p.themeSettings && p.themeSettings.customCode && p.themeSettings.customCode.customJs) || '';
  }
  function readCfg(js) {
    var m = RE.exec(js || ''), c = clone(DEF);
    if (m) { try { var j = JSON.parse(m[1]); for (var k in j) c[k] = j[k]; } catch (e) { } }
    c.popup = Object.assign(clone(DEF.popup), c.popup || {});
    c.colors = Object.assign(clone(DEF.colors), c.colors || {});
    return c;
  }
  function line(c) { return MA + 'window.FXR_APPCFG=' + JSON.stringify(c).replace(/\*\//g, '*\\/').replace(/<\//g, '<\\/') + ';' + MB + '\n'; }
  function writeCfg(js, c) { return RE.test(js) ? js.replace(RE, line(c)) : line(c) + js; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'p' + (h >>> 0).toString(36); }
  var setVal = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  function setTA(ta, v) { setVal.call(ta, v); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true })); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function css() {
    if (document.getElementById('fxr-st-css')) return;
    var s = document.createElement('style'); s.id = 'fxr-st-css';
    s.textContent =
      '#fxr-st{direction:rtl;text-align:right;margin:0 0 18px;padding:18px;border-radius:18px;background:linear-gradient(135deg,rgba(47,123,255,.12),rgba(13,23,41,.7));border:1px solid rgba(65,183,253,.22);color:#dfe7f3;font-family:inherit}' +
      '#fxr-st .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
      '#fxr-st h3{margin:0;font-size:16px;font-weight:800;color:#fff}' +
      '#fxr-st .hd p{margin:3px 0 0;font-size:12.5px;color:#8ea2c2}' +
      '#fxr-st details{margin-top:12px;border-radius:14px;background:rgba(8,14,27,.55);border:1px solid rgba(255,255,255,.06)}' +
      '#fxr-st summary{cursor:pointer;list-style:none;padding:13px 16px;font-size:14px;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:space-between}' +
      '#fxr-st summary::-webkit-details-marker{display:none}' +
      '#fxr-st summary small{font-weight:500;color:#7f93b2;font-size:12px}' +
      '#fxr-st .bd{padding:2px 16px 16px}' +
      '#fxr-st .row{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:10px}' +
      '#fxr-st label.f{display:flex;flex-direction:column;gap:6px;font-size:12px;color:#9fb3d1}' +
      '#fxr-st input[type=text],#fxr-st input[type=url],#fxr-st textarea,#fxr-st select{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgb(13 23 41);color:#dfe7f3;font:500 13px inherit;outline:none}' +
      '#fxr-st textarea{min-height:110px;resize:vertical;line-height:1.7}' +
      '#fxr-st input:focus,#fxr-st textarea:focus,#fxr-st select:focus{border-color:rgba(65,183,253,.55)}' +
      '#fxr-st .clr{display:flex;align-items:center;gap:8px}' +
      '#fxr-st .clr input[type=color]{width:42px;height:38px;padding:0;border:1px solid rgba(255,255,255,.12);border-radius:10px;background:none;cursor:pointer}' +
      '#fxr-st .tg{display:flex;align-items:center;gap:8px;font-size:13px;color:#dfe7f3;cursor:pointer;padding:9px 12px;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)}' +
      '#fxr-st .tg input{width:18px;height:18px;accent-color:#41B7FD}' +
      '#fxr-st .sec{margin-top:12px;padding:12px;border-radius:12px;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.06)}' +
      '#fxr-st .sec .top{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end}' +
      '#fxr-st button{font-family:inherit;cursor:pointer}' +
      '#fxr-st .b{padding:9px 16px;border-radius:10px;border:0;font-weight:700;font-size:13px;background:#1d8fe0;color:#fff}' +
      '#fxr-st .b.al{background:transparent;color:#a9bbd6;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}' +
      '#fxr-st .b.dn{background:rgba(239,68,68,.1);color:#fca5a5;box-shadow:inset 0 0 0 1px rgba(239,68,68,.3)}' +
      '#fxr-st .hint{font-size:11.5px;color:#7088a8;margin-top:6px;line-height:1.7}' +
      '#fxr-st .img{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:10px}' +
      '#fxr-st .img img{width:120px;height:80px;object-fit:cover;border-radius:10px;border:1px solid rgba(255,255,255,.1)}' +
      '#fxr-st .ft{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}' +
      '#fxr-st .stt{font-size:12.5px;color:#e8c27a}#fxr-st .stt.ok{color:#7cd0ff}#fxr-st .stt.bad{color:#fca5a5}' +
      '#fxr-st .ord{display:flex;flex-direction:column;gap:6px;margin-top:10px}' +
      '#fxr-st .or{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)}' +
      '#fxr-st .or.off .nm{opacity:.45;text-decoration:line-through}' +
      '#fxr-st .or.drag{background:rgba(65,183,253,.16);border-color:rgba(65,183,253,.6);box-shadow:0 10px 24px rgba(0,0,0,.45);position:relative;z-index:2}' +
      '#fxr-st .or.moved{animation:fxrMv .6s ease}@keyframes fxrMv{from{background:rgba(65,183,253,.2)}to{background:rgba(255,255,255,.03)}}' +
      '#fxr-st .dragging{user-select:none}' +
      '#fxr-st .dh{flex:0 0 auto;width:28px;height:32px;border-radius:8px;cursor:grab;touch-action:none;background:radial-gradient(circle,#7f93b2 1.6px,transparent 2px) 6px 6px/8px 7px;background-color:rgba(255,255,255,.04)}' +
      '#fxr-st .dh:active{cursor:grabbing}' +
      '#fxr-st .ey{flex:0 0 auto;cursor:pointer;user-select:none;position:relative}' +
      '#fxr-st .ey input{position:absolute;opacity:0;pointer-events:none}' +
      '#fxr-st .ey span{display:none;min-width:58px;text-align:center;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700}' +
      '#fxr-st .ey input:checked~.y{display:block;background:rgba(65,183,253,.14);color:#9fdcff;box-shadow:inset 0 0 0 1px rgba(65,183,253,.35)}' +
      '#fxr-st .ey input:not(:checked)~.n{display:block;background:rgba(239,68,68,.1);color:#fca5a5;box-shadow:inset 0 0 0 1px rgba(239,68,68,.3)}' +
      '#fxr-st .ey input:focus-visible~span{outline:2px solid #41B7FD;outline-offset:2px}' +
      '#fxr-st .or .nm{flex:1;font-size:13px;font-weight:600}' +
      '#fxr-st .or .nm small{font-weight:400;color:#7f93b2;margin-right:8px;display:inline-block;unicode-bidi:isolate}' +
      '#fxr-st .or .nm{unicode-bidi:plaintext;text-align:right}' +
      '#fxr-st .or input[type=text]{max-width:240px}' +
      '#fxr-st .or .mv{width:30px;height:30px;border-radius:8px;border:0;background:rgba(65,183,253,.12);color:#9fdcff;font-size:14px;font-weight:800}' +
      '#fxr-st .or .mv:disabled{opacity:.3}' +
      '#fxr-st .pv{display:flex;gap:6px;flex-wrap:wrap}#fxr-st .pv button{width:30px;height:30px;border-radius:9px;border:2px solid rgba(255,255,255,.15)}';
    document.head.appendChild(s);
  }

  var PRESETS = [
    ['ألوان المتجر', { c1: '#2F7BFF', c2: '#41B7FD', c3: '#5B4BFF', bg: '#060A16' }],
    ['بنفسجي', { c1: '#7B5CFF', c2: '#C084FC', c3: '#4F46E5', bg: '#0A0716' }],
    ['فيروزي', { c1: '#14B8A6', c2: '#22D3EE', c3: '#2563EB', bg: '#04121A' }],
    ['ذهبي ليلي', { c1: '#D4A24C', c2: '#F2C879', c3: '#3B4A8C', bg: '#0B0E1C' }]
  ];

  function secHTML(s, i) {
    return '<div class="sec" data-i="' + i + '"><div class="top">' +
      '<label class="f">عنوان القسم<input type="text" data-s="t" value="' + esc(s.t) + '"></label>' +
      '<label class="f">سطر صغير جنبه (اختياري)<input type="text" data-s="s" value="' + esc(s.s) + '"></label>' +
      '<button type="button" class="b dn" data-del="' + i + '">حذف القسم</button></div>' +
      '<label class="f" style="margin-top:8px">التطبيقات (تطبيق بكل سطر: الاسم كما هو باللوحة | وصف قصير)<textarea data-s="apps">' + esc((s.apps || []).join('\n')) + '</textarea></label></div>';
  }

  function eye(on, nm) { return '<label class="ey" title="إظهار أو إخفاء"><input type="checkbox" data-show' + (on ? ' checked' : '') + ' aria-label="إظهار ' + esc(nm) + '"><span class="y">ظاهر</span><span class="n">مخفي</span></label>'; }
  /* السحب للترتيب (ماوس ولمس) */
  function dragWire(box) {
    var row = null, host = null;
    box.addEventListener('pointerdown', function (e) {
      var h = e.target.closest('.dh'); if (!h) return;
      row = h.closest('.or'); host = row.parentNode;
      row.classList.add('drag'); host.classList.add('dragging');
      try { h.setPointerCapture(e.pointerId); } catch (x) { }
      e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!row) return; e.preventDefault();
      var list = [].filter.call(host.children, function (x) { return x.classList.contains('or') && x !== row; });
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) { if (row.nextElementSibling !== list[i]) host.insertBefore(row, list[i]); return; }
      }
      if (list.length && host.lastElementChild !== row) host.appendChild(row);
    });
    function end() { if (!row) return; row.classList.remove('drag'); host.classList.remove('dragging'); row.classList.add('moved'); var r = row; setTimeout(function () { r.classList.remove('moved'); }, 600); row = null; host = null; }
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  }
  function hcfgOf(c) { var h = c.home || {}, o = (h.order && h.order.length) ? h.order.slice() : ['cats', 'feat']; ['cats', 'feat'].forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); }); return { order: o, cats: h.cats == null ? 1 : +h.cats, feat: h.feat == null ? 1 : +h.feat, ct: h.ct || '', ft: h.ft || '' }; }
  function build(box, c) {
    var P = c.popup, hc = hcfgOf(c), U = c.upd || {};
    box.innerHTML =
      '<div class="hd"><div><h3>استوديو تطبيق المتجر</h3><p>تعديلات ثيم «زجاج الشفق» والإشعار المنبثق. بعد ما تخلص اضغط «حفظ ونشر».</p></div>' +
      '<div class="ft" style="margin:0"><button type="button" class="b" data-save>حفظ ونشر في التطبيق</button><span class="stt"></span></div></div>' +

      '<details open><summary>الإشعار المنبثق <small>يطلع للعميل أول ما يفتح التطبيق</small></summary><div class="bd">' +
      '<div class="row"><label class="tg"><input type="checkbox" data-p="on"' + (+P.on ? ' checked' : '') + '> الإشعار شغّال</label>' +
      '<label class="f">يظهر<select data-p="freq"><option value="once">مرة وحدة لكل عميل</option><option value="daily">مرة كل يوم</option><option value="always">كل ما يفتح التطبيق</option></select></label></div>' +
      '<div class="row"><label class="f">العنوان<input type="text" data-p="title" value="' + esc(P.title) + '"></label>' +
      '<label class="f">نص الزر (اختياري)<input type="text" data-p="btn" value="' + esc(P.btn) + '" placeholder="مثلاً: اشترك الحين"></label>' +
      '<label class="f">رابط الزر (اختياري)<input type="url" dir="ltr" data-p="link" value="' + esc(P.link) + '" placeholder="https://"></label></div>' +
      '<label class="f" style="margin-top:10px">النص<textarea data-p="text" style="min-height:80px">' + esc(P.text) + '</textarea></label>' +
      '<div class="img"><img data-pimg alt="" ' + (P.img ? 'src="' + esc(P.img) + '"' : 'hidden') + '><label class="b al" style="display:inline-block">رفع صورة<input type="file" accept="image/*" data-up hidden></label>' +
      '<button type="button" class="b dn" data-rmimg' + (P.img ? '' : ' hidden') + '>حذف الصورة</button><span class="hint" data-upst></span></div>' +
      '<p class="hint">لو غيّرت العنوان أو النص أو الصورة، الإشعار يرجع يطلع للعملاء كإشعار جديد.</p></div></details>' +

      '<details><summary>تحديث تطبيق المتجر <small>تنبيه للعملاء يحدّثون التطبيق من داخله</small></summary><div class="bd">' +
      '<div class="row"><label class="tg"><input type="checkbox" data-u="on"' + (+U.on ? ' checked' : '') + '> أبلغ العملاء بالتحديث</label>' +
      '<label class="f">رقم النسخة (اختياري)<input type="text" dir="ltr" data-u="ver" value="' + esc(U.ver) + '" placeholder="2.0"></label>' +
      '<label class="f">العنوان<input type="text" data-u="title" value="' + esc(U.title) + '" placeholder="تحديث جديد لتطبيق المتجر"></label></div>' +
      '<label class="f" style="margin-top:10px">وش الجديد (اختياري)<textarea data-u="note" style="min-height:70px">' + esc(U.note) + '</textarea></label>' +
      '<p class="hint">يطلع للعميل مرة وحدة لكل تحديث، وفيه زر «حدّث الحين» يثبّت آخر نسخة من التطبيق فوق الحالية. وفي صفحة «حسابي» زر تحديث دايم. لو غيّرت رقم النسخة أو النص، يطلع للعملاء من جديد.</p></div></details>' +

      '<details><summary>الألوان والخلفية <small>ألوان الخلفية المتحركة والأزرار</small></summary><div class="bd">' +
      '<div class="pv">' + PRESETS.map(function (p, i) { return '<button type="button" title="' + p[0] + '" data-pre="' + i + '" style="background:linear-gradient(135deg,' + p[1].c1 + ',' + p[1].c2 + ')"></button>'; }).join('') + '</div>' +
      '<div class="row">' + [['c1', 'اللون الأساسي'], ['c2', 'اللون الفاتح'], ['c3', 'اللون الثالث'], ['bg', 'لون الخلفية']].map(function (x) {
        return '<label class="f">' + x[1] + '<span class="clr"><input type="color" data-c="' + x[0] + '" value="' + esc(c.colors[x[0]]) + '"><input type="text" dir="ltr" data-ct="' + x[0] + '" value="' + esc(c.colors[x[0]]) + '"></span></label>';
      }).join('') + '</div>' +
      '<div class="row"><label class="tg"><input type="checkbox" data-o="anim"' + (+c.anim ? ' checked' : '') + '> الخلفية تتحرك</label>' +
      '<label class="tg"><input type="checkbox" data-o="dots"' + (+c.dots ? ' checked' : '') + '> نقاط ناعمة فوق الخلفية</label>' +
      '<label class="f">سرعة الحركة<select data-o="speed"><option value="slow">هادية</option><option value="normal">متوسطة</option><option value="fast">سريعة</option></select></label></div></div></details>' +

      '<details><summary>الباقات <small>الرقم اللي يطلع جنب اسم باقة العميل</small></summary><div class="bd">' +
      '<div data-pk>' + c.pkgs.map(function (p, i) { return '<div class="row" data-pi="' + i + '"><label class="f">كلمة من اسم الباقة<input type="text" data-pk0 value="' + esc(p[0]) + '"></label><label class="f">عدد التطبيقات<input type="text" data-pk1 value="' + esc(p[1]) + '"></label></div>'; }).join('') + '</div>' +
      '<div class="ft"><button type="button" class="b al" data-addpk>+ باقة</button></div></div></details>' +

      '<details><summary>ترتيب الرئيسية والتصنيفات <small>اسحب للترتيب، واضغط ظاهر/مخفي</small></summary><div class="bd">' +
      '<b style="font-size:13px">أقسام الرئيسية</b><div class="ord" data-hord>' + hc.order.map(function (k) {
        var nm = k === 'cats' ? 'تصفّح حسب التصنيف' : 'تطبيقات مميزة', ti = k === 'cats' ? hc.ct : hc.ft;
        return '<div class="or' + (hc[k] ? '' : ' off') + '" data-k="' + k + '"><span class="dh" title="اسحب للترتيب" aria-hidden="true"></span>' + eye(hc[k], nm) + '<span class="nm">' + nm + '</span><input type="text" data-ti placeholder="العنوان: ' + nm + '" value="' + esc(ti) + '"><button type="button" class="mv" data-up aria-label="فوق">↑</button><button type="button" class="mv" data-dn aria-label="تحت">↓</button></div>';
      }).join('') + '</div>' +
      '<b style="display:block;font-size:13px;margin-top:16px">التصنيفات</b><div class="ord" data-cord><span class="hint">جاري تحميل التصنيفات…</span></div>' +
      '<p class="hint">اسحب من المربع المنقّط عشان ترتب، واضغط «ظاهر / مخفي» عشان تخفي. ترتيب «تطبيقات مميزة» نفسها من أول قسم تحت: أول 6 أسطر.</p></div></details>' +

      '<details><summary>أقسام الصفحة الرئيسية <small>' + c.secs.length + ' أقسام</small></summary><div class="bd">' +
      '<div data-secs>' + c.secs.map(secHTML).join('') + '</div>' +
      '<div class="ft"><button type="button" class="b al" data-addsec>+ قسم جديد</button><label class="tg"><input type="checkbox" data-o="latest"' + (+c.latest ? ' checked' : '') + '> قسم «أحدث التطبيقات» تلقائي</label></div>' +
      '<p class="hint">اكتب اسم التطبيق زي ما هو في «التطبيقات» باللوحة. اللي ما يلقاه التطبيق يتخطاه. أول قسم هو «تطبيقات مميزة» في الرئيسية.</p></div></details>';
    box.querySelector('[data-p="freq"]').value = P.freq || 'once';
    box.querySelector('[data-o="speed"]').value = c.speed || 'normal';
  }

  function collect(box, base) {
    var c = clone(base);
    [].forEach.call(box.querySelectorAll('[data-ct]'), function (x) { if (/^#[0-9a-f]{6}$/i.test(x.value.trim())) c.colors[x.getAttribute('data-ct')] = x.value.trim(); });
    c.anim = box.querySelector('[data-o="anim"]').checked ? 1 : 0;
    c.dots = box.querySelector('[data-o="dots"]').checked ? 1 : 0;
    c.latest = box.querySelector('[data-o="latest"]').checked ? 1 : 0;
    c.speed = box.querySelector('[data-o="speed"]').value;
    c.pkgs = [].map.call(box.querySelectorAll('[data-pi]'), function (r) { return [r.querySelector('[data-pk0]').value.trim(), r.querySelector('[data-pk1]').value.trim()]; }).filter(function (p) { return p[0]; });
    c.secs = [].map.call(box.querySelectorAll('.sec'), function (s) {
      return { t: s.querySelector('[data-s="t"]').value.trim(), s: s.querySelector('[data-s="s"]').value.trim(), apps: s.querySelector('[data-s="apps"]').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean) };
    }).filter(function (s) { return s.apps.length; });
    c.home = { order: [], cats: 1, feat: 1, ct: '', ft: '' };
    [].forEach.call(box.querySelectorAll('[data-hord] .or'), function (r) { var k = r.getAttribute('data-k'); c.home.order.push(k); c.home[k] = r.querySelector('[data-show]').checked ? 1 : 0; c.home[k === 'cats' ? 'ct' : 'ft'] = r.querySelector('[data-ti]').value.trim(); });
    var cr = box.querySelectorAll('[data-cord] .or');
    if (cr.length) { c.cats = { order: [], hide: [] }; [].forEach.call(cr, function (r) { var n = r.getAttribute('data-n'); c.cats.order.push(n); if (!r.querySelector('[data-show]').checked) c.cats.hide.push(n); }); }
    var uo = box.querySelector('[data-u="on"]');
    if (uo) { c.upd = { on: uo.checked ? 1 : 0, ver: box.querySelector('[data-u="ver"]').value.trim(), title: box.querySelector('[data-u="title"]').value.trim(), note: box.querySelector('[data-u="note"]').value.trim() }; c.upd.id = hash(['u', c.upd.ver, c.upd.title, c.upd.note].join('|')); }
    var P = c.popup;
    P.on = box.querySelector('[data-p="on"]').checked ? 1 : 0;
    ['title', 'btn', 'link', 'text', 'freq'].forEach(function (k) { P[k] = box.querySelector('[data-p="' + k + '"]').value.trim(); });
    var im = box.querySelector('[data-pimg]'); P.img = im.hidden ? '' : (im.getAttribute('src') || '');
    P.id = hash([P.title, P.text, P.img, P.btn, P.link].join('|'));
    return c;
  }

  function loadCats(box, cfg) {
    var host = box.querySelector('[data-cord]'); if (!host || !window.route) return;
    var u; try { u = window.route('employee.categories.index', { filter: { type: 'ios' }, perPage: 200 }); } catch (e) { return; }
    var waitHub = new Promise(function (res) { var n = 0; (function chk() { var ok = false; try { ok = document.querySelector('iframe[src*="subscribers-hub"]').contentDocument.querySelectorAll('.mx-cat[data-n]').length > 0; } catch (e) { } if (ok || ++n > 25) res(); else setTimeout(chk, 400); })(); });
    Promise.all([waitHub, fetch(u, { credentials: 'same-origin', headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' } }).then(function (r) { return r.json(); })]).then(function (A) {
      var j = A[1], d = (j && j.response && j.response.data) || [], C = cfg.cats || {}, ord = C.order || [], hid = C.hide || [], hub = [];
      try { var fr = document.querySelector('iframe[src*="subscribers-hub"]'); hub = [].map.call(fr.contentDocument.querySelectorAll('.mx-cat[data-n]'), function (x) { return x.getAttribute('data-n'); }); } catch (e) { }
      if (!ord.length && hub.length) ord = hub;
      var L = d.map(function (x, i) { return { n: typeof x.name === 'object' ? (x.name.ar || x.name.en) : x.name, k: x.iappsCount || 0, i: (x.sortOrder != null ? x.sortOrder : 0) * 1000 + i }; }).filter(function (x) { return x.n; });
      L.sort(function (a, b) { var ia = ord.indexOf(a.n), ib = ord.indexOf(b.n); ia = ia < 0 ? 1e7 + a.i : ia; ib = ib < 0 ? 1e7 + b.i : ib; return ia - ib; });
      host.innerHTML = L.map(function (x) { var on = hid.indexOf(x.n) < 0; return '<div class="or' + (on ? '' : ' off') + '" data-n="' + esc(x.n) + '"><span class="dh" title="اسحب للترتيب" aria-hidden="true"></span>' + eye(on, x.n) + '<span class="nm">' + esc(x.n) + '<small>' + x.k + ' تطبيق' + (hub.length && hub.indexOf(x.n) < 0 ? ' · مو معروض في التطبيق' : '') + '</small></span><button type="button" class="mv" data-up aria-label="فوق">↑</button><button type="button" class="mv" data-dn aria-label="تحت">↓</button></div>'; }).join('') || '<span class="hint">ما فيه تصنيفات</span>';
    }).catch(function () { host.innerHTML = '<span class="hint">ما قدرت أحمّل التصنيفات، حدّث الصفحة</span>'; });
  }
  function upload(file) {
    var fd = new FormData(); fd.append('theme', 'default'); fd.append('media', file);
    var tok = (document.querySelector('meta[name=csrf-token]') || {}).content || props().csrf || '';
    return fetch('/ar/employees-hub/theme-media', { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-CSRF-TOKEN': tok, 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' } })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.url) throw new Error(j && j.message || 'upload'); return /^https?:/.test(j.url) ? j.url : location.origin + j.url; });
  }

  function findTab() {
    var E = document.querySelectorAll('button,a,[role=tab],li,span');
    for (var i = 0; i < E.length; i++) if (!E[i].children.length && (E[i].textContent || '').trim() === 'الأكواد المخصصة') return E[i];
    return null;
  }
  function save(box) {
    var st = box.querySelector('.stt'), base = readCfg(codeNow()), c = collect(box, base);
    st.className = 'stt'; st.textContent = 'جاري الحفظ…';
    var go = Promise.resolve();
    if (!document.getElementById('custom-js')) { var t = findTab(); if (t) t.click(); go = wait(1500); }
    return go.then(function () {
      var ta = document.getElementById('custom-js'); if (!ta) throw new Error('ما لقيت مربع Custom JS');
      setTA(ta, writeCfg(ta.value, c));
      var B = document.querySelectorAll('button'), btn = null;
      for (var i = 0; i < B.length; i++) if ((B[i].textContent || '').trim() === 'حفظ' && (ta.compareDocumentPosition(B[i]) & 4)) { btn = B[i]; break; }
      if (!btn) throw new Error('ما لقيت زر الحفظ');
      btn.click();
      return wait(3500).then(function () { return fetch(location.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }); });
    }).then(function (html) {
      var ok = html.indexOf(c.popup.id || '__none__') >= 0 || html.indexOf('FXR_' + 'APPCFG') >= 0;
      st.className = 'stt ' + (ok ? 'ok' : 'bad'); st.textContent = ok ? 'انحفظ ✓ يوصل للعملاء أول ما يفتحون التطبيق (حدّث الصفحة عشان تشوفه بالمعاينة)' : 'ما تأكدت من الحفظ، اضغط «حفظ» تحت مرة ثانية';
    }).catch(function (e) { st.className = 'stt bad'; st.textContent = 'ما انحفظ: ' + (e && e.message || e); });
  }

  function mount() {
    var main = document.querySelector('.layout-main') || document.querySelector('main');
    if (!main) return;
    css();
    var box = document.createElement('div'); box.id = 'fxr-st';
    var cfg = readCfg(codeNow());
    build(box, cfg);
    main.insertBefore(box, main.firstChild);
    loadCats(box, cfg); dragWire(box);
    box.addEventListener('change', function (e) { var r = e.target.closest('.or'); if (r && e.target.matches('[data-show]')) r.classList.toggle('off', !e.target.checked); });
    box.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('[data-c]')) box.querySelector('[data-ct="' + t.getAttribute('data-c') + '"]').value = t.value;
      if (t.matches('[data-ct]') && /^#[0-9a-f]{6}$/i.test(t.value.trim())) box.querySelector('[data-c="' + t.getAttribute('data-ct') + '"]').value = t.value.trim();
    });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-save')) return save(box);
      if (t.hasAttribute('data-up') || t.hasAttribute('data-dn')) { var r = t.closest('.or'), sib = t.hasAttribute('data-up') ? r.previousElementSibling : r.nextElementSibling; if (sib && sib.classList.contains('or')) { if (t.hasAttribute('data-up')) r.parentNode.insertBefore(r, sib); else r.parentNode.insertBefore(sib, r); } return; }
      if (t.hasAttribute('data-pre')) { var p = PRESETS[+t.getAttribute('data-pre')][1]; for (var k in p) { box.querySelector('[data-c="' + k + '"]').value = p[k]; box.querySelector('[data-ct="' + k + '"]').value = p[k]; } return; }
      if (t.hasAttribute('data-addpk')) { var w = document.createElement('div'); w.className = 'row'; w.setAttribute('data-pi', ''); w.innerHTML = '<label class="f">كلمة من اسم الباقة<input type="text" data-pk0></label><label class="f">عدد التطبيقات<input type="text" data-pk1></label>'; box.querySelector('[data-pk]').appendChild(w); return; }
      if (t.hasAttribute('data-addsec')) { var d = document.createElement('div'); d.innerHTML = secHTML({ t: '', s: '', apps: [] }, Date.now()); box.querySelector('[data-secs]').appendChild(d.firstChild); return; }
      if (t.hasAttribute('data-del')) { t.closest('.sec').remove(); return; }
      if (t.hasAttribute('data-rmimg')) { var im = box.querySelector('[data-pimg]'); im.hidden = true; im.removeAttribute('src'); t.hidden = true; return; }
    });
    box.querySelector('[data-up]').addEventListener('change', function () {
      var f = this.files && this.files[0], s = box.querySelector('[data-upst]'); if (!f) return;
      s.textContent = 'جاري رفع الصورة…';
      upload(f).then(function (u) { var im = box.querySelector('[data-pimg]'); im.src = u; im.hidden = false; box.querySelector('[data-rmimg]').hidden = false; s.textContent = 'تم رفع الصورة ✓ لا تنسى «حفظ ونشر»'; })
        .catch(function (e) { s.textContent = 'ما ارتفعت الصورة: ' + (e && e.message || e); });
      this.value = '';
    });
  }

  function tick() {
    var box = document.getElementById('fxr-st');
    if (!onPage()) { if (box) box.remove(); return; }
    if (!box) mount();
  }
  setInterval(tick, 500);
  window.addEventListener('popstate', function () { setTimeout(tick, 30); });
  document.addEventListener('inertia:navigate', function () { setTimeout(tick, 30); });
})();
