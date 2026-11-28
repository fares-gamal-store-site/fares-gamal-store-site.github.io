/* FARES GAMAL STORE - shared core. No innerHTML with user data anywhere: everything goes through h() / textContent. */
(function () {
  'use strict';
  var SB_URL = 'https://bcvhzqtfqearpyxgiwpe.supabase.co';
  var SB_KEY = 'sb_publishable_kMVc0BgcshbhrHNPxShliw_iNJAy8FO'; // publishable key: public by design, RLS protects data
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  var FG = { sb: sb, SB_URL: SB_URL };
  window.FG = FG;

  /* ---------- DOM helper ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'href') el.setAttribute('href', safeUrl(v));
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  FG.h = h;
  function $(s, r) { return (r || document).querySelector(s); }
  FG.$ = $;
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  FG.clear = clear;

  /* ---------- URL safety: only https links to known hosts ---------- */
  var OK_HOSTS = ['chat.whatsapp.com', 'whatsapp.com', 'wa.me', 'bcvhzqtfqearpyxgiwpe.supabase.co'];
  function safeUrl(u) {
    try {
      if (u.charAt(0) === '#' || /^[a-z0-9_-]+\.html(\?[^\s]*)?(#[^\s]*)?$/i.test(u) || u === 'index.html') return u;
      var p = new URL(u);
      if (p.protocol === 'https:' && OK_HOSTS.indexOf(p.hostname) > -1) return p.href;
    } catch (e) {}
    return '#';
  }
  FG.safeUrl = safeUrl;
  function digits(n) { return String(n || '').replace(/[^0-9]/g, ''); }
  function waLink(num, text) {
    var d = digits(num);
    if (d.charAt(0) === '0') d = '20' + d.slice(1);
    return 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  FG.waLink = waLink;
  FG.digits = digits;

  /* ---------- formatting ---------- */
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  FG.fmtDate = function (iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var hh = d.getHours() % 12 || 12, mm = ('0' + d.getMinutes()).slice(-2);
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ' · ' + hh + ':' + mm + (d.getHours() >= 12 ? ' م' : ' ص');
  };
  FG.fmtPrice = function (p) { return (p === null || p === undefined) ? 'على الاتفاق' : Number(p).toLocaleString('en-US') + ' ج.م'; };

  /* ---------- settings / auth state ---------- */
  var _settings = null;
  FG.settings = function () {
    if (_settings) return _settings;
    _settings = sb.from('site_settings').select('key,value').then(function (r) {
      var o = {};
      (r.data || []).forEach(function (x) { o[x.key] = x.value; });
      return o;
    }, function () { return {}; });
    return _settings;
  };
  FG.me = null;
  FG.loadMe = function () {
    return sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { FG.me = null; return null; }
      return sb.from('profiles').select('id,email,username,phone,role,banned').eq('id', s.user.id).maybeSingle().then(function (p) {
        FG.me = p.data || null;
        return FG.me;
      });
    });
  };
  FG.isAdmin = function () { return !!(FG.me && !FG.me.banned && (FG.me.role === 'admin' || FG.me.role === 'owner')); };
  FG.isOwner = function () { return !!(FG.me && !FG.me.banned && FG.me.role === 'owner'); };

  /* ---------- error text ---------- */
  FG.errText = function (e) {
    var m = (e && (e.message || e.error_description)) || '';
    if (/rate_limit_ads/.test(m)) return 'وصلت للحد الأقصى للإعلانات في الساعة. جرب بعد شوية.';
    if (/too_many_pending/.test(m)) return 'عندك إعلانات كتير لسه مستنية المراجعة.';
    if (/rate_limit/.test(m)) return 'عملت طلبات كتير. جرب بعد شوية.';
    if (/row-level security|permission denied|forbidden/i.test(m)) return 'مش مسموحلك بالعملية دي (أو حسابك محظور).';
    if (/Invalid login/i.test(m)) return 'الإيميل أو كلمة السر غلط.';
    if (/Email not confirmed/i.test(m)) return 'لازم تأكد الإيميل الأول. شوف الرسالة اللي وصلتلك.';
    if (/already registered|already been registered/i.test(m)) return 'الحساب ده مسجل قبل كده بنفس الإيميل. سجّل دخول بدل ما تعمل حساب جديد.';
    if (/duplicate key|unique/i.test(m)) return 'الاسم أو البيانات دي مستخدمة قبل كده.';
    if (/violates check/i.test(m)) return 'في بيانات مش مطابقة للشروط. راجع الحقول.';
    if (/rate limit|too many/i.test(m)) return 'محاولات كتير. استنى شوية وجرب تاني.';
    if (/no_pending_transfer/.test(m)) return 'مفيش طلب نقل ملكية على إيميلك.';
    if (/cannot_ban_staff/.test(m)) return 'مينفعش تحظر مالك أو أدمن.';
    return 'حصلت مشكلة. جرب تاني.';
  };
  FG.msg = function (el, kind, text) { el.className = 'msg ' + kind; el.textContent = text; };

  /* ---------- bottom nav ---------- */
  FG.nav = function (active) {
    var items = [
      ['index.html', 'الرئيسية', 'home'],
      ['section.html?g=ff', 'الحسابات', 'accounts'],
      ['channel.html', 'القناة', 'channel'],
      ['index.html#shahn', 'الشحن', 'shahn'],
      ['login.html', FG.me ? 'حسابي' : 'دخول', 'login']
    ];
    var nav = h('nav', { class: 'bnav' });
    items.forEach(function (it) {
      if (it[2] === 'channel') {
        nav.appendChild(h('a', { href: it[0], class: 'mid' + (active === it[2] ? ' on' : '') }, h('span', { class: 'bub' }, h('span', { text: 'FG' })), it[1]));
      } else {
        nav.appendChild(h('a', { href: it[0], class: active === it[2] ? 'on' : '' }, it[1]));
      }
    });
    document.body.appendChild(nav);
  };

  /* ---------- post / ad card ---------- */
  FG.card = function (o) {
    // o: {name, badge, date, image, tag, title, text, price, waText, waNum, detailsHref, actions[]}
    var im = h('div', { class: 'im' });
    if (o.image) {
      var img = h('img', { alt: '', loading: 'lazy' });
      var s = safeUrl(o.image);
      if (s !== '#') img.setAttribute('src', s);
      im.appendChild(img);
    } else if (o.image === null && o.noImage !== false) {
      im.appendChild(h('div', { class: 'noimg', text: 'FG' }));
    }
    if (o.tag) im.appendChild(h('span', { class: 'tag', text: o.tag }));
    var bd = h('div', { class: 'bd' });
    if (o.waNum) bd.appendChild(h('a', { class: 'wa', href: waLink(o.waNum, o.waText), rel: 'noopener', target: '_blank' }, 'تواصل عبر واتساب'));
    if (o.title) bd.appendChild(h('h3', { text: o.title }));
    if (o.text) bd.appendChild(h('div', { class: 'tx', text: o.text }));
    if (o.price !== undefined && o.showPrice) bd.appendChild(h('div', { class: 'pb' }, h('span', { text: 'السعر' }), h('b', { text: FG.fmtPrice(o.price) })));
    if (o.detailsHref) bd.appendChild(h('a', { class: 'more', href: o.detailsHref }, 'عرض التفاصيل ←'));
    if (o.actions) bd.appendChild(h('div', { class: 'acts' }, o.actions));
    return h('div', { class: 'pc' },
      h('div', { class: 'ph' }, h('div', { class: 'av' }), h('div', { class: 'nm' }, o.name || '', o.badge ? h('i', { text: o.badge }) : null)),
      o.date ? h('span', { class: 'dt', text: FG.fmtDate(o.date) }) : null,
      im, bd);
  };

  FG.numsRow = function (nums) {
    var w = h('div', { class: 'nums' });
    (nums || []).forEach(function (n) { w.appendChild(h('a', { href: waLink(n), target: '_blank', rel: 'noopener', text: String(n) })); });
    return w;
  };

  /* ---------- page boot ---------- */
  FG.boot = function (page, fn) {
    document.addEventListener('DOMContentLoaded', function () {
      FG.loadMe().then(function () {
        FG.nav(page);
        return fn();
      }).catch(function (e) { if (window.console) console.error(e); });
    });
  };
})();
