/* vicherek.cz — interakce: filtr médií, automatická archivace akcí, horní lišta */
(function () {
  'use strict';

  /* ---------- Utils ---------- */
  var DAY = 86400000;
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysFrom(d) { return Math.round((d - today()) / DAY); }
  function whenLabel(start, end) {
    var n = daysFrom(start);
    if (n <= 0 && daysFrom(end) >= 0) return n === 0 ? 'dnes' : 'právě probíhá';
    if (n === 1) return 'zítra';
    if (n <= 4) return 'za ' + n + ' dny';
    return 'za ' + n + ' dní';
  }
  function $(id) { return document.getElementById(id); }
  function kids(el) { return el ? Array.prototype.slice.call(el.children) : []; }

  /* ---------- Rok v patičce ---------- */
  var y = $('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- Akce ---------- */
  var up = $('ev-up'), past = $('ev-past');
  if (up && past) {
    var t0 = today();
    // 1) Proběhlé akce přesunout do archivu
    kids(up).forEach(function (li) {
      var end = parse(li.dataset.end || li.dataset.date);
      if (end < t0) past.appendChild(li);
    });
    // 2) Seřadit: nadcházející vzestupně, archiv sestupně
    kids(up).sort(function (a, b) { return parse(a.dataset.date) - parse(b.dataset.date); })
      .forEach(function (li) { up.appendChild(li); });
    kids(past).sort(function (a, b) { return parse(b.dataset.date) - parse(a.dataset.date); })
      .forEach(function (li) { past.appendChild(li); });
    // 3) Odpočet u nadcházejících
    kids(up).forEach(function (li) {
      var w = li.querySelector('.ev-when');
      if (w) w.textContent = whenLabel(parse(li.dataset.date), parse(li.dataset.end || li.dataset.date));
    });
    // 4) Prázdný stav
    var empty = $('ev-empty');
    if (empty) empty.hidden = kids(up).length > 0;

    // 5) Horní lišta = nejbližší akce
    var strip = $('strip'), first = kids(up)[0];
    if (strip && first) {
      var a = first.querySelector('a');
      var title = first.querySelector('.ev-title');
      var date = first.querySelector('.ev-date');
      $('strip-title').textContent = (title ? title.textContent : '') + (date ? ' · ' + date.textContent : '');
      $('strip-when').textContent = whenLabel(parse(first.dataset.date), parse(first.dataset.end || first.dataset.date));
      if (a) { strip.href = a.href; strip.target = '_blank'; strip.rel = 'noopener'; }
      strip.hidden = false;
    }

    // 6) Rok v nadpisu archivu (jen když jsou všechny akce z jednoho roku)
    var years = {};
    kids(past).forEach(function (li) { years[String(li.dataset.date).slice(0, 4)] = 1; });
    var ys = Object.keys(years), yh = document.querySelector('.archive-h span');
    if (yh) yh.textContent = ys.length === 1 ? '· ' + ys[0] : '';
    var archive = document.querySelector('.archive');
    if (archive) archive.hidden = kids(past).length === 0;

    // 7) Sbalení starších akcí
    var SHOW = 3, toggle = $('ev-toggle');
    var older = kids(past).slice(SHOW);
    if (toggle && older.length) {
      var label = toggle.querySelector('span');
      var open = false;
      var renderArchive = function () {
        older.forEach(function (li) { li.classList.toggle('is-hidden', !open); });
        toggle.setAttribute('aria-expanded', String(open));
        label.textContent = open ? 'Skrýt starší akce' : 'Zobrazit starší akce (' + older.length + ')';
      };
      toggle.hidden = false;
      toggle.addEventListener('click', function () { open = !open; renderArchive(); });
      renderArchive();
    }
  }

  /* ---------- Média ---------- */
  var list = $('mlist'), chipsBox = $('chips'), more = $('media-more');
  if (list && chipsBox) {
    var items = kids(list);
    var DEFS = [
      { key: 'all', label: 'Vše' },
      { key: 'tv', label: 'TV' },
      { key: 'clanek', label: 'Článek' },
      { key: 'podcast', label: 'Podcast' },
      { key: 'komentar', label: 'Komentář' }
    ];
    var LIMIT = 5;
    var state = { filter: 'all', expanded: false };
    var count = function (k) {
      return k === 'all' ? items.length : items.filter(function (li) { return li.dataset.kind === k; }).length;
    };

    var chips = DEFS.filter(function (d) { return count(d.key) > 0; }).map(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (d.key === 'all' ? '' : ' k-' + d.key);
      b.textContent = d.label + ' (' + count(d.key) + ')';
      b.dataset.key = d.key;
      b.addEventListener('click', function () { state.filter = d.key; renderMedia(); });
      chipsBox.appendChild(b);
      return b;
    });

    var renderMedia = function () {
      var shown = 0;
      var collapse = state.filter === 'all' && !state.expanded;
      items.forEach(function (li) {
        var match = state.filter === 'all' || li.dataset.kind === state.filter;
        var visible = match && (!collapse || shown < LIMIT);
        if (visible) shown++;
        li.classList.toggle('is-hidden', !visible);
      });
      chips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.key === state.filter)); });
      if (more) {
        more.hidden = !(state.filter === 'all' && items.length > LIMIT);
        more.setAttribute('aria-expanded', String(state.expanded));
        more.textContent = state.expanded ? 'Zobrazit méně' : 'Zobrazit všech ' + items.length + ' výstupů';
      }
    };
    if (more) more.addEventListener('click', function () { state.expanded = !state.expanded; renderMedia(); });
    renderMedia();
  }
})();
