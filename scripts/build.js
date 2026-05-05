const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const postsDir = path.join(root, "content", "posts");
const distDir = path.join(root, "dist");
const publicDir = path.join(root, "public");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function emptyDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  ensureDir(dir);
}

function slugFromFile(file) {
  return path.basename(file, ".md").replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

function parsePost(file) {
  const raw = fs.readFileSync(path.join(postsDir, file), "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file} is missing front matter`);

  const data = {};
  for (const line of match[1].split("\n")) {
    const [key, ...rest] = line.split(":");
    if (!key || rest.length === 0) continue;
    let value = rest.join(":").trim();
    value = value.replace(/^"|"$/g, "");
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^"|"$/g, ""))
        .filter(Boolean);
    }
    data[key.trim()] = value;
  }

  return {
    ...data,
    slug: slugFromFile(file),
    source: file,
    body: match[2].trim(),
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(.*?)\]\((https?:\/\/.*?)\)/g, '<a href="$2">$1</a>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
}

function markdownToHtml(markdown) {
  const lines = markdown.split("\n");
  const html = [];
  let listOpen = false;

  function closeList() {
    if (listOpen) {
      html.push("</ul>");
      listOpen = false;
    }
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }
    if (trimmed.startsWith("# ")) {
      closeList();
      html.push(`<h1>${inlineMarkdown(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("## ")) {
      closeList();
      html.push(`<h2>${inlineMarkdown(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("- ")) {
      if (!listOpen) {
        html.push("<ul>");
        listOpen = true;
      }
      html.push(`<li>${inlineMarkdown(trimmed.slice(2))}</li>`);
    } else {
      closeList();
      html.push(`<p>${inlineMarkdown(trimmed)}</p>`);
    }
  }

  closeList();
  return html.join("\n");
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function pageShell({ title, description, body, isArticle = false }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(description)}">
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="${isArticle ? "../" : ""}styles.css">
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="${isArticle ? "../" : ""}index.html">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>Waldorf Weekly</span>
      </a>
      <nav aria-label="Primary">
        <a href="${isArticle ? "../" : ""}index.html#posts">Posts</a>
      </nav>
    </header>
    ${body}
    <footer class="site-footer">
      <p>Published Saturday mornings with a warm eye toward evidence, child development, and practical classroom life.</p>
    </footer>
  </body>
</html>`;
}

function build() {
  emptyDir(distDir);
  fs.cpSync(publicDir, distDir, { recursive: true });
  ensureDir(path.join(distDir, "posts"));

  const posts = fs
    .readdirSync(postsDir)
    .filter((file) => file.endsWith(".md"))
    .map(parsePost)
    .sort((a, b) => b.date.localeCompare(a.date));

  for (const post of posts) {
    const article = pageShell({
      title: `${post.title} | Waldorf Weekly`,
      description: post.summary,
      isArticle: true,
      body: `<main class="article-layout">
        <article class="article">
          <p class="eyebrow">${formatDate(post.date)}</p>
          ${markdownToHtml(post.body)}
        </article>
      </main>`,
    });
    fs.writeFileSync(path.join(distDir, "posts", `${post.slug}.html`), article);
  }

  const cards = posts
    .map(
      (post) => `<article class="post-card">
        <p class="date">${formatDate(post.date)}</p>
        <h3><a href="posts/${post.slug}.html">${escapeHtml(post.title)}</a></h3>
        <p>${escapeHtml(post.summary)}</p>
        <div class="tags">${post.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      </article>`
    )
    .join("\n");

  const home = pageShell({
    title: "Waldorf Weekly",
    description: "Evidence-informed weekly writing about Waldorf education.",
    body: `<main>
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">Every Saturday Morning</p>
          <h1>The Quiet Benefits of a Waldorf Education</h1>
          <p>Weekly blog for families and educators who want thoughtful, balanced explanations of rhythm, play, art, movement, imagination, and whole-child learning.</p>
          <a class="button" href="#posts">Read latest posts</a>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="sun"></div>
          <div class="hill hill-one"></div>
          <div class="hill hill-two"></div>
          <div class="path"></div>
          <div class="tree tree-one"></div>
          <div class="tree tree-two"></div>
          <div class="window window-one"></div>
          <div class="window window-two"></div>
        </div>
      </section>
      <section class="posts-section" id="posts">
        <div class="section-heading">
          <p class="eyebrow">Latest Posts</p>
          <h2>Saturday readings</h2>
        </div>
        <div class="post-grid">${cards}</div>
      </section>
    </main>`,
  });

  fs.writeFileSync(path.join(distDir, "index.html"), home);
  fs.writeFileSync(path.join(distDir, "posts.json"), JSON.stringify(posts, null, 2));
  console.log(`Built ${posts.length} posts in ${distDir}`);
}

build();
