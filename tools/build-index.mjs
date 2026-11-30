// Builds the exam-tips blog index from exam-tips.html (which acts as the shell)
// and writes the result back to exam-tips.html between the markers below.
//   node tools/build-index.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { articles, filters } from "./articles.data.mjs";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const START = "<!-- BLOG-INDEX:START -->";
const END = "<!-- BLOG-INDEX:END -->";

const cards = articles
  .map(
    (a, i) => `<a class="post-card${i === 0 ? " wide" : ""}" href="/${a.slug}.html" data-cat="${esc(a.category)}">
<p class="cat">${esc(a.category)}</p>
<h2>${esc(a.cardTitle)}</h2>
<p>${esc(a.excerpt)}</p>
<div class="foot"><span>${esc(a.read)}</span><b>Read the guide →</b></div>
</a>`
  )
  .join("\n");

const chips = filters
  .map(
    (f, i) =>
      `<button type="button" data-f="${esc(f)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(
        f
      )}</button>`
  )
  .join("");

const block = `${START}
<section class="tips-hero"><div class="w">
<p class="eb">Exam tips</p>
<h1 id="exam-preparation-tips">Practical guides for the exams you are actually sitting</h1>
<p class="lede">Seven guides written from what we see at our desks in Shahjahanpur — the order to read things in, how to practise for speed, and how to revise so it stays. No coaching sales pitch.</p>
<div class="tips-filter" role="group" aria-label="Filter guides by exam">${chips}</div>
</div></section>

<section class="tips-list"><div class="w">
<div class="posts">
${cards}
</div>
<p class="tips-empty" hidden>No guides in this category yet.</p>
</div></section>
${END}`;

let html = readFileSync("exam-tips.html", "utf8");
const a = html.indexOf(START);
const b = html.indexOf(END);

if (a === -1 || b === -1) {
  // First run: replace the old accordion block, from the breadcrumb to the closing CTA.
  const from = html.indexOf('<div class="w crumb">');
  const to = html.indexOf('<footer id="site-footer">');
  if (from === -1 || to === -1) throw new Error("Could not find the content area of exam-tips.html");
  const kept = html.slice(from, html.indexOf("</span>", from) + 7); // breadcrumb only
  html = html.slice(0, from) + kept + "\n" + block + "\n" + html.slice(to);
} else {
  html = html.slice(0, a) + block + html.slice(b + END.length);
}

writeFileSync("exam-tips.html", html);
console.log("blog index written:", articles.length, "cards");
