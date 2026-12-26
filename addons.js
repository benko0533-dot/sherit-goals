/* תוספות למסך יעדים 2027 – נטען אחרי קוד המסך שמגיע מ-Apps Script.
 * חיפוש חופשי: מנהל מחפש בכל הנתונים, עובד רק בהישגים ובפעולות שלו.
 * סימון "פרויקט" על הישג קיים + סינון לפיו (בלי רשימה נפרדת). רק מנהל מסמן.
 * אם התוספת נכשלת – האפליקציה ממשיכה לעבוד כרגיל. */
(function () {
  if (typeof render !== 'function' || !document.getElementById('main')) return;
  var MAX = 12, more = {}, onlyP = false, ret = null, pos = null, mainY = 0, was = false;

  var css = document.createElement('style');
  css.textContent =
    '#srch{padding:12px 16px 0}#srch.off{display:none}' +
    '#srch .sbox{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:0 12px;min-height:46px}' +
    '#srch .sbox:focus-within{border-color:var(--navy3)}' +
    '#srch input{flex:1;min-width:0;border:0;outline:0;background:transparent;font-size:16px;padding:10px 0}' +
    '#srch input::-webkit-search-cancel-button{display:none}' +
    '#srchX{border:0;background:var(--line2);border-radius:50%;width:30px;height:30px;font-size:15px;line-height:1;flex:none}' +
    '#srchRes{padding:12px 16px 100px;display:flex;flex-direction:column;gap:10px}' +
    '#srchRes h2{margin:4px 0 0;font-size:15px}' +
    '#srchRes .sr{display:block;width:100%;text-align:right;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;min-height:48px}' +
    '#srchRes .sr b{display:block;font-size:14.5px}#srchRes .sr span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}' +
    '#srch .flt{display:flex;gap:8px;margin-top:8px}' +
    '#srchP{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:0 16px;min-height:42px;font-size:14.5px;font-weight:700}' +
    '#srchP[aria-pressed=true]{background:#5B3FA8;border-color:#5B3FA8;color:#fff}' +
    '.goBack{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;border:0;background:#12264A;color:#fff;border-radius:10px;min-height:44px;padding:0 16px;font-size:15px;font-weight:700;margin-bottom:8px}' +
    '.prjTag{display:inline-block;background:#ECE6FA;color:#4A3191;border-radius:6px;padding:1px 8px;font-size:12px;font-weight:700;margin-inline-start:6px;white-space:nowrap}' +
    '.prjBtn{border:1.5px solid #5B3FA8;background:#fff;color:#4A3191;border-radius:10px;min-height:44px;padding:0 14px;font-size:14px;font-weight:700;flex:none}' +
    '.prjBtn[aria-pressed=true]{background:#ECE6FA}' +
    '#srchRes .srw{display:flex;gap:8px;align-items:stretch}#srchRes .srw .sr{flex:1;min-width:0}' +
    '#srchRes mark{background:#FFE9A8;color:inherit;border-radius:3px}' +
    '#srchRes .smore{border:0;background:transparent;color:var(--blue);font-weight:700;padding:8px;min-height:40px}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'srch'; box.className = 'off';
  box.innerHTML = '<div class="sbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B7585" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
    '<input id="srchQ" type="search" autocomplete="off" enterkeyhint="search" aria-label="חיפוש חופשי">' +
    '<button type="button" id="srchX" aria-label="ניקוי החיפוש" style="display:none">✕</button></div>' +
    '<div class="flt"><button type="button" id="srchP" aria-pressed="false">פרויקטים</button></div>';
  var res = document.createElement('div');
  res.id = 'srchRes'; res.style.display = 'none';
  var main = document.getElementById('main');
  main.parentNode.insertBefore(box, main);
  main.parentNode.insertBefore(res, main);
  var inp = document.getElementById('srchQ'), x = document.getElementById('srchX'), pb = document.getElementById('srchP');

  /* התעלמות מגרשיים, סימנים ואותיות סופיות */
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/["'׳״`]/g, '').replace(/[ךםןףץ]/g, function (c) { return FIN[c]; })
      .replace(/[^0-9a-zא-ת%]+/g, ' ').trim();
  }
  function nA(n) { return n === 1 ? 'הישג אחד' : n + ' הישגים'; }
  function hit(words, text) { var n = norm(text); return words.every(function (w) { return n.indexOf(w) >= 0; }); }
  /* הדגשת המילים שנמצאו */
  function mk(text, words) {
    return String(text == null ? '' : text).split(/(\s+)/).map(function (t) {
      var n = norm(t);
      return n && words.some(function (w) { return n.indexOf(w) >= 0; }) ? '<mark>' + esc(t) + '</mark>' : esc(t);
    }).join('');
  }
  function row(a, v, title, sub, words) {
    return '<button type="button" class="sr" data-a="' + a + '" data-v="' + esc(v) + '"><b>' + mk(title, words) + '</b><span>' + mk(sub, words) + '</span></button>';
  }
  /* כפתור הסימון. רק למנהל */
  function pBtn(a) {
    return '<button type="button" class="prjBtn" data-prj="' + esc(a.id) + '" aria-pressed="' + !!a.prj + '">' + (a.prj ? '✓ פרויקט' : '+ פרויקט') + '</button>';
  }
  /* שמירה בגיליון (עמודת "פרויקט" בלשונית הישגים) */
  function togglePrj(id) {
    var a = (M && M.achById && M.achById[id]) || achById(id); if (!a) return;
    var on = !a.prj;
    [M && M.achById && M.achById[id], achById(id)].forEach(function (z) { if (z) z.prj = on; });
    toast('שומר…'); render();
    google.script.run
      .withSuccessHandler(function (m) {
        setM(m); cachePut('M', m);
        var d = achById(id), z = M.achById[id]; if (d && z) d.prj = z.prj;
        cachePut(dKey(), D);
        toast(on ? 'סומן כפרויקט ✓' : 'הסימון הוסר ✓'); render();
      })
      .withFailureHandler(function (err) {
        [M && M.achById && M.achById[id], achById(id)].forEach(function (z) { if (z) z.prj = !on; });
        toast(errMsg(err), true); render();
      })
      .setAchProject(TOKEN, id, on);
  }
  /* חזרה מהישג לרשימה שממנה נכנסו (חיפוש או פרויקטים), לאותו מקום בדיוק */
  function goRet() {
    var t = ret; ret = null; if (!t) return;
    S.tab = t.tab; S.mtab = t.mtab; S.backTo = null;
    inp.value = t.q; onlyP = t.onlyP; more = t.more; was = true; mainY = t.mainY;
    if (D.viewing !== t.view) gotoEmp(t.view); else render();
    S.tab = t.tab; draw();
    setTimeout(function () { window.scrollTo(0, t.y); }, 0);
  }
  /* תגית "פרויקט" ליד השם בכל המסכים הקיימים, וכפתור סימון במסך ההישג */
  function decorate() {
    var P = {}, src = D && D.me && D.me.isManager && M ? M.achs.concat(D.achs) : (D && D.achs) || [];
    src.forEach(function (a) { if (a.prj) P[a.id] = 1; });
    main.querySelectorAll('[data-a="open"],[data-a="openAch"]').forEach(function (b) {
      if (!P[b.getAttribute('data-v')] || b.querySelector('.prjTag')) return;
      var n = b.querySelector('.name') || b.querySelector('b');
      if (n) n.insertAdjacentHTML('beforeend', '<span class="prjTag">פרויקט</span>');
    });
    var bk = main.querySelector('.back');
    if (S.tab === 'proj' && ret && bk && !main.querySelector('[data-ret]')) bk.insertAdjacentHTML('beforebegin', '<button type="button" class="goBack" data-ret="1">חזרה ' + (ret.onlyP ? 'לפרויקטים' : 'לתוצאות החיפוש') + '</button>');
    var t = main.querySelector('.ptitle'), a = t && S.tab === 'proj' && achById(S.ach);
    if (!a || t.nextElementSibling && t.nextElementSibling.classList.contains('prjRow')) return;
    if (D.me.isManager) t.insertAdjacentHTML('afterend', '<div class="prjRow">' + pBtn(a) + '</div>');
    else if (a.prj) t.insertAdjacentHTML('afterend', '<div class="prjRow"><span class="prjTag" style="margin:0">פרויקט</span></div>');
  }
  function group(key, title, items) {
    if (!items.length) return '';
    var show = more[key] ? items : items.slice(0, MAX);
    return '<h2>' + title + ' (' + items.length + ')</h2>' + show.join('') +
      (items.length > show.length ? '<button type="button" class="smore" data-more="' + key + '">להציג את כל ה-' + items.length + '</button>' : '');
  }

  function draw() {
    var on = !!(typeof D !== 'undefined' && D && D.me && TOKEN);
    box.className = on ? '' : 'off';
    if (!on) { inp.value = ''; onlyP = false; }
    var words = norm(inp.value).split(' ').filter(Boolean), active = on && (words.length > 0 || onlyP);
    if (active && !was) mainY = window.scrollY;
    if (!active && was) setTimeout(function () { if (!res.offsetHeight) window.scrollTo(0, mainY); }, 0); // חוזרים בדיוק למקום שבו היו
    was = active;
    x.style.display = inp.value ? '' : 'none';
    res.style.display = active ? '' : 'none';
    main.style.display = active ? 'none' : '';
    if (!on) return;
    var mgr = !!D.me.isManager;
    inp.placeholder = mgr ? 'חיפוש: הישג, פעולה, עובד, תוכנית אב…' : 'חיפוש בהישגים ובפעולות שלי…';
    var nP = ((mgr ? M : D) || { achs: [] }).achs.filter(function (a) { return a.prj; }).length;
    pb.textContent = 'פרויקטים' + (nP ? ' (' + nP + ')' : '');
    pb.setAttribute('aria-pressed', onlyP);
    if (!active) return;
    if (mgr && !M) { loadMgr(); res.innerHTML = '<div class="loading">טוען את כל הנתונים לחיפוש…</div>'; return; }

    var src = mgr ? M : D, achBy = {}, mBy = {}, cnt = {};
    src.masters.forEach(function (m) { mBy[m.num] = m.title; });
    src.achs.forEach(function (a) { achBy[a.id] = a; cnt[a.id] = [0, 0]; });
    src.acts.forEach(function (c) { var k = cnt[c.ach]; if (k) { k[1]++; if (c.status === src.actDone) k[0]++; } });
    var open = mgr ? 'openAch' : 'open';

    var achs = src.achs.filter(function (a) { return (!onlyP || a.prj) && hit(words, [a.name, a.emp, a.q, a.status, mgr ? '' : mBy[a.master]].join(' ')); })
      .sort(function (p, q) { return onlyP ? (p.emp || '').localeCompare(q.emp || '') || p.name.localeCompare(q.name) : hit(words, q.name) - hit(words, p.name); })
      .map(function (a) {
        var b = row(open, a.id, a.name, [a.emp, a.q || 'ללא רבעון', a.status, cnt[a.id][0] + '/' + cnt[a.id][1] + ' פעולות'].filter(Boolean).join(' · '), words);
        if (a.prj) b = b.replace('</b>', '<span class="prjTag" style="display:inline-block">פרויקט</span></b>');
        return mgr ? '<div class="srw">' + b + pBtn(a) + '</div>' : b;
      });
    var acts = onlyP ? [] : src.acts.filter(function (c) { return achBy[c.ach] && hit(words, c.t + ' ' + (c.note || '')); })
      .map(function (c) {
        var a = achBy[c.ach];
        return row(open, c.ach, (c.status === src.actDone ? '✓ ' : '') + c.t, [c.note, 'הישג: ' + a.name, a.emp, c.status].filter(Boolean).join(' · '), words);
      });
    var masters = !mgr || onlyP ? [] : src.masters.filter(function (m) { return hit(words, [m.num, m.title, m.owner, m.notes].join(' ')); })
      .map(function (m) {
        var n = src.achs.filter(function (a) { return a.master === m.num; }).length;
        return row('srMaster', m.num, m.num + '. ' + m.title, [nA(n), m.target ? 'יעד: ' + m.target : ''].filter(Boolean).join(' · '), words);
      });
    var staff = !mgr || onlyP ? [] : src.staff.filter(function (s) { return hit(words, s.name); })
      .map(function (s) {
        var n = src.achs.filter(function (a) { return a.emp === s.name; }).length;
        return row('viewEmp', s.name, s.name, nA(n) + ' · מעבר למסך של העובד', words);
      });
    var html = group('s', 'עובדים', staff) + group('h', onlyP ? 'פרויקטים' : 'הישגים', achs) + group('a', 'פעולות', acts) + group('m', 'תוכנית אב', masters);
    res.innerHTML = '<button type="button" class="goBack" data-back="1">חזרה להישגים</button>' + (html || (onlyP ? '<div class="empty">' + (nP ? 'אין פרויקט שמתאים לחיפוש.' : mgr ? 'עוד לא סומנו פרויקטים. מחפשים הישג ולוחצים "+ פרויקט".' : 'אין לך הישגים שסומנו כפרויקט.') + '</div>' : '') || '<div class="empty">לא נמצא כלום. אפשר לנסות מילה אחת או חלק ממילה.</div>');
  }

  function clear() { inp.value = ''; more = {}; onlyP = false; draw(); }
  inp.addEventListener('input', function () { more = {}; draw(); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') clear(); if (e.key === 'Enter') inp.blur(); });
  x.addEventListener('click', function () { inp.value = ''; more = {}; draw(); inp.focus(); });
  pb.addEventListener('click', function () { onlyP = !onlyP; more = {}; draw(); });
  // סימון פרויקט: לפני הקוד הקיים, כדי שהלחיצה לא תפתח את ההישג
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-ret]')) { e.stopPropagation(); e.preventDefault(); goRet(); return; }
    // מהרשימות הרגילות: זוכרים את המקום בכניסה להישג, וחוזרים אליו
    var o = main.contains(e.target) && e.target.closest('[data-a]');
    if (o) {
      var oa = o.getAttribute('data-a');
      if (S.tab !== 'proj' && (oa === 'open' || oa === 'openAch')) { pos = window.scrollY; ret = null; }
      else if (S.tab === 'proj' && o.classList.contains('back') && pos != null) { var y = pos; pos = null; ret = null; [0, 60].forEach(function (d) { setTimeout(function () { window.scrollTo(0, y); }, d); }); }
    }
    var b = e.target.closest('[data-prj]');
    if (!b) return;
    e.stopPropagation(); e.preventDefault(); togglePrj(b.getAttribute('data-prj'));
  }, true);
  res.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (m) { more[m.getAttribute('data-more')] = true; draw(); return; }
    if (e.target.closest('[data-back]')) { clear(); return; }
    var b = e.target.closest('.sr');
    if (!b) return;
    var act = b.getAttribute('data-a');
    if (act === 'open' || act === 'openAch') ret = { q: inp.value, onlyP: onlyP, more: more, y: window.scrollY, mainY: mainY, tab: S.tab === 'proj' ? 'home' : S.tab, mtab: S.mtab, view: D.viewing };
    was = false;
    if (b.getAttribute('data-a') === 'srMaster') {
      e.stopPropagation();
      var num = b.getAttribute('data-v');
      S.tab = 'mgr'; S.mtab = 'master'; S.form = null; clear(); render();
      var c = main.querySelector('[data-a="editMaster"][data-v="' + num + '"]');
      if (c) c.closest('.card').scrollIntoView({ block: 'center' });
      return;
    }
    setTimeout(clear, 0); // הלחיצה עצמה מטופלת בקוד הקיים של המסך
  });
  // מעבר לשונית למטה סוגר את החיפוש
  document.getElementById('nav').addEventListener('click', function () { was = false; ret = null; pos = null; if (inp.value || onlyP) clear(); });

  var _render = render;
  window.render = function () { _render.apply(this, arguments); try { draw(); decorate(); } catch (e) {} };
  if (typeof showLogin === 'function') {
    var _login = showLogin;
    window.showLogin = function () { _login.apply(this, arguments); inp.value = ''; box.className = 'off'; res.style.display = 'none'; main.style.display = ''; };
  }
  try { draw(); decorate(); } catch (e) {}
})();
