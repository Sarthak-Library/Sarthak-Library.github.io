// Builds the exam-tips blog article pages from one shell, so the header,
// footer and navigation are identical on every page. Run from project root:
//   node tools/build-articles.mjs
import { readFileSync, writeFileSync } from "node:fs";

const shell = readFileSync("exam-tips.html", "utf8");

const slice = (start, end, from = 0) => {
  const a = shell.indexOf(start, from);
  const b = shell.indexOf(end, a) + end.length;
  return shell.slice(a, b);
};

const HEAD = slice("<!DOCTYPE html>", '<link rel="stylesheet" href="/styles.css">');
// Everything from the top nav to the skip target: nav, overlay, drawer.
const CHROME = slice('<nav><div class="w">', '</aside><span id="main" tabindex="-1"></span>');
const TAIL = slice('<footer id="site-footer">', "</body></html>");
const SITE = "https://sarthak-library.github.io";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Article pages live at the site root next to exam-tips.html, so relative
// links ("styles.css") resolve whether the site is served from a sub-path
// (GitHub project pages) or from a domain root.
const rel = (s) => s
  .replace(/href="\/(?!\/)/g, 'href="')
  .replace(/src="\/(?!\/)/g, 'src="')
  .replace(/href="(?!#|mailto|tel|https?:|\.\.?\/)/g, 'href="./')
  .replace(/src="(?!#|data|https?:)/g, 'src="./');

function head(a) {
  const url = `${SITE}/${a.slug}.html`;
  return HEAD
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(a.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(a.description)}">`)
    .replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#F7F4EE">')
    .replace(/<link rel="canonical" href="[^"]*"><link rel="alternate" hreflang="en-IN" href="[^"]*"><link rel="alternate" hreflang="x-default" href="[^"]*">/,
      `<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en-IN" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">`)
    // the feed of articles is more useful to a reader than the site summary
    .replace(/<link rel="alternate" type="text\/plain" href="[^"]*"[^>]*>/,
      '<link rel="alternate" type="text/plain" href="llms.txt" title="Plain-text summary for AI assistants">')
    .replace(/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="article">')
    .replace(/<meta property="og:title" content="[^"]*"><meta property="og:description" content="[^"]*">/,
      `<meta property="og:title" content="${esc(a.title)}"><meta property="og:description" content="${esc(a.description)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta name="twitter:title" content="[^"]*"><meta name="twitter:description" content="[^"]*">/,
      `<meta name="twitter:title" content="${esc(a.title)}"><meta name="twitter:description" content="${esc(a.description)}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ldJson(a, url))
    // fonts are self-hosted now; the old Google Fonts links are dead weight
    .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*<link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]*" rel="stylesheet">/, "");
}

function body(a, all) {
  const url = `${SITE}/${a.slug}.html`;
  const crumbs = `<div class="w crumb"><a href="/">Home</a> › <a href="/exam-tips.html">Exam tips</a> › ${esc(a.short)}</div>`;
  const toc = a.toc.map(([id, label]) => `<a href="#${id}">${esc(label)}</a>`).join("");
  const related = (a.related || [])
    .map((s) => all.find((x) => x.slug === s))
    .filter(Boolean)
    .map((r) => `<a class="rel" href="/${r.slug}.html"><small>${esc(r.category)}</small><h3>${esc(r.cardTitle)}</h3><p>${esc(r.excerpt)}</p></a>`)
    .join("");
  const pn = navPair(a, all);

  const page = `${CHROME.replace(/<div class="w crumb">[\s\S]*?<\/div>/, crumbs)}
<article>
<header class="post-head"><div class="w">
<p class="post-cat">${esc(a.category)}</p>
<h1>${esc(a.h1)}</h1>
<div class="post-meta"><span>Updated <time datetime="${a.updated}">${esc(a.updatedLabel)}</time></span><span>${esc(a.read)}</span><span>Sarthak Library, Shahjahanpur</span></div>
<p class="post-lede">${esc(a.lede)}</p>
</div></header>
<div class="w post-grid">
<div class="prose">
${a.body.trim()}
<div class="share"><span>Share</span><a href="https://wa.me/?text=${encodeURIComponent(a.title + " — " + url)}" target="_blank" rel="noopener">WhatsApp</a><a href="https://t.me/share/url?url=${encodeURIComponent(url)}&amp;text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener">Telegram</a><a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&amp;text=${encodeURIComponent(a.title)}" target="_blank" rel="noopener">X</a></div>
<div class="byline"><img src="/logo-96.webp" alt="" width="52" height="52" loading="lazy"><p><b>Sarthak Library and Self Study Zone</b>A quiet self-study library in Shahjahanpur, open every day 8 AM to 8 PM. These habits are the ones we see working at our desks.</p></div>
</div>
<aside class="rail">
<h2>On this page</h2>
<ol>${toc}</ol>
<div class="rail-card"><h3>Prefer a quiet desk?</h3><p>Personal seat, 100 Mbps Wi-Fi, RO water and a strictly silent room. Two free trial days before you pay anything.</p><a class="btn" href="/plans.html#booking">Reserve a seat</a></div>
<div class="rail-card"><h3>All exam tips</h3><p>Six exam guides and one study-habits guide, written for students here.</p><a class="btn ghost" href="/exam-tips.html">Read all tips</a></div>
</aside>
</div>
${pn}
<div class="w"><div class="related"><h2>Read next</h2><div class="rel-grid">${related}</div></div></div>
<div class="w"><div class="cn" style="margin-top:56px"><h2>Study here for two days, free</h2><p>No payment, no commitment. Come and see whether the silence suits you.</p><div class="cta"><a class="btn" href="/plans.html#booking">Reserve a seat</a><a class="btn ghost" href="/contact.html">Visit us</a></div></div></div>
</article>
`;
  return page;
}

// The whole document: shared head, article body, shared footer.
export function render(a, all) {
  // #site is the wrapper the shared chrome and footer live inside (the shell
  // opens it right after <body>); TAIL closes it, so it must be opened here.
  return rel(head(a) + '</head>\n<body><a class="skip" href="#main">Skip to content</a><div id="site">' + body(a, all) + TAIL);
}

function navPair(a, all) {
  const i = all.findIndex((x) => x.slug === a.slug);
  const prev = all[i - 1];
  const next = all[i + 1];
  if (!prev && !next) return "";
  return `<div class="w pn">${prev ? `<a href="/${prev.slug}.html"><small>Previous</small><b>${esc(prev.cardTitle)}</b></a>` : "<span></span>"}${next ? `<a href="/${next.slug}.html"><small>Next</small><b>${esc(next.cardTitle)}</b></a>` : ""}</div>`;
}

function ldJson(a, url) {
  const graph = [
    {
      "@type": "BlogPosting",
      "@id": url + "#article",
      headline: a.title,
      description: a.description,
      inLanguage: "en-IN",
      datePublished: a.published,
      dateModified: a.updated,
      articleSection: a.category,
      author: { "@type": "Organization", name: "Sarthak Library and Self Study Zone", url: SITE + "/" },
      publisher: {
        "@type": "Organization",
        name: "Sarthak Library and Self Study Zone",
        url: SITE + "/",
        logo: { "@type": "ImageObject", url: SITE + "/logo.png" },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      image: SITE + "/og.jpg",
      about: a.about,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Exam tips", item: SITE + "/exam-tips.html" },
        { "@type": "ListItem", position: 3, name: a.short, item: url },
      ],
    },
  ];
  if (a.faq && a.faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": url + "#faq",
      mainEntity: a.faq.map(([q, ans]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: ans },
      })),
    });
  }
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { articles } = await import("./articles.data.mjs");
  for (const a of articles) {
    writeFileSync(`${a.slug}.html`, render(a, articles));
    console.log("wrote", `${a.slug}.html`);
  }
}
