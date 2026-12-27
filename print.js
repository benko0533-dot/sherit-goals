/* הדפסה והורדה – פרויקטים או כל התוכנה. נטען אחרי קוד המסך, addons.js ו-board.js.
 * הכול מהנתונים שכבר במסך: מנהל מכל העובדים, עובד רק את שלו. לא נשמר ולא נשלח כלום. */
(function () {
  if (typeof render !== 'function' || !document.getElementById('main')) return;
  var css = document.createElement('style');
  css.textContent = [
    '#srch .flt{flex-wrap:wrap}#srchO{border:1.5px solid #12264A;background:#fff;color:#12264A;border-radius:999px;padding:0 16px;min-height:42px;font-size:14.5px;font-weight:700}',
    '#pq{position:fixed;inset:0;background:rgba(10,20,40,.6);z-index:920;display:grid;place-items:center;padding:14px;direction:rtl}#pq[hidden]{display:none}',
    '#pq .bx{background:#fff;color:#12212E;border-radius:16px;width:min(560px,100%);max-height:94vh;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box}',
    '#pq h2{margin:0;font-size:21px}#pq .l{font-size:14px;color:#4A5666;margin-bottom:6px}#pq button,#pq select{font-family:inherit}',
    '#pq .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}#pq .o{border:1.5px solid #B8C3D6;background:#fff;color:#12264A;border-radius:12px;min-height:48px;padding:8px 10px;font-size:15.5px;font-weight:700}#pq .o small{display:block;font-weight:400;font-size:13px;color:inherit;opacity:.8}',
    '#pq .o[aria-pressed=true]{background:#12264A;border-color:#12264A;color:#fff}#pq select{width:100%;font-size:16px;min-height:46px;border:1.5px solid #B8C3D6;border-radius:12px;padding:0 10px;background:#fff;color:inherit}',
    '#pq .n{background:#EEF2F8;border-radius:12px;padding:10px 12px;font-size:15px}#pq .go{border:0;background:#2E7D32;color:#fff;border-radius:12px;min-height:50px;font-size:16.5px;font-weight:700}#pq .go.x{background:#12264A}#pq .go:disabled{opacity:.45}',
    '#pq .c{border:0;background:transparent;color:#12264A;min-height:44px;font-size:15px;font-weight:700}',
    '#prt{display:none}',
    '@media print{@page{size:A4;margin:12mm}body.prt>*:not(#prt){display:none!important}html,body.prt{background:#fff!important;padding:0!important;margin:0!important;min-height:0!important;height:auto!important;max-width:none!important;overflow:visible!important;display:block!important}body.prt #prt{display:block!important}}',
    '#prt{direction:rtl;font-family:Arial,Helvetica,sans-serif;color:#111;font-size:11.5pt;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}#prt *{box-sizing:border-box;font-family:inherit}',
    '#prt h1{font-size:19pt;margin:0;color:#12264A}#prt .m{font-size:10.5pt;color:#444;margin:2px 0 12px;padding-bottom:8px;border-bottom:2px solid #12264A}#prt h2{font-size:14.5pt;margin:18px 0 6px;color:#12264A;break-after:avoid;page-break-after:avoid}#prt h2 small{font-size:10.5pt;font-weight:400;color:#444}',
    '#prt table{width:100%;border-collapse:collapse}#prt thead{display:table-header-group}#prt th{background:#E4EAF4;text-align:right;font-size:10.5pt;padding:5px 7px;border-bottom:1.5px solid #12264A}#prt td{padding:6px 7px;border-bottom:1px solid #C9D1DE;vertical-align:top;text-align:right}#prt tr{break-inside:avoid;page-break-inside:avoid}#prt .w{white-space:nowrap}',
    '#prt .a{list-style:none;margin:4px 0 0;padding:0;font-size:10.5pt}#prt .a li{padding:1px 18px 1px 0;position:relative}#prt .a li:before{content:"☐";position:absolute;right:0}#prt .a li.y:before{content:"☑"}#prt .a i{font-style:normal;color:#555}#prt .pj{font-size:9.5pt;border:1px solid #4A3191;color:#4A3191;border-radius:4px;padding:0 5px;white-space:nowrap}#prt .np{break-before:page;page-break-before:always}'
  ].join('');
  document.head.appendChild(css);

  var F = { what: 'prj', emp: '', q: '', act: true }, busy = false, er = '';
  var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'srchO'; btn.textContent = 'הדפסה והורדה';
  var flt = document.querySelector('#srch .flt'); if (flt) flt.appendChild(btn);
  var pq = document.createElement('div'); pq.id = 'pq'; pq.hidden = true; pq.setAttribute('role', 'dialog'); pq.setAttribute('aria-modal', 'true'); pq.setAttribute('aria-label', 'הדפסה והורדה'); document.body.appendChild(pq);
  var prt = document.createElement('div'); prt.id = 'prt'; document.body.appendChild(prt);

  function mgr() { return !!(D && D.me && D.me.isManager); }
  function src() { return mgr() ? M : D; }
  function heb(a, b) { return String(a || '').localeCompare(String(b || ''), 'he'); }
  function qKey(q) { var m = String(q || '').match(/(\d)\D+(\d{4})/); return m ? m[2] + m[1] : '9'; }
  function byQ(a, b) { return heb(qKey(a), qKey(b)); }
  function qName(a) { return a.q || 'ללא רבעון'; }
  function uniq(L) { return L.filter(function (x, i) { return x && L.indexOf(x) === i; }); }
  function nn(n, one, many) { return n === 1 ? one : n + ' ' + many; }
  function day() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + d.getFullYear(); }

  /* כל מה שיוצא, לפי הבחירה */
  function data() {
    var s = src(), by = {}, mas = {};
    s.masters.forEach(function (m) { mas[m.num] = m.title; });
    s.acts.forEach(function (c) { (by[c.ach] = by[c.ach] || []).push(c); });
    var A = s.achs.filter(function (a) { return (F.what === 'all' || a.prj) && (!F.emp || a.emp === F.emp) && (!F.q || qName(a) === F.q); })
      .map(function (a) { var c = by[a.id] || []; return { a: a, acts: c, n: c.length, d: c.filter(function (x) { return x.status === s.actDone; }).length, m: mas[a.master] || '' }; })
      .sort(function (x, y) { return heb(x.a.emp, y.a.emp) || byQ(x.a.q, y.a.q) || heb(x.a.name, y.a.name); });
    var E = uniq(A.map(function (x) { return x.a.emp; })).map(function (n) { var L = A.filter(function (x) { return x.a.emp === n; }); return { n: n, L: L, p: L.filter(function (x) { return x.a.prj; }).length, k: L.filter(hit).length, ac: sum(L, 'n'), ad: sum(L, 'd') }; });
    return { A: A, E: E, s: s, G: F.what === 'all' && mgr() && !F.emp ? s.masters.map(function (m) { var L = A.filter(function (x) { return x.a.master === m.num; }); return { m: m, n: L.length, k: L.filter(hit).length }; }).filter(function (g) { return g.n || !F.q; }) : [] };
  }
  function sum(L, k) { return L.reduce(function (t, x) { return t + x[k]; }, 0); }
  function hit(x) { return x.a.status === 'הושג'; }
  function title() { return (F.what === 'all' ? 'יעדים 2027' : 'פרויקטים 2027') + (F.emp ? ' – ' + F.emp : '') + (F.q ? ' – ' + F.q : ''); }

  function html(d) {
    var all = F.what === 'all', one = d.E.length === 1, h = '<h1>' + esc(title()) + '</h1><div class="m">שארית ישראל · ' + day().replace(/-/g, '/') + ' · ' + nn(d.A.length, all ? 'הישג אחד' : 'פרויקט אחד', all ? 'הישגים' : 'פרויקטים') + ' · ' + sum(d.A, 'd') + ' מתוך ' + sum(d.A, 'n') + ' פעולות בוצעו</div>';
    if (all && !one) h += '<h2>סיכום לפי עובד</h2><table><thead><tr><th>עובד</th><th>הישגים</th><th>הושגו</th><th>פרויקטים</th><th>פעולות שבוצעו</th></tr></thead><tbody>' + d.E.map(function (e) { return '<tr><td><b>' + esc(e.n || 'ללא עובד') + '</b></td><td>' + e.L.length + '</td><td>' + e.k + '</td><td>' + (e.p || '–') + '</td><td>' + e.ad + ' מתוך ' + e.ac + '</td></tr>'; }).join('') + '</tbody></table>';
    if (d.G.length) h += '<h2>תוכנית אב</h2><table><thead><tr><th class="w">מס\'</th><th>יעד</th><th>אחראי</th><th>הישגים</th><th>הושגו</th></tr></thead><tbody>' + d.G.map(function (g) { return '<tr><td class="w">' + esc(g.m.num) + '</td><td>' + esc(g.m.title) + '</td><td class="w">' + esc(g.m.owner || '–') + '</td><td>' + g.n + '</td><td>' + g.k + '</td></tr>'; }).join('') + '</tbody></table>';
    d.E.forEach(function (e, i) {
      h += '<h2' + (all && !one && !i ? ' class="np"' : '') + '>' + esc(e.n || 'ללא עובד') + ' <small>' + nn(e.L.length, all ? 'הישג אחד' : 'פרויקט אחד', all ? 'הישגים' : 'פרויקטים') + '</small></h2><table><thead><tr><th>' + (all ? 'הישג' : 'פרויקט') + '</th><th class="w" style="width:15%">רבעון</th><th class="w" style="width:12%">סטטוס</th><th class="w" style="width:12%">פעולות</th></tr></thead><tbody>' +
        e.L.map(function (x) {
          return '<tr><td><b>' + esc(x.a.name) + '</b>' + (all && x.a.prj ? ' <span class="pj">פרויקט</span>' : '') + (F.act && x.n ? '<ul class="a">' + x.acts.map(function (c) { return '<li' + (c.status === d.s.actDone ? ' class="y"' : '') + '>' + esc(c.t) + (c.note ? ' <i>(' + esc(c.note) + ')</i>' : '') + '</li>'; }).join('') + '</ul>' : '') + '</td><td class="w">' + esc(x.a.q || '–') + '</td><td class="w">' + esc(x.a.status || '–') + '</td><td class="w">' + (x.n ? x.d + ' מתוך ' + x.n : '–') + '</td></tr>';
        }).join('') + '</tbody></table>';
    });
    return h;
  }
  function print_() {
    var t = document.title, d = data(); if (!d.A.length) return;
    prt.innerHTML = html(d); document.title = title() + ' ' + day(); document.body.classList.add('prt'); pq.hidden = true;
    var end = function () { window.removeEventListener('afterprint', end); document.body.classList.remove('prt'); document.title = t; };
    window.addEventListener('afterprint', end);
    setTimeout(function () { window.print(); }, 60);
  }
  /* אקסל */
  function sheet(n, H, W, R) {
    var r = ['<row r="1" ht="26" customHeight="1">' + xc(n, 0, 1, 4) + '</row>', '<row r="2">' + xc('שארית ישראל · הופק: ' + day().replace(/-/g, '/'), 0, 2, 8) + '</row>', '<row r="3" ht="22" customHeight="1">' + H.map(function (h, i) { return xc(h, i, 3, 5); }).join('') + '</row>'];
    R.forEach(function (x, j) { r.push('<row r="' + (j + 4) + '">' + x.map(function (v, i) { return xc(v, i, j + 4); }).join('') + '</row>'); });
    return [n, xWs(r, W, { fz: 3, af: R.length ? 'A3:' + CL(H.length - 1) + (R.length + 3) : '' })];
  }
  function excel() {
    var d = data(), all = F.what === 'all', S = []; if (!d.A.length) return Promise.resolve();
    if (all) S.push(sheet('סיכום לפי עובד', ['עובד', 'הישגים', 'הושגו', 'פרויקטים', 'פעולות', 'פעולות שבוצעו'], [26, 11, 11, 12, 11, 16], d.E.map(function (e) { return [e.n, e.L.length, z(e.k), z(e.p), z(e.ac), z(e.ad)]; })));
    S.push(sheet(all ? 'הישגים' : 'פרויקטים', ['עובד', all ? 'הישג' : 'פרויקט', 'רבעון', 'סטטוס', 'פעולות', 'בוצעו'].concat(all ? ['פרויקט'] : [], ['תוכנית אב']), [22, 60, 13, 12, 10, 10].concat(all ? [10] : [], [60]), d.A.map(function (x) { return [x.a.emp, x.a.name, x.a.q || '', x.a.status || '', z(x.n), z(x.d)].concat(all ? [x.a.prj ? 'כן' : ''] : [], [x.m]); })));
    if (F.act) S.push(sheet('פעולות', ['עובד', all ? 'הישג' : 'פרויקט', 'פעולה', 'סטטוס', 'הערה'], [22, 46, 60, 13, 40], [].concat.apply([], d.A.map(function (x) { return x.acts.map(function (c) { return [x.a.emp, x.a.name, c.t, c.status || '', c.note || '']; }); }))));
    if (d.G.length) S.push(sheet('תוכנית אב', ["מס'", 'יעד', 'אחראי', 'תאריך יעד', 'הישגים', 'הושגו', 'הערות'], [8, 80, 20, 14, 11, 11, 40], d.G.map(function (g) { return [g.m.num, g.m.title, g.m.owner, g.m.target, z(g.n), z(g.k), g.m.notes]; })));
    return xBook(S).then(function (b) { save(b, title() + ' ' + day() + '.xlsx'); });
  }
  function z(n) { return Number(n) || 0; }

  function opts(L, v, t) { return '<option value="">' + t + '</option>' + L.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); }
  function draw() {
    if (pq.hidden) return;
    var s = src(); if (!s) { pq.innerHTML = '<div class="bx"><h2>הדפסה והורדה</h2><div class="n">טוען את כל הנתונים…</div><button type="button" class="c" data-o="x">סגירה</button></div>'; return; }
    var np = s.achs.filter(function (a) { return a.prj; }).length; if (!np && F.what === 'prj') F.what = 'all';
    var P = s.achs.filter(function (a) { return F.what === 'all' || a.prj; }), em = uniq(P.map(function (a) { return a.emp; })).sort(heb), qs = uniq(P.map(qName)).sort(byQ);
    if (F.emp && em.indexOf(F.emp) < 0) F.emp = ''; if (F.q && qs.indexOf(F.q) < 0) F.q = '';
    var d = data(), all = F.what === 'all', o = function (k, v, t, sub) { return '<button type="button" class="o" data-o="' + k + '" data-v="' + v + '" aria-pressed="' + (String(F[k]) === String(v)) + '">' + t + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; };
    pq.innerHTML = '<div class="bx"><h2>הדפסה והורדה</h2><div><div class="l">מה להוציא</div><div class="g">' + o('what', 'prj', 'רק פרויקטים', nn(np, 'פרויקט אחד', 'פרויקטים')) + o('what', 'all', 'כל התוכנה', nn(s.achs.length, 'הישג אחד', 'הישגים')) + '</div></div>' +
      '<div class="g">' + (mgr() ? '<div><label class="l" for="pqE">עובד</label><select id="pqE" data-s="emp">' + opts(em, F.emp, 'כולם') + '</select></div>' : '') + '<div><label class="l" for="pqQ">רבעון</label><select id="pqQ" data-s="q">' + opts(qs, F.q, 'כל הרבעונים') + '</select></div></div>' +
      '<div><div class="l">פירוט</div><div class="g">' + o('act', true, 'עם הפעולות') + o('act', false, 'רק השמות') + '</div></div>' +
      '<div class="n" role="status">' + (er ? esc(er) : d.A.length ? '<b>' + nn(d.A.length, all ? 'הישג אחד' : 'פרויקט אחד', all ? 'הישגים' : 'פרויקטים') + '</b>' + (mgr() ? ' · ' + nn(d.E.length, 'עובד אחד', 'עובדים') : '') + (F.act ? ' · ' + nn(sum(d.A, 'n'), 'פעולה אחת', 'פעולות') : '') : 'אין מה להוציא בבחירה הזאת') + '</div>' +
      '<div class="g"><button type="button" class="go" data-o="print"' + (d.A.length ? '' : ' disabled') + '>הדפסה או PDF</button><button type="button" class="go x" data-o="xl"' + (d.A.length && !busy ? '' : ' disabled') + '>' + (busy ? 'מכין…' : 'אקסל') + '</button></div><button type="button" class="c" data-o="x">סגירה</button></div>';
  }
  function show() {
    er = ''; if (!(D && D.me)) return; F.emp = F.q = ''; F.what = document.getElementById('srchP') && document.getElementById('srchP').getAttribute('aria-pressed') === 'true' ? 'prj' : F.what;
    pq.hidden = false; draw(); if (mgr() && !M) { loadMgr(); var n = 0, t = setInterval(function () { if (M || pq.hidden || ++n > 120) { clearInterval(t); if (!M) er = 'לא נטען. לנסות שוב'; draw(); } }, 250); }
    var b = pq.querySelector('.o'); if (b) b.focus();
  }
  btn.addEventListener('click', show);
  pq.addEventListener('click', function (e) {
    if (e.target === pq) { pq.hidden = true; return; }
    var b = e.target.closest('[data-o]'); if (!b) return; e.stopPropagation(); var k = b.getAttribute('data-o'), v = b.getAttribute('data-v');
    if (k === 'x') { pq.hidden = true; btn.focus(); } else if (k === 'print') print_();
    else if (k === 'xl') { busy = true; er = ''; draw(); excel().catch(function (x) { er = 'הקובץ לא נוצר: ' + (x && x.message || x); }).then(function () { busy = false; draw(); }); }
    else { F[k] = k === 'act' ? v === 'true' : v; er = ''; draw(); }
  });
  pq.addEventListener('change', function (e) { var k = e.target.getAttribute('data-s'); if (k) { F[k] = e.target.value; draw(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pq.hidden) { pq.hidden = true; btn.focus(); } });

/* --- כתיבת קובץ אקסל --- */
const XE=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u2066-\u2069\ufffe\uffff]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const CL=i=>{let s="";for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const xc=(v,c,r,s)=>{const a=CL(c)+r;if(v==null||v==="")return s===undefined||s===0?"":`<c r="${a}" s="${s}"/>`;if(typeof v==="object")return v.f?`<c r="${a}" s="${s}"><f>${XE(v.f)}</f><v>${v.v}</v></c>`:`<c r="${a}" s="${s===6||s===7?s:3}"><v>${v.p}</v></c>`;if(typeof v==="number"&&isFinite(v))return `<c r="${a}" s="${s||2}"><v>${v}</v></c>`;return `<c r="${a}" s="${s||1}" t="inlineStr"><is><t xml:space="preserve">${XE(String(v).slice(0,32000))}</t></is></c>`};
const xWs=(rows,cols,o)=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView rightToLeft="1" showGridLines="0" workbookViewId="0">${o.fz?`<pane ySplit="${o.fz}" topLeftCell="A${o.fz+1}" activePane="bottomLeft" state="frozen"/>`:""}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="17"/><cols>${cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.join("")}</sheetData>${o.af?`<autoFilter ref="${o.af}"/>`:""}${o.hl||""}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[i]=c>>>0}return u=>{let c=~0;for(let i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return ~c>>>0}})();
async function zip(F){const E=new TextEncoder(),out=[],cd=[];let off=0;const le=(n,b)=>{const a=[];for(let i=0;i<b;i++)a.push(Math.floor(n/2**(8*i))&255);return a};
for(const [n,s] of F){const N=E.encode(n),u=E.encode(s),crc=CRC(u);let z=u,m=0;if(typeof CompressionStream==="function"){try{z=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());m=8}catch(e){z=u;m=0}}
const h=[...le(20,2),...le(2048,2),...le(m,2),...le(0,2),...le(23585,2),...le(crc,4),...le(z.length,4),...le(u.length,4),...le(N.length,2),0,0];
const L=new Uint8Array([80,75,3,4,...h]);out.push(L,N,z);cd.push(new Uint8Array([80,75,1,2,20,0,...h,0,0,0,0,0,0,0,0,0,0,...le(off,4)]),N);off+=L.length+N.length+z.length}
const sz=cd.reduce((t,x)=>t+x.length,0),c=F.length;return new Blob([...out,...cd,new Uint8Array([80,75,5,6,0,0,0,0,...le(c,2),...le(c,2),...le(sz,4),...le(off,4),0,0])],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const XST=(()=>{const F=(b,c,s)=>`<font>${b?"<b/>":""}<sz val="${s||11}"/><color rgb="FF${c}"/><name val="Arial"/></font>`,L=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`,X=(n,f,l,b,a)=>`<xf numFmtId="${n}" fontId="${f}" fillId="${l}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${a||""}/></xf>`,R=' horizontal="right" readingOrder="2"';
return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0;[Red]\\-#,##0"/><numFmt numFmtId="165" formatCode="0.0%;[Red]\\-0.0%"/></numFmts><fonts count="6">${F(0,"1B2B2E")}${F(1,"FFFFFF")}${F(1,"12264A",16)}${F(1,"12264A")}${F(0,"6B7B7E",10)}${F(0,"1D6B9A")}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${L("1F3A5F")}${L("E4EAF4")}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFDCE7E4"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">${X(0,0,0,0)}${X(0,0,0,1,R)}${X(164,0,0,1)}${X(165,0,0,1)}${X(0,2,0,0,R)}${X(0,1,2,0,R+' wrapText="1"')}${X(0,3,3,0,R)}${X(164,3,3,0)}${X(0,4,0,0,R)}${X(0,5,0,1,R)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`})();
async function xBook(S){const P="http://schemas.openxmlformats.org/",H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';return zip([["[Content_Types].xml",`${H}<Types xmlns="${P}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${S.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],["_rels/.rels",`${H}<Relationships xmlns="${P}package/2006/relationships"><Relationship Id="rId1" Type="${P}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],["xl/workbook.xml",`${H}<workbook xmlns="${P}spreadsheetml/2006/main" xmlns:r="${P}officeDocument/2006/relationships"><sheets>${S.map((s,i)=>`<sheet name="${XE(s[0].replace(/[\\\/?*\[\]:']/g," ").slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`],["xl/_rels/workbook.xml.rels",`${H}<Relationships xmlns="${P}package/2006/relationships">${S.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${P}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${S.length+1}" Type="${P}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],["xl/styles.xml",XST],...S.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,s[1]])])}
function save(b,n){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
})();
