const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { Marked } = require('marked');
const katex = require('katex');
const hljs = require('highlight.js');
const subjects = require('./subjects');

// Dossier des cours : à côté de lib/ en local, ou dans le dossier courant sur Vercel
const CONTENT_DIR = [path.join(__dirname, '..', 'content'), path.join(process.cwd(), 'content')].find((d) =>
  fs.existsSync(d)
) || path.join(__dirname, '..', 'content');

// ---------- utilitaires ----------
const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slugify = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const stripMarkdown = (md) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/[#>*_`|$\\-]/g, ' ')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const decodeEntities = (s) =>
  s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// ---------- rendu Markdown + formules + code ----------
function renderMarkdown(md) {
  // 1. Protéger le code (les $ de MongoDB ne doivent pas devenir des formules)
  const codes = [];
  let src = md.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => {
    codes.push(m);
    return `\u0000C${codes.length - 1}\u0000`;
  });

  // 2. Extraire les formules
  const maths = [];
  const keepMath = (tex, display) => {
    let html;
    try {
      html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false });
    } catch (e) {
      html = `<code>${escapeHtml(tex)}</code>`;
    }
    maths.push(display ? `<div class="math-block">${html}</div>` : html);
    return `MATHTOKEN${maths.length - 1}X`;
  };
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keepMath(t.trim(), true));
  src = src.replace(/\$([^$\n]+?)\$/g, (_, t) => keepMath(t.trim(), false));

  // 3. Remettre le code
  src = src.replace(/\u0000C(\d+)\u0000/g, (_, i) => codes[+i]);

  // 4. Markdown -> HTML
  const toc = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const plainText = decodeEntities(text.replace(/<[^>]+>/g, ''));
        const id = slugify(plainText);
        if (depth === 2 || depth === 3) toc.push({ id, text: plainText, depth });
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}">#</a>${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const language = lang && hljs.getLanguage(lang) ? lang : null;
        const html = language
          ? hljs.highlight(text, { language }).value
          : escapeHtml(text);
        const label = lang || 'code';
        return `<div class="code"><div class="code-head"><span>${escapeHtml(label)}</span><button class="copy" type="button">Copier</button></div><pre><code class="hljs">${html}</code></pre></div>\n`;
      },
      blockquote({ tokens }) {
        const body = this.parser.parse(tokens);
        // > **À retenir** ... => encadré
        const m = body.match(/^<p><strong>(À retenir|Attention|Exemple|Astuce|Définition)<\/strong>/);
        const kind = m ? slugify(m[1]) : 'note';
        return `<blockquote class="callout callout-${kind}">${body}</blockquote>\n`;
      },
      table(token) {
        const head = token.header
          .map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`)
          .join('');
        const rows = token.rows
          .map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`)
          .join('');
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      }
    }
  });
  let html = marked.parse(src);

  // 5. Remettre les formules
  html = html.replace(/<p>MATHTOKEN(\d+)X<\/p>/g, (_, i) => maths[+i]);
  html = html.replace(/MATHTOKEN(\d+)X/g, (_, i) => maths[+i]);
  return { html, toc };
}

// ---------- chargement du contenu ----------
let cache = null;

function load() {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  const data = subjects.map((s) => {
    const dir = path.join(CONTENT_DIR, s.id);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort() : [];
    const chapters = files.map((file, index) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const { data: fm, content } = matter(raw);
      const slug = file.replace(/^\d+-/, '').replace(/\.md$/, '');
      const { html, toc } = renderMarkdown(content);
      const plain = stripMarkdown(content);
      const words = plain.split(' ').length;
      return {
        slug,
        number: index + 1,
        title: fm.title || slug,
        summary: fm.summary || '',
        keywords: fm.keywords || [],
        html,
        toc,
        plain,
        minutes: Math.max(2, Math.round(words / 180))
      };
    });
    let quiz = [];
    const quizFile = path.join(dir, 'quiz.json');
    if (fs.existsSync(quizFile)) quiz = JSON.parse(fs.readFileSync(quizFile, 'utf8'));
    return { ...s, chapters, quiz };
  });
  cache = data;
  return data;
}

function getSubject(id) {
  return load().find((s) => s.id === id);
}

function search(q) {
  const query = stripAccents(q.toLowerCase().trim());
  if (query.length < 2) return [];
  const terms = query.split(/\s+/).filter(Boolean);
  const results = [];
  for (const s of load()) {
    for (const c of s.chapters) {
      const hayTitle = stripAccents(c.title.toLowerCase());
      const hay = stripAccents(c.plain.toLowerCase());
      const hayKw = stripAccents(c.keywords.join(' ').toLowerCase());
      if (!terms.every((t) => hay.includes(t) || hayTitle.includes(t) || hayKw.includes(t))) continue;
      let score = 0;
      for (const t of terms) {
        if (hayTitle.includes(t)) score += 10;
        if (hayKw.includes(t)) score += 5;
        score += Math.min(hay.split(t).length - 1, 10);
      }
      const pos = hay.indexOf(terms[0]);
      const start = Math.max(0, pos - 70);
      const snippet = (start > 0 ? '… ' : '') + c.plain.slice(start, start + 200) + ' …';
      results.push({ subject: s, chapter: c, score, snippet });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function stripAccents(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

module.exports = { load, getSubject, search, escapeHtml };
