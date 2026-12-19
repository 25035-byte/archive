(function () {
  'use strict';

  // ---------- stockage local (progression) ----------
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var read = store.get('archive-read', {});

  function countFor(subject) {
    return Object.keys(read).filter(function (k) { return k.indexOf(subject + '/') === 0; }).length;
  }

  function refreshProgress() {
    document.querySelectorAll('[data-progress-bar]').forEach(function (el) {
      var t = +el.dataset.total || 1;
      el.querySelector('span').style.width = Math.min(100, (countFor(el.dataset.progressBar) / t) * 100) + '%';
    });
    document.querySelectorAll('[data-progress-text]').forEach(function (el) {
      el.textContent = countFor(el.dataset.progressText) + ' / ' + el.dataset.total + ' lus';
    });
    document.querySelectorAll('[data-progress-subject]').forEach(function (el) {
      var n = countFor(el.dataset.progressSubject);
      el.textContent = n ? n + '/' + el.dataset.total : '';
    });
    document.querySelectorAll('[data-chapter]').forEach(function (el) {
      el.classList.toggle('is-read', !!read[el.dataset.chapter]);
    });
    var g = document.getElementById('globalProgress');
    if (g) {
      var total = 0;
      document.querySelectorAll('[data-progress-text]').forEach(function (el) { total += +el.dataset.total; });
      g.textContent = total ? Math.round((Object.keys(read).length / total) * 100) + '%' : '0%';
    }
  }

  // ---------- page chapitre ----------
  var reader = document.querySelector('.reader');
  if (reader) {
    store.set('archive-last', { key: reader.dataset.current, title: reader.dataset.title });
    var btn = document.getElementById('markRead');
    var sync = function () {
      var on = !!read[btn.dataset.key];
      btn.classList.toggle('is-done', on);
      btn.querySelector('span').textContent = on ? 'Lu ✓ (cliquer pour annuler)' : 'Marquer comme lu';
    };
    btn.addEventListener('click', function () {
      if (read[btn.dataset.key]) delete read[btn.dataset.key];
      else read[btn.dataset.key] = Date.now();
      store.set('archive-read', read);
      sync();
      refreshProgress();
    });
    sync();

    // sommaire actif
    var links = document.querySelectorAll('.toc a');
    if (links.length && 'IntersectionObserver' in window) {
      var heads = Array.prototype.map.call(links, function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
          }
        });
      }, { rootMargin: '-90px 0px -70% 0px' });
      heads.forEach(function (h) { io.observe(h); });
    }
  }

  // bouton « reprendre »
  var cont = document.getElementById('continueBtn');
  var last = store.get('archive-last', null);
  if (cont && last) {
    cont.hidden = false;
    cont.href = '/matiere/' + last.key;
    cont.textContent = 'Reprendre : ' + last.title;
  }

  // ---------- copier le code ----------
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var code = b.closest('.code').querySelector('code').innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () {
        b.textContent = 'Copié !';
        setTimeout(function () { b.textContent = 'Copier'; }, 1500);
      }).catch(function () {});
    });
  });

  // ---------- quiz ----------
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var qs = quiz.querySelectorAll('.question');
    var done = 0, good = 0;
    qs.forEach(function (q) {
      var answer = +q.dataset.answer;
      q.querySelectorAll('.option').forEach(function (o) {
        o.addEventListener('click', function () {
          var pick = +o.dataset.index;
          q.querySelectorAll('.option').forEach(function (x) {
            x.disabled = true;
            if (+x.dataset.index === answer) x.classList.add('correct');
          });
          if (pick !== answer) o.classList.add('wrong'); else good++;
          q.querySelector('.explain').hidden = false;
          done++;
          if (done === qs.length) {
            var box = document.getElementById('scoreBox');
            document.getElementById('score').textContent = good + ' / ' + qs.length;
            var r = good / qs.length;
            document.getElementById('scoreMsg').textContent =
              r === 1 ? 'Parfait ! Tu maîtrises cette matière.' :
              r >= .7 ? 'Très bien ! Revois juste les points manqués.' :
              r >= .4 ? 'Pas mal. Relis les chapitres puis recommence.' :
              'Courage : relis les cours et refais le quiz.';
            box.hidden = false;
            box.scrollIntoView({ behavior: 'smooth', block: 'center' });
            var best = store.get('archive-quiz', {});
            var id = quiz.dataset.subject;
            if (!best[id] || good > best[id]) { best[id] = good; store.set('archive-quiz', best); }
          }
        });
      });
    });
  }

  // ---------- thème ----------
  document.getElementById('themeToggle').addEventListener('click', function () {
    var dark = document.documentElement.dataset.theme === 'dark';
    if (dark) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = 'dark';
    try { localStorage.setItem('archive-theme', dark ? 'light' : 'dark'); } catch (e) {}
  });

  // ---------- menu mobile ----------
  var sb = document.getElementById('sidebar'), bd = document.getElementById('backdrop');
  function toggleMenu(open) { sb.classList.toggle('open', open); bd.classList.toggle('open', open); }
  document.getElementById('menuBtn').addEventListener('click', function () { toggleMenu(true); });
  bd.addEventListener('click', function () { toggleMenu(false); });

  // ---------- recherche instantanée ----------
  var input = document.getElementById('searchInput');
  var box = document.getElementById('suggest');
  var timer, items = [], sel = -1;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render() {
    if (!items.length) { box.innerHTML = '<div class="none">Aucun résultat — appuie sur Entrée pour une recherche complète.</div>'; return; }
    box.innerHTML = items.map(function (r, i) {
      return '<a href="' + r.url + '" class="' + (i === sel ? 'on' : '') + '"><i style="background:' + r.color + '"></i>' + esc(r.title) + '<small>' + esc(r.subject) + '</small></a>';
    }).join('');
  }
  input.addEventListener('input', function () {
    clearTimeout(timer);
    var q = input.value.trim();
    if (q.length < 2) { box.hidden = true; return; }
    timer = setTimeout(function () {
      fetch('/api/recherche?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (data) {
        items = data; sel = -1; render(); box.hidden = false;
      }).catch(function () {});
    }, 150);
  });
  input.addEventListener('keydown', function (e) {
    if (box.hidden || !items.length) return;
    if (e.key === 'ArrowDown') { sel = (sel + 1) % items.length; render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = (sel - 1 + items.length) % items.length; render(); e.preventDefault(); }
    else if (e.key === 'Enter' && sel >= 0) { location.href = items[sel].url; e.preventDefault(); }
    else if (e.key === 'Escape') { box.hidden = true; }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.searchbox')) box.hidden = true; });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
  });

  // ---------- application installable (PWA) ----------
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) document.documentElement.classList.add('app-installed');
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }
  var deferredPrompt = null;
  var installNow = document.getElementById('installNow');
  var installedPill = document.getElementById('installedPill');
  if (installedPill && standalone) installedPill.hidden = false;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (installNow) installNow.hidden = false;
  });
  if (installNow) {
    installNow.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () { deferredPrompt = null; installNow.hidden = true; });
    });
  }
  window.addEventListener('appinstalled', function () {
    document.documentElement.classList.add('app-installed');
    if (installNow) installNow.hidden = true;
    if (installedPill) installedPill.hidden = false;
  });

  refreshProgress();
})();
