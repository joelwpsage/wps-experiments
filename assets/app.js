/* EXPERIMENTS — site behaviour.
   No framework, no build step. Eric can upload this folder as it stands.
   Everything degrades: with JS off you still get the whole page, just without
   the reveal animation, the lightbox and the mobile menu.                     */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 1. Nav: solid background once you leave the hero ------------------ */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    nav.classList.toggle('is-stuck', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- 2. Mobile menu ---------------------------------------------------- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var setMenu = function (open) {
    toggle.setAttribute('aria-expanded', String(open));
    links.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });

  /* ---- 3. Scroll reveal -------------------------------------------------- */
  var targets = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---- 4. Hero parallax -------------------------------------------------- */
  /* Cheap: transform only, rAF-throttled, and switched off entirely for
     reduced-motion and for narrow screens where it costs more than it gives. */
  var heroBg = document.getElementById('heroBg');
  if (heroBg && !reduced && window.innerWidth > 820) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        heroBg.style.transform = 'scale(1.06) translate3d(0,' + (y * 0.16) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- 5. Lightbox ------------------------------------------------------- */
  var box = document.getElementById('lightbox');
  var boxImg = document.getElementById('lightboxImg');
  var boxCap = document.getElementById('lightboxCap');
  var boxClose = document.getElementById('lightboxClose');
  var lastFocus = null;

  var openBox = function (src, alt, cap) {
    lastFocus = document.activeElement;
    boxImg.src = src;
    boxImg.alt = alt || '';
    boxCap.textContent = cap || '';
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    document.body.style.overflow = 'hidden';
    boxClose.focus();
  };
  var closeBox = function () {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    window.setTimeout(function () { box.hidden = true; boxImg.src = ''; }, 250);
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('.shot').forEach(function (fig) {
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    var fire = function () {
      var img = fig.querySelector('img');
      var cap = fig.querySelector('figcaption');
      openBox(fig.dataset.full || img.src, img.alt, cap ? cap.textContent : '');
    };
    fig.addEventListener('click', fire);
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
    });
  });

  boxClose.addEventListener('click', closeBox);
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !box.hidden) closeBox();
  });

  /* ---- 6. Horizontal strip: drag to scroll on a mouse -------------------- */
  var strip = document.getElementById('strip');
  if (strip) {
    var down = false, startX = 0, startLeft = 0, moved = 0;
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0;
      startX = e.clientX; startLeft = strip.scrollLeft;
      strip.style.cursor = 'grabbing';
    });
    strip.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      strip.scrollLeft = startLeft - dx;
    });
    var up = function () { down = false; strip.style.cursor = ''; };
    strip.addEventListener('pointerup', up);
    strip.addEventListener('pointerleave', up);
    /* A drag should not also open the lightbox. */
    strip.addEventListener('click', function (e) {
      if (moved > 6) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  /* ---- 7. The film shelf ------------------------------------------------- */
  /* Built from the film list in the page, so that adding a film is a data edit
     and never a markup edit. Everything degrades: if the list cannot be read,
     the fallback paragraph stays put and says where it lives. */

  var grid = document.getElementById('filmsGrid');
  var fallback = document.getElementById('filmsFallback');
  var expectList = document.getElementById('expectList');
  var catalogue = {};

  /* Reveal a node that did not exist when the observer was wired up. */
  var revealLater = function (el) {
    el.classList.add('reveal');
    if (typeof io !== 'undefined' && io) io.observe(el);
    else el.classList.add('is-in');
  };

  var PLAY_ICON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.3-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14z"/></svg>';

  var STATUS_LABEL = {
    unreleased: 'Unreleased',
    draft: 'Draft',
    public: 'Public'
  };

  var buildFilm = function (f) {
    /* A film with neither a local file nor a YouTube id is HELD BACK. The card
       still says the film exists and how long it runs, but it is not a button,
       it carries no play circle, and it opens nothing. Give the record a `src`
       or a `youtube` id and it becomes playable again with no other change. */
    var playable = !!(f.youtube || f.src);

    var btn = document.createElement(playable ? 'button' : 'div');
    btn.className = 'film' + (playable ? '' : ' film--held');
    btn.id = 'film-' + f.id;
    if (playable) {
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Play ' + f.title + (f.duration ? ', ' + f.duration : ''));
    }

    var poster = document.createElement('div');
    poster.className = 'film__poster';

    var img = document.createElement('img');
    img.src = f.poster;
    img.alt = '';                      /* decorative: the button already has a label */
    img.loading = 'lazy';
    poster.appendChild(img);

    if (playable) {
      var play = document.createElement('div');
      play.className = 'film__play';
      play.innerHTML = '<span>' + PLAY_ICON + '</span>';
      poster.appendChild(play);
    }

    if (f.duration) {
      var dur = document.createElement('span');
      dur.className = 'film__dur';
      dur.textContent = f.duration;
      poster.appendChild(dur);
    }
    btn.appendChild(poster);

    var body = document.createElement('div');
    body.className = 'film__body';

    var h3 = document.createElement('h3');
    h3.textContent = f.title;
    body.appendChild(h3);

    if (f.subtitle) {
      var sub = document.createElement('p');
      sub.className = 'film__sub';
      sub.textContent = f.subtitle;
      body.appendChild(sub);
    }

    var meta = document.createElement('div');
    meta.className = 'film__meta';

    var tag = document.createElement('span');
    tag.className = 'tag ' + (f.status === 'public' ? 'tag--live' : 'tag--soon');
    tag.textContent = STATUS_LABEL[f.status] || f.status;
    meta.appendChild(tag);

    if (f.youtube) {
      var yt = document.createElement('span');
      yt.className = 'tag';
      yt.textContent = 'YouTube';
      meta.appendChild(yt);
    }
    if (f.ai) {
      var ai = document.createElement('span');
      ai.className = 'tag';
      ai.textContent = 'Generative illustration';
      meta.appendChild(ai);
    }
    if (!playable) {
      var heldTag = document.createElement('span');
      heldTag.className = 'tag tag--held';
      heldTag.textContent = 'Not on this site';
      meta.appendChild(heldTag);
    }
    body.appendChild(meta);

    if (!playable && f.held) {
      var heldNote = document.createElement('p');
      heldNote.className = 'film__heldnote';
      heldNote.textContent = f.held;
      body.appendChild(heldNote);
    }
    btn.appendChild(body);

    if (playable) {
      btn.addEventListener('click', function () { openPlayer(f.id); });
    }
    return btn;
  };

  /* ---- 8. The player ----------------------------------------------------- */
  var player = document.getElementById('player');
  var pFrame = document.getElementById('playerFrame');
  var pTitle = document.getElementById('playerTitle');
  var pBlurb = document.getElementById('playerBlurb');
  var pSub = document.getElementById('playerSub');
  var pClose = document.getElementById('playerClose');
  var playerReturn = null;

  var openPlayer = function (id) {
    var f = catalogue[id];
    /* A held-back film has no card to click, but a pasted #watch=<id> can still
       reach here. There is nothing to play, so do not open an empty dialog. */
    if (!f || !(f.youtube || f.src)) return;

    playerReturn = document.activeElement;
    pFrame.textContent = '';

    if (f.youtube) {
      /* nocookie, and no related-video wall at the end. */
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + f.youtube + '?rel=0&autoplay=1';
      frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.title = f.title;
      pFrame.appendChild(frame);
    } else if (f.src) {
      var v = document.createElement('video');
      v.src = f.src;
      v.poster = f.poster || '';
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      pFrame.appendChild(v);
      v.play().catch(function () { /* a blocked autoplay is fine: the controls are there */ });
    }

    pTitle.textContent = f.title;
    pBlurb.textContent = f.blurb || '';

    pSub.textContent = '';
    var bits = [];
    if (f.duration) bits.push(f.duration);
    if (f.date) bits.push(f.date);
    if (f.status) bits.push(STATUS_LABEL[f.status] || f.status);
    if (f.ai) bits.push('Illustrated with generative tools');
    pSub.appendChild(document.createTextNode(bits.join('  ·  ')));

    if (f.download && f.src) {
      var a = document.createElement('a');
      a.href = f.src;
      a.download = '';
      a.textContent = 'Download the file';
      pSub.appendChild(a);
    }

    currentFilm = f;
    renderNotes();

    player.hidden = false;
    requestAnimationFrame(function () { player.classList.add('is-open'); });
    document.body.style.overflow = 'hidden';
    pClose.focus();

    if (location.hash !== '#watch=' + id) {
      history.replaceState(null, '', '#watch=' + id);
    }
  };

  var closePlayer = function () {
    player.classList.remove('is-open');
    document.body.style.overflow = '';
    var v = pFrame.querySelector('video');
    if (v) { v.pause(); }
    window.setTimeout(function () {
      player.hidden = true;
      pFrame.textContent = '';          /* kills a YouTube iframe's audio too */
    }, 250);
    if (location.hash.indexOf('#watch=') === 0) {
      history.replaceState(null, '', '#watch');
    }
    if (playerReturn) playerReturn.focus();
  };

  if (pClose) {
    pClose.addEventListener('click', closePlayer);
    player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
    /* Capture phase on purpose: once you click the video, focus is inside the
       browser's own media controls, which swallow Escape before it bubbles. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !player.hidden) { e.preventDefault(); closePlayer(); }
    }, true);
  }

  /* A #watch=<id> link anywhere on the page scrolls to the shelf and opens
     that film. Used by the Warden card's button. */
  var openFromHash = function () {
    var m = /^#watch=(.+)$/.exec(location.hash);
    if (!m) return;
    var id = decodeURIComponent(m[1]);
    var shelf = document.getElementById('watch');
    if (shelf) shelf.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(function () { openPlayer(id); }, reduced ? 0 : 420);
  };

  /* Changing only the hash does not reload the page, so a pasted or edited
     #watch=<id> URL has to be picked up here as well as on first load. */
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#watch=') === 0) openFromHash();
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#watch="]') : null;
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    openFromHash();
  });

  /* ---- 9. Load the catalogue -------------------------------------------- */
  /* The list is INSIDE the page (<script type="application/json" id="filmsData">)
     so that double-clicking index.html works: a file:// page is not allowed to
     fetch a sibling file, but it can read its own document. The fetch is kept
     only as a fallback, for anyone who later splits the list back out. */

  var render = function (data) {
    var films = (data && data.films) || [];
    if (!films.length) throw new Error('the film list is empty');

    if (fallback) fallback.remove();
    films.forEach(function (f) {
      catalogue[f.id] = f;
      var card = buildFilm(f);
      grid.appendChild(card);
      revealLater(card);
    });

    if (expectList && data.expected) {
      data.expected.forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = line;
        expectList.appendChild(li);
      });
    }
    openFromHash();
  };

  var fail = function (err) {
    if (!fallback) return;
    fallback.textContent =
      'The film list could not be read (' + err.message + '). It lives in the ' +
      '<script id="filmsData"> block near the bottom of index.html.';
  };

  if (grid) {
    var inline = document.getElementById('filmsData');
    if (inline && inline.textContent.trim()) {
      try { render(JSON.parse(inline.textContent)); }
      catch (err) { fail(err); }
    } else if (window.fetch) {
      fetch('data/films.json', { cache: 'no-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('films.json -> HTTP ' + r.status);
          return r.json();
        })
        .then(render)
        .catch(fail);
    } else {
      fail(new Error('no film data in the page'));
    }
  }


  /* ---- 10. Timecoded notes ---------------------------------------------- */
  /* The whole point of sending someone a cut is getting back "at 1:42 the
     radio shot runs long". So: press N, the time is captured, the film pauses,
     you type. Kept per film in localStorage, copied out as plain text.
     localStorage is not always available on a file:// page, so every access
     goes through a try/catch and falls back to memory for the session. */

  var notesBox = document.getElementById('notes');
  var noteList = document.getElementById('noteList');
  var noteEmpty = document.getElementById('noteEmpty');
  var noteAdd = document.getElementById('noteAdd');
  var noteCopy = document.getElementById('noteCopy');
  var noteClear = document.getElementById('noteClear');
  var currentFilm = null;
  var memory = {};                      /* used when localStorage is blocked */

  var KEY = function (id) { return 'experiments.notes.' + id; };

  var loadNotes = function (id) {
    try {
      var raw = window.localStorage.getItem(KEY(id));
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return memory[id] || [];
    }
  };
  var saveNotes = function (id, list) {
    memory[id] = list;
    try { window.localStorage.setItem(KEY(id), JSON.stringify(list)); } catch (e) {}
  };

  var stamp = function (seconds) {
    var t = Math.max(0, Math.floor(seconds || 0));
    var m = Math.floor(t / 60), sec = t % 60;
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  };

  var video = function () { return pFrame.querySelector('video'); };

  var renderNotes = function () {
    if (!notesBox || !currentFilm) return;
    var list = loadNotes(currentFilm.id);
    noteList.textContent = '';
    noteEmpty.hidden = list.length > 0;

    list.forEach(function (n, i) {
      var li = document.createElement('li');

      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'note__t';
      t.textContent = stamp(n.t);
      t.title = 'Jump back to this moment';
      t.addEventListener('click', function () {
        var v = video();
        if (v) { v.currentTime = n.t; v.play().catch(function () {}); }
      });
      li.appendChild(t);

      var input = document.createElement('input');
      input.className = 'note__text';
      input.type = 'text';
      input.value = n.text || '';
      input.placeholder = 'What about this moment?';
      input.setAttribute('aria-label', 'Note at ' + stamp(n.t));
      input.addEventListener('input', function () {
        list[i].text = input.value;
        saveNotes(currentFilm.id, list);
      });
      li.appendChild(input);

      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'note__x';
      x.innerHTML = '&times;';
      x.setAttribute('aria-label', 'Delete the note at ' + stamp(n.t));
      x.addEventListener('click', function () {
        list.splice(i, 1);
        saveNotes(currentFilm.id, list);
        renderNotes();
      });
      li.appendChild(x);

      noteList.appendChild(li);
    });
  };

  var addNote = function () {
    if (!currentFilm) return;
    var v = video();
    if (v) v.pause();                   /* you are about to type; stop the film */

    var list = loadNotes(currentFilm.id);
    list.push({ t: v ? v.currentTime : 0, text: '' });
    list.sort(function (a, b) { return a.t - b.t; });
    saveNotes(currentFilm.id, list);
    renderNotes();

    /* focus the row we just made — after the sort it may not be the last */
    var rows = noteList.querySelectorAll('.note__text');
    for (var i = 0; i < rows.length; i++) {
      if (!rows[i].value) { rows[i].focus(); break; }
    }
  };

  var notesAsText = function () {
    if (!currentFilm) return '';
    var list = loadNotes(currentFilm.id).filter(function (n) { return n.text.trim(); });
    if (!list.length) return '';
    var head = currentFilm.title + (currentFilm.date ? '  (' + currentFilm.date + ')' : '');
    return head + '\n' + head.replace(/./g, '-') + '\n' +
      list.map(function (n) { return stamp(n.t) + '  ' + n.text.trim(); }).join('\n') + '\n';
  };

  var flash = function (btn, word) {
    var was = btn.textContent;
    btn.textContent = word;
    window.setTimeout(function () { btn.textContent = was; }, 1400);
  };

  if (noteAdd) {
    noteAdd.addEventListener('click', addNote);

    noteCopy.addEventListener('click', function () {
      var text = notesAsText();
      if (!text) { flash(noteCopy, 'Nothing yet'); return; }
      var done = function () { flash(noteCopy, 'Copied'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
      } else {
        legacyCopy(text, done);
      }
    });

    noteClear.addEventListener('click', function () {
      if (!currentFilm) return;
      if (!window.confirm('Delete every note on this film?')) return;
      saveNotes(currentFilm.id, []);
      renderNotes();
    });

    /* N anywhere in the open player, as long as you are not already typing. */
    document.addEventListener('keydown', function (e) {
      if (player.hidden) return;
      if (e.key !== 'n' && e.key !== 'N') return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      e.preventDefault();
      addNote();
    });
  }

  function legacyCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { window.prompt('Copy these:', text); }
    document.body.removeChild(ta);
  }

  /* ---- 11. Opened as a file, not served --------------------------------- */
  /* The films play from a file:// page. The game cannot: it fetches its own
     media, and a browser refuses that from a file URL. Say so once, at the
     top, rather than letting someone click Play and get a broken reserve. */
  if (location.protocol === 'file:') {
    var fileNote = document.getElementById('fileNote');
    if (fileNote) {
      fileNote.innerHTML =
        'You have opened this as a file, so <b>the game will not run</b>. ' +
        'To drive: serve the folder — <b>python3 -m http.server 8791</b> — and open ' +
        '<b>http://127.0.0.1:8791/</b>. See README.md.';
      fileNote.hidden = false;
    }
  }

})();
