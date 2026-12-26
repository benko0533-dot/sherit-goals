/* מסך יעדים – תצוגה גדולה לקיר / מחשב / טלפון, לפי התמונה של מוטי.
 * למעלה: כמה הושג בכל יעד. מתחת: כל תחום, העובדים שבו, ומה החלק של כל אחד מהיעד.
 * הכול מחושב מתוך ההישגים עצמם – אין רשימה נוספת. נטען אחרי קוד המסך ו-addons.js. */
(function () {
  if (typeof render !== 'function' || !document.getElementById('main')) return;
  var B = null, open = false, sel = null, timer = null, ask = null, busy = false, err = '', view = 'goal';
  try { if (localStorage.getItem('sgBoardView') === 'emp') view = 'emp'; } catch (e) {}

  var css = document.createElement('style');
  css.textContent = [
    '#srchB{border:0;background:#12264A;color:#fff;border-radius:999px;padding:0 16px;min-height:42px;font-size:14.5px;font-weight:700}',
    '#bd{position:fixed;inset:0;z-index:900;overflow:auto;background:#0B1730;color:#EAF1FF;font-family:Arial,Helvetica,sans-serif;direction:rtl}',
    '#bd *,#bdD *{box-sizing:border-box}#bd button{font-family:inherit;cursor:pointer}',
    '#bd .in{max-width:1900px;margin:0 auto;padding:clamp(12px,1.4vw,28px);display:flex;flex-direction:column;gap:clamp(10px,1vw,20px);min-height:100%}',
    '#bd .top{display:flex;align-items:center;gap:20px;flex-wrap:wrap;background:#13244A;border-radius:16px;padding:14px 20px}',
    '#bd h1{margin:0;font-size:clamp(22px,2.3vw,44px);line-height:1.15;flex:none}',
    '#bd .all{flex:1;min-width:220px}#bd .all .t{display:flex;justify-content:space-between;font-size:clamp(14px,1.05vw,20px);margin-bottom:6px}',
    '#bd .bAct{display:flex;gap:8px;flex-wrap:wrap}',
    '#bd .b{border:1px solid #3C5690;background:transparent;color:#EAF1FF;border-radius:10px;min-height:42px;padding:0 14px;font-size:14.5px;font-weight:700}',
    '#bd .b.on{background:#1FB5A0;border-color:#1FB5A0;color:#06231F}#bd .b:disabled{opacity:.5}',
    '#bd .seg2{display:inline-flex;border:1px solid #3C5690;border-radius:10px;overflow:hidden}#bd .seg2 button{border:0;background:transparent;color:#EAF1FF;min-height:42px;padding:0 16px;font-size:14.5px;font-weight:700}#bd .seg2 button[aria-pressed=true]{background:#EAF1FF;color:#0B1730}',
    '#bd .eh{display:flex;align-items:center;gap:12px}#bd .eh .av{grid-row:auto;flex:none}#bd .eh .en{flex:1;min-width:0;font-size:clamp(18px,1.4vw,28px);font-weight:700}#bd .eh .bn{text-align:center;color:#FFD679;font-size:clamp(28px,2.4vw,46px);font-weight:700;line-height:1}#bd .card.lead{border-color:#C9A14A}#bd .card.lead .eh .av{background:#C9A14A;color:#2A1F05}',
    '#bd .g{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:center}#bd .g .bar{grid-column:1/3}',
    '#bd .bar{position:relative;height:clamp(9px,.8vw,15px);background:#263B69;border-radius:99px;overflow:hidden}',
    '#bd .bar i{position:absolute;top:0;bottom:0;right:0;left:auto;height:100%;display:block;border-radius:99px}#bd .bar .w{background:#4C76B8}#bd .bar .d{background:#35D6BE}',
    '#bd .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:clamp(8px,.8vw,16px)}',
    '#bd .tile{background:#33301F;border:1.5px solid #C9A14A;border-radius:14px;padding:10px 12px;text-align:center;color:#FFE9B8}',
    '#bd .tile b{display:block;font-size:clamp(28px,2.9vw,56px);line-height:1.1;color:#FFD679;font-variant-numeric:tabular-nums}',
    '#bd .tile span{display:block;font-size:clamp(14px,1.05vw,20px)}',
    '#bd .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,max(270px,15.2%)),1fr));gap:clamp(8px,.8vw,16px);flex:1;align-content:start}',
    '#bd .card{display:flex;flex-direction:column;gap:10px;text-align:right;background:#13244A;border:1px solid #2A4378;border-radius:16px;padding:14px 16px;color:inherit;width:100%;box-shadow:none;margin:0}',
    '#bd .card:hover,#bd .card:focus-visible{border-color:#35D6BE}',
    '#bd .ch{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:clamp(17px,1.3vw,26px);font-weight:700}',
    '#bd .ch em{font-style:normal;color:#35D6BE;font-variant-numeric:tabular-nums}',
    '#bd .sb{font-size:clamp(13.5px,.95vw,18px);color:#B7C8EA}',
    '#bd .p{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:3px 10px;align-items:center}',
    '#bd .av{grid-row:span 2;width:clamp(34px,2.5vw,48px);height:clamp(34px,2.5vw,48px);border-radius:50%;background:#2F4F8C;display:grid;place-items:center;font-size:clamp(13px,.95vw,18px);font-weight:700}',
    '#bd .p.lead .av{background:#C9A14A;color:#2A1F05}',
    '#bd .pn{font-size:clamp(14.5px,1.05vw,21px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bd .pv{font-size:clamp(14px,1vw,20px);font-weight:700;color:#35D6BE;font-variant-numeric:tabular-nums}',
    '#bd .p .bar{grid-column:2/4}',
    '#bd .ft{background:#13244A;border-radius:14px;padding:12px 18px;display:flex;gap:8px 28px;flex-wrap:wrap;justify-content:center;font-size:clamp(14px,1.1vw,21px)}',
    '#bd .key{display:inline-flex;align-items:center;gap:7px}#bd .key i{width:16px;height:10px;border-radius:9px;display:inline-block}',
    '#bd .msg{padding:60px 20px;text-align:center;font-size:19px}',
    '#bdD{position:fixed;inset:0;background:rgba(4,10,24,.72);z-index:910;display:grid;place-items:center;padding:14px}',
    '#bdD .dl{background:#fff;color:#12212E;border-radius:16px;width:min(680px,100%);max-height:92vh;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:12px}',
    '#bdD h2{margin:0;font-size:21px}#bdD h3{margin:8px 0 0;font-size:16px}#bdD .s{font-size:14px;color:#4A5666}',
    '#bdD .r{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #E3E8F0;padding-top:9px;flex-wrap:wrap}#bdD .r>div:first-child{flex:1;min-width:180px}',
    '#bdD .ok{flex:none;width:auto;background:#2E7D32;color:#fff;border:0;border-radius:10px;min-height:44px;padding:0 16px;font-size:15px;font-weight:700}',
    '#bdD .gh{background:#fff;color:#12264A;border:1px solid #B8C3D6;border-radius:10px;min-height:44px;padding:0 14px;font-size:15px;font-weight:700}',
    '#bdD input{font:inherit;font-size:16px;border:1px solid #B8C3D6;border-radius:9px;padding:9px 10px;min-height:44px;width:100%}#bdD input.n{width:110px}',
    '#bdD .f{display:grid;grid-template-columns:1fr 130px auto;gap:8px;align-items:end;background:#F3F5F9;border-radius:12px;padding:12px}#bdD label{font-size:13.5px;display:block;margin-bottom:4px}',
    '@media(max-width:560px){#bdD .f{grid-template-columns:1fr 110px}#bdD .f .ok{grid-column:1/-1}#bd .tiles{grid-template-columns:1fr 1fr 1fr}#bd .tile{padding:8px 4px}}'
  ].join('');
  document.head.appendChild(css);

  /* כפתור פתיחה ליד "פרויקטים" */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'srchB'; btn.textContent = 'מסך יעדים';
  var flt = document.querySelector('#srch .flt');
  if (flt) flt.appendChild(btn);
  btn.addEventListener('click', show);

  var bd = document.createElement('div'); bd.id = 'bd'; bd.style.display = 'none';
  bd.setAttribute('role', 'dialog'); bd.setAttribute('aria-label', 'מסך יעדים');
  document.body.appendChild(bd);
  var dd = document.createElement('div'); dd.id = 'bdD'; dd.style.display = 'none'; document.body.appendChild(dd);

  function fmt(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 }); }
  function pc(a, b) { if (!b) return 0; var v = a / b * 100; return v > 0 && v < 1 ? Math.round(v * 10) / 10 : Math.round(v); }
  function ini(n) { var p = String(n).trim().split(/\s+/); return (p[0] || '').charAt(0) + (p[1] || '').charAt(0); }
  function isDone(a) { return a.status === B.done; }
  function live(a) { return isDone(a) || a.status === 'פעיל' || !a.status; }

  /* חישוב כל תחום מתוך ההישגים */
  function calc(m) {
    var as = B.achs.filter(function (a) { return a.master === m.num && live(a); });
    var goal = m.goal || as.length, by = {}, done = 0, way = 0, ready = 0;
    as.forEach(function (a) {
      var e = by[a.emp] = by[a.emp] || { name: a.emp, done: 0, way: 0, n: 0 }, amt = a.amt || 1;
      if (isDone(a)) { e.done += amt; done += amt; }
      else { var part = a.n ? a.d / a.n * amt : 0; e.way += part; e.n++; way += part; if (a.n && a.d === a.n) ready++; }
    });
    var emps = Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return y.done - x.done || y.way - x.way || y.n - x.n; });
    return { m: m, as: as, goal: goal, done: done, way: way, ready: ready, emps: emps, own: !m.goal, inWay: as.filter(function (a) { return !isDone(a); }).length };
  }
  /* אותם הישגים, מקובצים לפי עובד: כמה הביא, ומה החלק שלו בכל יעד */
  function byEmp(L) {
    var E = {};
    L.forEach(function (c) {
      c.emps.forEach(function (e) {
        var x = E[e.name] = E[e.name] || { name: e.name, done: 0, n: 0, ready: 0, acts: 0, actsDone: 0, goals: [] };
        var mine = c.as.filter(function (a) { return a.emp === e.name; });
        mine.forEach(function (a) {
          x.acts += a.n; x.actsDone += a.d;
          if (isDone(a)) x.done++; else { x.n++; if (a.n && a.d === a.n) x.ready++; }
        });
        x.goals.push({ c: c, e: e });
      });
    });
    return Object.keys(E).map(function (k) { var x = E[k]; x.goals.sort(function (p, q) { return q.e.done / q.c.goal - p.e.done / p.c.goal || q.e.way / q.c.goal - p.e.way / p.c.goal; }); return x; })
      .sort(function (p, q) { return q.done - p.done || (q.acts ? q.actsDone / q.acts : 0) - (p.acts ? p.actsDone / p.acts : 0); });
  }
  function bar(d, w, goal) {
    var a = Math.min(100, goal ? d / goal * 100 : 0), b = Math.min(100, goal ? (d + w) / goal * 100 : 0);
    return '<div class="bar"><i class="w" style="width:' + b + '%"></i><i class="d" style="width:' + a + '%"></i></div>';
  }
  function nn(n, one, many) { return n === 1 ? one : fmt(n) + ' ' + many; }

  function draw() {
    if (!open) return;
    var mgr = D && D.me && D.me.isManager;
    var close = '<button type="button" class="b" data-b="close">סגירה</button>';
    if (!B) { bd.innerHTML = '<div class="msg">' + (err ? esc(err) : 'טוען את מסך היעדים…') + '<br><br>' + close + '</div>'; return; }
    var L = B.masters.map(calc).filter(function (c) { return c.m.goal || c.as.length; });
    var avg = L.length ? L.reduce(function (t, c) { return t + Math.min(100, c.goal ? c.done / c.goal * 100 : 0); }, 0) / L.length : 0;
    var avgW = L.length ? L.reduce(function (t, c) { return t + Math.min(100, c.goal ? (c.done + c.way) / c.goal * 100 : 0); }, 0) / L.length : 0;
    var tot = {}, doneN = 0, ready = 0;
    L.forEach(function (c) { ready += c.ready; c.as.forEach(function (a) { if (isDone(a)) { tot[a.emp] = (tot[a.emp] || 0) + 1; doneN++; } }); });
    var lead = Object.keys(tot).sort(function (x, y) { return tot[y] - tot[x]; }), ties = lead.filter(function (n) { return tot[n] === tot[lead[0]]; });
    var end = new Date(2027, 11, 31), days = Math.max(0, Math.ceil((end - new Date(B.now)) / 864e5));

    var h = '<div class="in"><div class="top"><h1>יעדים והישגים 2027</h1><div class="all"><div class="t"><b>הושלם ' + (pc(avg, 100)) + '%</b><span>ממוצע כל היעדים</span></div>' + bar(avg, avgW - avg, 100) + '</div><div class="bAct"><span class="seg2" role="group" aria-label="תצוגה"><button type="button" data-b="view" data-v="goal" aria-pressed="' + (view === 'goal') + '">לפי יעד</button><button type="button" data-b="view" data-v="emp" aria-pressed="' + (view === 'emp') + '">לפי עובד</button></span>'
      + (mgr ? '<button type="button" class="b' + (B.open ? ' on' : '') + '" data-b="share" ' + (busy ? 'disabled' : '') + '>' + (B.open ? 'פתוח לעובדים ✓' : 'לפתוח לעובדים') + '</button>' : '')
      + '<button type="button" class="b" data-b="full">מסך מלא</button>' + close + '</div></div>';
    h += '<div class="tiles">' + L.filter(function (c) { return c.m.goal; }).map(function (c) {
      return '<div class="tile"><b>' + fmt(c.done) + '</b><span>' + esc(c.m.short) + '</span><span>מתוך ' + fmt(c.goal) + '</span></div>';
    }).join('') + '</div><div class="cards">';
    if (view === 'emp') h += byEmp(L).map(function (x, i) {
      var top = x.goals.slice(0, 4), more = x.goals.length - top.length;
      return '<button type="button" class="card' + (i === 0 && x.done ? ' lead' : '') + '" data-b="sel" data-v="' + esc('@' + x.name) + '"><span class="eh"><span class="av" aria-hidden="true">' + esc(ini(x.name)) + '</span><span class="en">' + esc(x.name) + '</span><span class="bn">' + x.done + '</span></span>'
        + '<span class="sb">' + (x.done === 1 ? 'הישג אחד הושג' : x.done + ' הישגים הושגו') + (x.n ? ' · ' + nn(x.n, 'אחד בדרך', 'בדרך') : '') + ' · ' + x.actsDone + '/' + x.acts + ' פעולות' + (mgr && x.ready ? ' · ' + nn(x.ready, 'אחד מחכה לאישור', 'מחכים לאישור') : '') + '</span>'
        + top.map(function (g) {
          return '<span class="g"><span class="pn">' + esc(g.c.m.short) + '</span><span class="pv">' + (g.e.done ? pc(g.e.done, g.c.goal) + '% מהיעד' : nn(g.e.n, 'אחד בדרך', 'בדרך')) + '</span>' + bar(g.e.done, g.e.way, g.c.goal) + '</span>';
        }).join('') + (more > 0 ? '<span class="sb">ועוד ' + nn(more, 'תחום אחד', 'תחומים') + '</span>' : '') + '</button>';
    }).join('');
    else h += L.map(function (c) {
      var top = c.emps.slice(0, 4), more = c.emps.length - top.length;
      return '<button type="button" class="card" data-b="sel" data-v="' + esc(c.m.num) + '"><span class="ch"><span>' + esc(c.m.short) + '</span><em>' + pc(c.done, c.goal) + '%</em></span>' + bar(c.done, c.way, c.goal)
        + '<span class="sb">' + (c.own ? fmt(c.done) + ' מתוך ' + nn(c.goal, 'הישג אחד', 'הישגים') : fmt(c.done) + ' מתוך ' + fmt(c.goal)) + (c.inWay ? ' · ' + nn(c.inWay, 'אחד בדרך', 'בדרך') : '') + (mgr && c.ready ? ' · ' + nn(c.ready, 'אחד מחכה לאישור', 'מחכים לאישור') : '') + '</span>'
        + top.map(function (e, i) {
          return '<span class="p' + (i === 0 && e.done > 0 ? ' lead' : '') + '"><span class="av" aria-hidden="true">' + esc(ini(e.name)) + '</span><span class="pn">' + esc(e.name) + '</span><span class="pv">' + (e.done ? pc(e.done, c.goal) + '% מהיעד' : nn(e.n, 'אחד בדרך', 'בדרך')) + '</span>' + bar(e.done, e.way, c.goal) + '</span>';
        }).join('') + (more > 0 ? '<span class="sb">ועוד ' + nn(more, 'עובד אחד', 'עובדים') + '</span>' : '') + '</button>';
    }).join('');
    h += '</div><div class="ft"><span>' + (doneN ? 'הכי הרבה הישגים: <b>' + ties.map(esc).join(', ') + '</b> (' + tot[lead[0]] + ')' : 'מי יביא את ההישג הראשון?') + '</span><span>נותרו <b>' + days + '</b> ימים לסוף 2027</span>'
      + (mgr && ready ? '<span><b>' + ready + '</b> מחכים לאישור שלך</span>' : '')
      + '<span class="key"><i style="background:#35D6BE"></i>הושג</span><span class="key"><i style="background:#4C76B8"></i>בדרך</span></div></div>';
    bd.innerHTML = h;
    detail(L, mgr);
  }

  /* לחיצה על תחום: מה הושג, כמה אחוזים מהיעד ומי הביא. למנהל גם אישור והגדרת היעד */
  function detail(L, mgr) {
    var emp = sel && sel.charAt(0) === '@' ? sel.slice(1) : '', c = sel && L.filter(function (x) { return x.m.num === sel; })[0];
    if (emp) c = { emp: emp, as: [].concat.apply([], L.map(function (x) { return x.as.filter(function (a) { return a.emp === emp; }); })) };
    function of(a) { return emp ? L.filter(function (x) { return x.m.num === a.master; })[0] : c; }
    if (!c) { dd.style.display = 'none'; dd.innerHTML = ''; return; }
    var done = c.as.filter(isDone), rdy = c.as.filter(function (a) { return !isDone(a) && a.n && a.d === a.n; }), way = c.as.filter(function (a) { return !isDone(a) && !(a.n && a.d === a.n); });
    function askRow(a) {
      return '<div class="r"><div><b>' + esc(a.name) + '</b><div class="s">כמה זה מוסיף ליעד "' + esc(of(a).m.short) + '"?</div></div><input class="n" id="bdAmt" type="number" min="1" value="' + (a.amt || 1) + '" aria-label="כמה זה מוסיף ליעד"><button type="button" class="ok" data-b="yes" data-v="' + esc(a.id) + '">אישור</button><button type="button" class="gh" data-b="no">ביטול</button></div>';
    }
    function r(a, k) {
      if (ask === a.id) return askRow(a);
      var amt = a.amt || 1;
      return '<div class="r"><div><b>' + esc(a.name || 'הישג בעבודה') + '</b><div class="s">' + esc(emp ? of(a).m.short : a.emp) + (k === 'done' ? ' · ' + (of(a).m.goal ? '+' + fmt(amt) + ', ' : '') + pc(amt, of(a).goal) + '% מהיעד' : ' · ' + a.d + '/' + a.n + ' פעולות') + '</div></div>'
        + (mgr ? (k === 'done' ? '<button type="button" class="gh" data-b="undo" data-v="' + esc(a.id) + '">ביטול הושג</button>' : '<button type="button" class="' + (k === 'rdy' ? 'ok' : 'gh') + '" data-b="ask" data-v="' + esc(a.id) + '">הושג ✓</button>') : '') + '</div>';
    }
    dd.innerHTML = '<div class="dl" role="dialog" aria-label="' + esc(emp || c.m.short) + '"><div class="r" style="border:0;padding:0"><div>' + (emp ? '<h2>' + esc(emp) + '</h2><div class="s">כל ההישגים שלו שנספרים ביעדים</div>' : '<h2>' + esc(c.m.short) + ': ' + fmt(c.done) + ' מתוך ' + fmt(c.goal) + '</h2><div class="s">' + esc(c.m.title) + '</div>') + '</div><button type="button" class="gh" data-b="selOff">סגירה</button></div>'
      + (mgr && !emp ? '<div class="f"><div><label for="bdS">שם על המסך</label><input id="bdS" value="' + esc(c.m.short) + '"></div><div><label for="bdG">יעד במספר</label><input id="bdG" type="number" min="0" value="' + (c.m.goal || '') + '" placeholder="לפי הישגים"></div><button type="button" class="ok" data-b="goal">שמירה</button></div>' : '')
      + (done.length ? '<h3>הושג (' + done.length + ')</h3>' + done.map(function (a) { return r(a, 'done'); }).join('') : '<h3>' + (emp ? 'עוד אין הישג שאושר' : 'עוד לא הושג כאן כלום') + '</h3>')
      + (rdy.length ? '<h3>כל הפעולות בוצעו (' + rdy.length + ')</h3>' + rdy.map(function (a) { return r(a, 'rdy'); }).join('') : '')
      + (way.length ? '<h3>בדרך (' + way.length + ')</h3>' + way.map(function (a) { return r(a, 'way'); }).join('') : '') + '</div>';
    dd.style.display = '';
    if (busy) dd.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
  }

  function call1(fn, args, msg) {
    if (busy) return; busy = true; draw();
    var r = google.script.run.withSuccessHandler(function (b) { busy = false; ask = null; B = b; if (fn !== 'getBoard' && D.me.isManager) loadMgr(); if (msg) toast(msg); draw(); })
      .withFailureHandler(function (e) { busy = false; err = errMsg(e); if (B) toast(err, true); draw(); });
    r[fn].apply(r, [TOKEN].concat(args || []));
  }
  function show() {
    open = true; err = ''; bd.style.display = ''; document.body.style.overflow = 'hidden'; draw(); call1('getBoard');
    clearInterval(timer);
    timer = setInterval(function () { if (open && !sel && !document.hidden) call1('getBoard'); }, 5 * 60000); // מתעדכן לבד על הקיר
  }
  function hide() {
    open = false; sel = ask = null; clearInterval(timer); bd.style.display = dd.style.display = 'none'; document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen();
  }
  function click(e) {
    var t = e.target.closest('[data-b]');
    if (!t) { if (e.target === dd) { sel = ask = null; draw(); } return; }
    e.stopPropagation();
    var a = t.getAttribute('data-b'), v = t.getAttribute('data-v');
    if (a === 'close') return hide();
    if (a === 'sel') { sel = v; ask = null; return draw(); }
    if (a === 'view') { view = v; try { localStorage.setItem('sgBoardView', v); } catch (x) {} bd.scrollTop = 0; return draw(); }
    if (a === 'selOff') { sel = ask = null; return draw(); }
    if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); return; }
    if (a === 'share') return call1('setBoardOpen', [!B.open], B.open ? 'נסגר לעובדים' : 'פתוח עכשיו לכל העובדים ✓');
    if (a === 'ask') { ask = v; draw(); var i = document.getElementById('bdAmt'); if (i) i.select(); return; }
    if (a === 'no') { ask = null; return draw(); }
    if (a === 'yes') { var n = Number(document.getElementById('bdAmt').value); if (!(n > 0)) return toast('יש לכתוב מספר גדול מאפס', true); return call1('setAchDone', [v, true, n], 'הושג ✓'); }
    if (a === 'undo') return call1('setAchDone', [v, false, 0], 'הוחזר לפעיל');
    if (a === 'goal') { var s = document.getElementById('bdS').value.trim(); if (!s) return toast('יש לכתוב שם למסך', true); return call1('saveBoardGoal', [sel, s, document.getElementById('bdG').value], 'היעד נשמר ✓'); }
  }
  bd.addEventListener('click', click); dd.addEventListener('click', click);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { if (sel) { sel = ask = null; draw(); } else hide(); } });

  /* כניסה ישירה למסך: הוספת #board לכתובת (למסך על הקיר) */
  var _r = render, first = location.hash === '#board';
  window.render = function () { _r.apply(this, arguments); if (first && typeof D !== 'undefined' && D && D.me && TOKEN) { first = false; show(); } };
  if (typeof showLogin === 'function') { var _l = showLogin; window.showLogin = function () { hide(); B = null; _l.apply(this, arguments); }; }
  if (first && typeof D !== 'undefined' && D && D.me && TOKEN) { first = false; show(); }
})();
