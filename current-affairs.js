(function () {
  var d = document, $ = function (i) { return d.getElementById(i); };
  var root = $("caRoot");
  if (!root) return;

  var DATA = null, curSec = "All";
  var ORDER = ["National", "International", "Tech & Space", "Sports", "Awards", "Military Exercises", "Other Important"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function istToday() {
    var now = new Date();
    var ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
    var y = ist.getFullYear(), m = ist.getMonth() + 1, day = ist.getDate();
    var iso = y + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
    var disp = ist.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return { iso: iso, disp: disp };
  }

  function renderCard(it) {
    var srcHtml = it.source_url
      ? '<a class="ca-src-link" href="' + esc(it.source_url) + '" target="_blank" rel="noopener">Source: ' + esc(it.source || "Verified Feed") + ' ↗</a>'
      : '<span class="ca-src-link">Source: ' + esc(it.source || "Verified Feed") + '</span>';
    return '<article class="ca-card">' +
      '<div class="ca-tags"><span class="ca-pill">' + esc(it.section) + '</span><span class="ca-meta">' + esc(it.date_ref || DATA.date) + '</span></div>' +
      '<h3>' + esc(it.title) + '</h3>' +
      '<p>' + esc(it.summary) + '</p>' +
      '<div class="ca-src-row">' + srcHtml + '</div>' +
      '</article>';
  }

  function render() {
    if (!DATA) return;
    var today = istToday();
    var isToday = DATA.date === today.iso;

    if ($("caDateBadge")) {
      $("caDateBadge").innerHTML = "<i></i><span>" + (isToday ? "Today’s Digest · " + esc(DATA.date_display) : "Latest Digest · " + esc(DATA.date_display) + " (Today IST: " + esc(today.disp) + ")") + "</span>";
    }
    if ($("caWindow")) $("caWindow").textContent = DATA.window || "";
    if ($("caNotice")) $("caNotice").textContent = DATA.ephemeral_notice || "";

    var items = (DATA.items || []).filter(function (it) {
      return curSec === "All" || it.section === curSec;
    });

    if ($("caCount")) {
      $("caCount").textContent = items.length + " verified stor" + (items.length === 1 ? "y" : "ies") + (curSec === "All" ? " across all 7 sections" : " in " + curSec) + " · " + DATA.date_display;
    }

    var wrap = $("caSections");
    if (!items.length) {
      wrap.innerHTML = '<div class="ca-empty"><b>No stories in this section right now.</b><p>Select “All Sections” to read today’s complete world &amp; India briefing.</p></div>';
      return;
    }

    var secs = curSec === "All" ? (DATA.sections || ORDER) : [curSec];
    var out = [];
    secs.forEach(function (secName) {
      var group = items.filter(function (it) { return it.section === secName; });
      if (!group.length) return;
      out.push(
        '<section class="ca-sec-blk">' +
        '<div class="ca-sec-hd"><p class="eb">' + esc(secName) + '</p><h2>' + esc(secName) + ' <small>(' + group.length + ')</small></h2></div>' +
        '<div class="ca-list">' + group.map(renderCard).join("") + '</div>' +
        '</section>'
      );
    });
    wrap.innerHTML = out.join("");
  }

  d.querySelectorAll("[data-ca-sec]").forEach(function (b) {
    b.onclick = function () {
      curSec = b.getAttribute("data-ca-sec");
      d.querySelectorAll("[data-ca-sec]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      render();
    };
  });

  var prBtn = $("caPrint");
  if (prBtn) prBtn.onclick = function () { window.print(); };

  var bust = istToday().iso + "-" + Math.floor(Date.now() / 300000);
  fetch("/data/current-affairs.json?v=" + encodeURIComponent(bust), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw Error("HTTP " + r.status); return r.json(); })
    .then(function (j) { DATA = j; render(); })
    .catch(function () {
      if ($("caSections")) $("caSections").innerHTML = '<div class="ca-empty"><b>Could not load today’s briefing.</b><p>Please check your connection and refresh the page.</p></div>';
    });
})();
