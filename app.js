const express = require('express');
const path = require('path');
const content = require('./lib/content');
const buildServiceWorker = require('./lib/service-worker');

const app = express();

// Moteur EJS chargé explicitement (indispensable sur Vercel)
app.engine('ejs', require('ejs').__express);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

// Données disponibles dans toutes les vues
app.use((req, res, next) => {
  res.locals.subjects = content.load();
  res.locals.path = req.path;
  res.locals.q = '';
  next();
});

// Service worker (application installable + hors connexion)
app.get('/sw.js', (req, res) => {
  res.set('Content-Type', 'application/javascript; charset=utf-8');
  res.set('Cache-Control', 'no-cache');
  res.set('Service-Worker-Allowed', '/');
  res.send(buildServiceWorker(content.load()));
});

// Installer l'application sur téléphone
app.get('/installer', (req, res) => {
  res.render('install', { title: "Installer l'application" });
});

// Page affichée hors connexion
app.get('/hors-ligne', (req, res) => {
  res.render('offline', { title: 'Hors connexion' });
});

// Accueil
app.get('/', (req, res) => {
  const all = res.locals.subjects;
  const totalChapters = all.reduce((n, s) => n + s.chapters.length, 0);
  const totalQuiz = all.reduce((n, s) => n + s.quiz.length, 0);
  res.render('home', { title: 'Archive', totalChapters, totalQuiz });
});

// Une matière
app.get('/matiere/:id', (req, res, next) => {
  const subject = content.getSubject(req.params.id);
  if (!subject) return next();
  res.render('subject', { title: subject.title, subject });
});

// Un chapitre
app.get('/matiere/:id/:slug', (req, res, next) => {
  const subject = content.getSubject(req.params.id);
  if (!subject) return next();
  if (req.params.slug === 'quiz') {
    return res.render('quiz', { title: `Quiz · ${subject.title}`, subject });
  }
  const i = subject.chapters.findIndex((c) => c.slug === req.params.slug);
  if (i === -1) return next();
  res.render('chapter', {
    title: `${subject.chapters[i].title} · ${subject.title}`,
    subject,
    chapter: subject.chapters[i],
    prev: subject.chapters[i - 1],
    next: subject.chapters[i + 1]
  });
});

// Recherche
app.get('/recherche', (req, res) => {
  const q = String(req.query.q || '').slice(0, 100);
  res.render('search', { title: 'Recherche', q, results: content.search(q) });
});

// API JSON (recherche instantanée)
app.get('/api/recherche', (req, res) => {
  const q = String(req.query.q || '').slice(0, 100);
  res.json(
    content.search(q).slice(0, 8).map((r) => ({
      subject: r.subject.title,
      color: r.subject.color,
      title: r.chapter.title,
      url: `/matiere/${r.subject.id}/${r.chapter.slug}`
    }))
  );
});

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page introuvable' });
});

module.exports = app;
