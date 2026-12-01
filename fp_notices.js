/* fp_notices.js v1.0 (01 DEC 26) - TEM: "Company notices" tab (pilot request 01 DEC 26).
   Four cards: Network Report · Special Crew Briefings (+ SCB - Ferry Flights) · Flight Crew Notices · Flight Crew Memo,
   each document with its DocuNet page screenshots. Data comes in Claude's flight files (data.notices) - never in the public app code.
   Tap a page = full screen (FPWxc.view: pinch / double-tap zoom, swipe, pen kept per flight on this iPad). */
window.FPNotices = (function () {
  'use strict';
  var N = null, cur = 'tem';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function allDocs(g) { var a = (g.docs || []).slice(); (g.sub || []).forEach(function (s) { a = a.concat(s.docs || []); }); return a; }
  function docHtml(d, gi, key) {
    var meta = [d.rev ? 'Rev ' + esc(d.rev) : '', d.eff ? 'Effective ' + esc(d.eff) : '', d.exp ? 'Expires ' + esc(d.exp) : '', d.fleet ? esc(d.fleet) : ''].filter(Boolean).join(' · ');
    var flag = d.flag === 'flight' ? '<span class="ntc-flag fl">Affects this flight</span>' : '';
    var pages = (d.pages || []);
    var th = pages.length ? '<div class="ntc-pages">' + pages.map(function (p, i) {
      return '<button type="button" class="ntc-pg" data-nk="' + key + '" data-ni="' + i + '"><span class="ntc-th' + (p.w > p.h ? ' land' : '') + '"><img loading="lazy" decoding="async" src="' + p.src + '" alt=""></span><small>Page ' + p.page + '</small></button>';
    }).join('') + '</div>' : '<p class="ntc-nopg">' + (d.npages ? 'Pages not copied' : 'Listed in DocuNet - pages not copied') + '</p>';
    var more = (d.npages && pages.length && pages.length < d.npages) ? '<small class="ntc-more">' + pages.length + ' of ' + d.npages + ' pages' + (d.skipped ? ' · ' + esc(d.skipped) : '') + '</small>' : (d.skipped ? '<small class="ntc-more">' + esc(d.skipped) + '</small>' : '');
    return '<article class="ntc-doc' + (d.flag === 'flight' ? ' is-fl' : '') + '"><header><b class="ntc-num">' + esc(d.num) + '</b><span class="ntc-tt">' + esc(d.title) + '</span>' + flag + '</header>' +
      (meta ? '<div class="ntc-meta">' + meta + '</div>' : '') + (d.note ? '<p class="ntc-note">' + esc(d.note) + '</p>' : '') + th + more + '</article>';
  }
  var VIEW = {};
  function build() {
    var sec = $('v-tem'); if (!sec) return;
    var main = document.createElement('div'); main.className = 'brf-card ntc-main';
    while (sec.firstChild) main.appendChild(sec.firstChild);
    var nDocs = 0, nFl = 0; N.groups.forEach(function (g) { allDocs(g).forEach(function (d) { nDocs++; if (d.flag === 'flight') nFl++; }); });
    var tabs = document.createElement('div'); tabs.className = 'gtabs brf-tabs'; tabs.setAttribute('role', 'tablist');
    tabs.innerHTML = '<button type="button" role="tab" data-nt="tem">Threats &amp; mitigations</button><button type="button" role="tab" data-nt="ntc">Company notices' + (nFl ? ' <i class="ntc-badge">' + nFl + '</i>' : '') + '</button>';
    var pg = document.createElement('div'); pg.className = 'ntc-page'; pg.hidden = true;
    var h = '<div class="bar"><span>Company notices · DocuNet Notices &amp; Communications</span><small>Read ' + esc(N.read) + ' · ' + nDocs + ' documents, every page · ' + nFl + ' affect this flight · tap a page for full screen</small></div>';
    h += '<div class="ntc-jump">' + N.groups.map(function (g, gi) { var a = allDocs(g), f = a.filter(function (d) { return d.flag === 'flight'; }).length;
      return '<button type="button" data-ng="' + gi + '">' + esc(g.icon || '') + ' ' + esc(g.title) + ' <small>' + a.length + ' document' + (a.length === 1 ? '' : 's') + (f ? ' · <b>' + f + ' affect this flight</b>' : '') + '</small></button>'; }).join('') + '</div>';
    N.groups.forEach(function (g, gi) {
      var a = allDocs(g), f = a.filter(function (d) { return d.flag === 'flight'; }).length, newest = a.map(function (d) { return d.eff; }).filter(Boolean)[0] || '';
      h += '<details class="ntc-card" id="ntc-g' + gi + '"' + (f || gi === 0 ? ' open' : '') + '><summary><span class="ntc-ic">' + esc(g.icon || '') + '</span><b>' + esc(g.title) + '</b>' +
        '<span class="ntc-cnt">' + a.length + ' document' + (a.length === 1 ? '' : 's') + (f ? ' · <em>' + f + ' affect this flight</em>' : '') + '</span></summary><div class="ntc-body">';
      (g.docs || []).forEach(function (d, di) { var k = gi + '_' + di; VIEW[k] = d; h += docHtml(d, gi, k); });
      (g.sub || []).forEach(function (s, si) { h += '<div class="ntc-sub"><div class="ntc-subh">' + esc(s.title) + '</div>';
        (s.docs || []).forEach(function (d, di) { var k = gi + 's' + si + '_' + di; VIEW[k] = d; h += docHtml(d, gi, k); }); h += '</div>'; });
      h += '</div></details>';
    });
    pg.innerHTML = h;
    sec.appendChild(tabs); sec.appendChild(main); sec.appendChild(pg);
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-nt]'); if (b) show(b.dataset.nt); });
    pg.addEventListener('click', function (e) {
      var p = e.target.closest('[data-nk]'); if (p) { var d = VIEW[p.dataset.nk]; if (d && window.FPWxc && window.FPWxc.view) window.FPWxc.view(d.pages, +p.dataset.ni, 'fp.ntc.' + ((window.FPRec && window.FPRec.id) || 'x') + '.' + d.id); return; }
      var j = e.target.closest('[data-ng]'); if (j) { var c = $('ntc-g' + j.dataset.ng); if (c) { c.open = true; c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    });
    show(cur);
  }
  function show(t) {
    var sec = $('v-tem'); if (!sec) return; cur = t;
    var m = sec.querySelector(':scope > .ntc-main'), p = sec.querySelector(':scope > .ntc-page'); if (!m || !p) return;
    m.hidden = t === 'ntc'; p.hidden = t !== 'ntc';
    sec.querySelectorAll(':scope > .brf-tabs [data-nt]').forEach(function (b) { var o = b.dataset.nt === t; b.classList.toggle('on', o); b.setAttribute('aria-selected', o ? 'true' : 'false'); });
    window.scrollTo(0, 0);
  }
  function init(D) {
    N = D && D.notices && D.notices.groups && D.notices.groups.length ? D.notices : null;
    var sec = $('v-tem'); if (!N || !sec || sec.querySelector(':scope > .brf-tabs')) return;
    build();
  }
  return { init: init, show: show };
})();
