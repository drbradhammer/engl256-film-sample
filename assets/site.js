/* You do not need to edit this file. Edit the .md files. */
(function () {
  'use strict';
  var MENU = [['', 'Films'], ['film-statement', 'Film Statement'], ['about', 'About'], ['crew', 'Crew'], ['resume', 'Resume'], ['contact', 'Contact']];
  var page = document.getElementById('page');
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function safe(u) { u = u.trim(); return /^(https?:|mailto:|#)/i.test(u) || !/^[a-z]+:/i.test(u) ? u : '#'; }
  function ytid(u) { var m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/.exec(u || ''); return m ? m[1] : ''; }
  function video(u) { var id = ytid(u); return id ? '<iframe class="video" src="https://www.youtube-nocookie.com/embed/' + id + '" title="Film" allowfullscreen></iframe>' : ''; }
  function inline(s) {
    return s.split('`').map(function (p, i) { return i % 2 ? '<code>' + esc(p) + '</code>' : fmt(p); }).join('');
  }
  function fmt(s) {
    return esc(s)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, a, u) { return '<img src="' + safe(u) + '" alt="' + a + '">'; })
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) { return '<a href="' + safe(u) + '">' + t + '</a>'; })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]<>]*)\]/g, '<span class="todo">[$1]</span>');
  }
  function md(text) {
    return text.split(/\n\s*\n/).map(function (b) {
      b = b.trim(); if (!b) return '';
      if (/^https?:\/\/\S+$/.test(b) && ytid(b)) return video(b);
      var lines = b.split('\n'), h = /^##\s+(.*)/.exec(lines[0]);
      if (/^>/.test(b)) { var n = 0; while (n < lines.length && /^>/.test(lines[n])) n++; return '<div class="hint">' + lines.slice(0, n).map(function (l) { return inline(l.replace(/^>\s?/, '')); }).join('<br>') + '</div>' + md(lines.slice(n).join('\n')); }
      if (h) return '<h2>' + inline(h[1]) + '</h2>' + md(lines.slice(1).join('\n'));
      if (/^-\s/.test(b)) return '<ul>' + lines.map(function (l) { return '<li>' + inline(l.replace(/^-\s*/, '')) + '</li>'; }).join('') + '</ul>';
      return '<p>' + lines.map(inline).join('<br>') + '</p>';
    }).join('');
  }
  /* "Name: value" lines at the top of a file, then the writing */
  function parse(t) {
    var f = {}, lines = t.replace(/\r/g, '').split('\n'), i = 0, m;
    while (i < lines.length && (m = /^([A-Z][A-Za-z]+):\s*(.*)$/.exec(lines[i]))) { f[m[1]] = m[2].trim(); i++; }
    f.body = lines.slice(i).join('\n'); return f;
  }
  function load(p) { return fetch(p, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(parse); }
  function filled(v) { return v && v.charAt(0) !== '['; }
  function poster(src, title) {
    return filled(src) ? '<img src="' + esc(safe(src)) + '" alt="Poster for ' + esc(title || '') + '">' : '<div class="ph">' + inline(title || '[Film title]') + '</div>';
  }
  function show() {
    var route = location.hash.replace(/^#\/?/, '').replace(/[^\w\-\/]/g, ''), top = route.split('/')[0];
    document.getElementById('nav').innerHTML = MENU.map(function (m) { return '<a href="#/' + m[0] + '"' + (m[0] === top ? ' aria-current="page"' : '') + '>' + m[1] + '</a>'; }).join('');
    load('settings.md').then(function (s) {
      document.getElementById('name').innerHTML = inline(s.Name || '[Your full name], Filmmaker');
      document.getElementById('note').textContent = s.Notice || '';
      document.getElementById('foot').innerHTML = '&copy; ' + inline(s.Name || '') + (s.Footnote ? '<span class="made">' + inline(s.Footnote) + '</span>' : '');
      document.title = (s.Name || 'Filmmaker portfolio').replace(/[\[\]]/g, '');
    });
    var done = function (html) { page.innerHTML = html; window.scrollTo(0, 0); };
    var fail = function () { done('<div class="empty">This page’s file is missing. Check its name.</div>'); };
    if (!route || route === 'films') return load('home.md').then(function (h) {
      return Promise.all(window.FILMS.map(function (id) {
        if ('films/' + id === h.Featured) return '';
        return load('films/' + id + '.md').then(function (f) {
          return '<a class="card" href="#/films/' + id + '">' + poster(f.Poster, f.Title) + '<p>' + inline(f.Title || '') + '<br><span class="sub">' + inline(f.Genre || '') + '</span></p>' + (f.Card ? '<p class="blurb">' + inline(f.Card) + '</p>' : '') + '</a>';
        }, function () { return ''; });
      })).then(function (cards) {
        var f = '#/' + esc(h.Featured || 'films'), cut = (h.body || '').split(/\n(?=## )/);
        done('<p class="sub">' + inline(h.Subline || '') + '</p><h1>' + inline(h.Headline || '') + '</h1>' +
          '<a class="feature" href="' + f + '">' + poster(h.Poster, h.FilmTitle) + '</a>' + md(cut[0]) +
          '<p><a class="btn main" href="' + f + '">&#9654; Watch “' + inline(h.FilmTitle || 'my best film') + '”</a><a class="btn" href="#/about">Meet the filmmaker</a></p>' +
          md(cut.slice(1).join('\n')) + '<h2>More student films from ENGL 256</h2><div class="grid">' + cards.join('') + '</div>');
      });
    }, fail);
    if (top === 'films') return load(route + '.md').then(function (f) {
      done('<h1>' + inline(f.Title || '') + '</h1><p class="sub">' + inline(f.Genre || '') + '</p>' +
        (video(f.Video) || (f.Video === 'none' ? '' : '<div class="empty">Your film plays here once you paste its YouTube link after “Video:”.</div>')) +
        '<div class="film"><div class="poster">' + poster(f.Poster, f.Title) + '</div><div class="text">' + md(f.body) + '</div></div><p><a href="#/films">&larr; All films</a></p>');
    }, fail);
    load(route + '.md').then(function (f) { done('<h1>' + inline(f.Title || '') + '</h1>' + md(f.body)); }, fail);
  }
  window.addEventListener('hashchange', show); show();
})();
