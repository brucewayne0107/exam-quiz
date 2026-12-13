'use strict';
// 每题图解：data/<书>.viz.bin（和题库同样 gzip + 异或），内容是 {题号: 图解}。
// 图解只用结构化数据（不收 HTML），这里统一转义后画成卡片，所以 AI 生成的内容混不进脚本。
var VZ = {}, VZ_BOOKS = null;
function vzLoad(b) {
  VZ = {};
  if (typeof DecompressionStream === 'undefined') { return; }
  // data/viz.json 列出有图解的书（不放进 books.json：那个由导出脚本整体重写）
  (VZ_BOOKS ? Promise.resolve(VZ_BOOKS) : getJSON('data/viz.json').then(function (x) { VZ_BOOKS = x; return x; }, function () { VZ_BOOKS = []; return []; })).then(function (list) {
    if (list.indexOf(b) < 0) { throw new Error('none'); }
    return fetch('data/' + b + '.viz.bin');
  }).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.arrayBuffer(); }).then(function (buf) {
    var u = new Uint8Array(buf), i, k = KEY.length;
    for (i = 0; i < u.length; i++) { u[i] ^= KEY.charCodeAt(i % k); }
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }).then(function (d) { if (book === b) { VZ = d || {}; if (!$('q').hidden && D) { drawQ(false); } } }, function () {});
}
function vzNum(v) {
  var n = Number(v); if (!isFinite(n)) { return esc(v); }
  var s = Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return (n < 0 ? '−' : '') + s;
}
function vzFlow(g) {
  var h = '<div class="vz-flow">';
  (g.steps || []).forEach(function (s, i) {
    h += '<div class="vz-step"><div class="vz-qn">' + (i + 1) + '</div><div class="vz-sb"><div class="vz-ask">' + esc(s.q) + '</div>' +
      '<div class="vz-ans ' + (s.ok === false ? 'no' : s.ok === true ? 'yes' : '') + '">' + (s.ok === false ? '✗ ' : s.ok === true ? '✓ ' : '→ ') + esc(s.a) + '</div>' +
      (s['else'] ? '<div class="vz-else">反过来：' + esc(s['else']) + '</div>' : '') + '</div></div>';
  });
  if (g.end) { h += '<div class="vz-end">' + esc(g.end) + '</div>'; }
  return h + '</div>';
}
function vzLine(g) {
  var pts = g.pts || [], n = pts.length, h = '<div class="vz-line"><div class="vz-axis">';
  pts.forEach(function (p, i) {
    var x = n > 1 ? i / (n - 1) * 100 : 50;
    h += '<div class="vz-pt' + (n > 1 && i === 0 ? ' first' : n > 1 && i === n - 1 ? ' last' : '') + '" style="left:' + x.toFixed(1) + '%"><i></i><b>' + esc(p.d) + '</b><span>' + esc(p.l) + '</span></div>';
  });
  h += '</div>';
  (g.spans || []).forEach(function (s) {
    var a = Math.max(0, Math.min(n - 1, s.a | 0)), b = Math.max(0, Math.min(n - 1, s.b | 0)), l = n > 1 ? a / (n - 1) * 100 : 0, w = n > 1 ? (b - a) / (n - 1) * 100 : 100;
    h += '<div class="vz-span ' + (s.ok === false ? 'no' : s.ok === true ? 'yes' : '') + '"><i style="margin-left:' + l.toFixed(1) + '%;width:' + Math.max(w, 4).toFixed(1) + '%"></i><span>' + (s.ok === false ? '✗ ' : s.ok === true ? '✓ ' : '') + esc(s.l) + '</span></div>';
  });
  return h + '</div>';
}
function vzVal(v, u) {
  if (v === undefined || v === '') { return ''; }
  u = u === undefined ? '$' : u;
  return u === '$' ? '$' + vzNum(v) : vzNum(v) + esc(u);
}
function vzCalc(g) {
  var rows = g.rows || [], max = 0, h = '<div class="vz-calc">', bu = g.u === undefined ? '$' : g.u;
  function unit(r) { return r.u === undefined ? bu : r.u; }
  rows.forEach(function (r) { var v = Math.abs(Number(r.v)); if (unit(r) === bu && isFinite(v) && v > max) { max = v; } });
  rows.forEach(function (r) {
    var v = Number(r.v), op = r.op || '', w = max && unit(r) === bu && isFinite(v) ? Math.abs(v) / max * 100 : 0, cls = op === '=' ? 'tot' : op === '-' || op === '−' ? 'neg' : '';
    h += '<div class="vz-row ' + cls + '"><div class="vz-op">' + esc(op === '-' ? '−' : op) + '</div><div class="vz-rb"><div class="vz-rl"><span>' + esc(r.l) + (r.tag ? ' <em>' + esc(r.tag) + '</em>' : '') + '</span><b>' + vzVal(r.v, unit(r)) + '</b></div>' +
      (w ? '<div class="vz-rbar"><i style="width:' + Math.max(w, 1.5).toFixed(1) + '%"></i></div>' : '') + (r.f ? '<div class="vz-f">' + esc(r.f) + '</div>' : '') + '</div></div>';
  });
  return h + '</div>';
}
function vzBar(g) {
  var ps = g.parts || [], tot = 0, h = '<div class="vz-bar">' + (g.l ? '<div class="vz-bl">' + esc(g.l) + '</div>' : '') + '<div class="vz-stack">';
  ps.forEach(function (p) { var v = Math.abs(Number(p.v)); if (isFinite(v)) { tot += v; } });
  ps.forEach(function (p, i) { var v = Math.abs(Number(p.v)); h += '<i class="c' + (i % 5) + '" style="width:' + (tot ? v / tot * 100 : 0).toFixed(1) + '%"></i>'; });
  h += '</div><div class="vz-leg">';
  ps.forEach(function (p, i) { h += '<span><i class="c' + (i % 5) + '"></i>' + esc(p.l) + ' <b>' + vzVal(p.v, g.u) + '</b></span>'; });
  return h + '</div></div>';
}
function vzVs(g) {
  var hl = g.hl, h = '<div class="vz-vs"><table>';
  if (g.h) { h += '<tr>' + g.h.map(function (c, i) { return '<th' + (i === hl ? ' class="hl"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>'; }
  (g.rows || []).forEach(function (r) { h += '<tr>' + r.map(function (c, i) { return (i === 0 ? '<th>' : '<td' + (i === hl ? ' class="hl"' : '') + '>') + esc(c) + (i === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; });
  return h + '</table>' + (typeof hl === 'number' && g.h && g.h[hl] ? '<div class="vz-note">本题 = <b>' + esc(g.h[hl]) + '</b></div>' : '') + '</div>';
}
function vzBox(g) { return '<div class="vz-box"><div class="vz-fx">' + esc(g.f) + '</div>' + (g.n ? '<div class="vz-note">' + esc(g.n) + '</div>' : '') + '</div>'; }
function vzJe(g) {
  var h = '<div class="vz-je"><table>';
  (g.rows || []).forEach(function (r) {
    var dr = r.dr !== undefined;
    h += '<tr class="' + (dr ? 'dr' : 'cr') + '"><td class="a">' + (dr ? 'Dr ' : 'Cr ') + esc(dr ? r.dr : r.cr) + '</td><td class="n">' + (dr ? vzNum(r.v) : '') + '</td><td class="n">' + (dr ? '' : vzNum(r.v)) + '</td></tr>';
  });
  return h + '</table></div>';
}
var VZ_DRAW = { je: vzJe, flow: vzFlow, line: vzLine, calc: vzCalc, bar: vzBar, vs: vzVs, box: vzBox };
var VZ_NAME = { je: '分录', flow: '判断路径', line: '时间线', calc: '计算', bar: '拆分', vs: '对比', box: '公式 / 规则' };
function vzHTML(id, big) {
  var v = VZ[id]; if (!v) { return ''; }
  var h = '<div class="vz' + (big ? ' big' : '') + '"><div class="vz-hd"><span>图解</span>' + (big ? '' : '<button data-vz="1">放大 ⤢</button>') + '</div>';
  if (v.one) { h += '<div class="vz-one">' + esc(v.one) + '</div>'; }
  (v.g || []).forEach(function (g) { var f = VZ_DRAW[g.t]; if (f) { h += '<div class="vz-g"><div class="vz-gt">' + esc(g.title || VZ_NAME[g.t]) + '</div>' + f(g) + '</div>'; } });
  if (v.mem && v.mem.length) { h += '<div class="vz-mem"><b>要背</b><ul>' + v.mem.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>'; }
  return h + '</div>';
}
function vzOpen() {
  var q = D.qs[pool[at]], o = $('vzp');
  o.innerHTML = '<div class="vzp-in"><div class="vzp-top"><span>' + esc(q.id) + ' · ' + esc(q.t) + '</span><button data-vzx="1">关闭 ✕</button></div>' + vzHTML(q.id, true) + '</div>';
  o.hidden = false; document.body.style.overflow = 'hidden'; o.scrollTop = 0;
}
function vzClose() { $('vzp').hidden = true; document.body.style.overflow = ''; }
document.addEventListener('click', function (e) {
  var t = e.target.closest('button'); if (!t) { return; }
  if (t.dataset.vz) { vzOpen(); } else if (t.dataset.vzx) { vzClose(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('vzp').hidden) { vzClose(); } });
