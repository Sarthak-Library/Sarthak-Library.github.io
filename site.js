(function () {
  var d = document,
    $ = function (i) { return d.getElementById(i); },
    r = d.documentElement,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
  }

  /* 1. Theme toggle + dynamic mobile theme-color */
  var tg = $("tg"),
    tc = d.querySelector('meta[name="theme-color"]');
  function th(t) {
    r.dataset.theme = t;
    ls("theme", t);
    if (tc) tc.content = t === "dark" ? "#060E1B" : "#F8F6F0";
    if (tg) {
      tg.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
      tg.textContent = t === "dark" ? "☀" : "☾";
    }
  }
  th(r.dataset.theme || "light");
  if (tg) tg.onclick = function () { th(r.dataset.theme === "dark" ? "light" : "dark"); };

  /* 2. Mobile drawer */
  var mb = $("mb"), dr = $("dr"), ov = $("ov"), dx = $("dx");
  function dm(o) {
    if (!dr) return;
    dr.classList.toggle("open", o);
    ov.classList.toggle("open", o);
    dr.setAttribute("aria-hidden", !o);
    mb.setAttribute("aria-expanded", o);
    mb.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    d.body.classList.toggle("lock", o);
    if (o) dx.focus(); else mb.focus();
  }
  if (mb) {
    mb.onclick = function () { dm(true); };
    dx.onclick = function () { dm(false); };
    ov.onclick = function () { dm(false); };
    dr.addEventListener("click", function (e) { if (e.target.closest("a")) dm(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && dr.classList.contains("open")) dm(false); });
    matchMedia("(min-width:821px)").addEventListener("change", function (m) { if (m.matches && dr.classList.contains("open")) dm(false); });
  }

  /* 3. Legacy login dropdown */
  var lB = $("lgB"), lP = $("lgP");
  if (lB) {
    lB.onclick = function (e) {
      e.stopPropagation();
      var o = lP.hidden;
      lP.hidden = !o;
      lB.setAttribute("aria-expanded", o);
    };
    d.addEventListener("click", function () {
      lP.hidden = true;
      lB.setAttribute("aria-expanded", "false");
    });
  }

  /* 4. Gold scroll progress bar (#sp) + frosted nav elevation + back-to-top */
  var bt = $("bt"), sp = $("sp"), nav = d.querySelector("nav"), raf = 0;
  function onScroll() {
    raf = 0;
    var y = scrollY || 0;
    if (bt) bt.classList.toggle("on", y > 520);
    if (nav) nav.classList.toggle("scrolled", y > 16);
    if (sp) {
      var max = d.documentElement.scrollHeight - innerHeight;
      sp.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    }
  }
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();
  if (bt) bt.onclick = function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };

  /* 5. Dynamic year & WhatsApp CTA */
  var y = $("yr");
  if (y) y.textContent = new Date().getFullYear();
  var w = $("wa");
  if (w) w.href = "https://wa.me/919450860232?text=" + encodeURIComponent("Hi, I want to try the 2-day free trial at Sarthak Library Shahjahanpur.");

  /* 6. Pointer-tracking radial gold spotlight on interactive cards */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    d.querySelectorAll(".xc, .pc, .post-card, .fg > div").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        el.style.setProperty("--my", (e.clientY - rect.top) + "px");
      }, { passive: true });
    });
  }

  /* 7. Progressive staggered scroll-reveal choreography */
  if (!reduce && "IntersectionObserver" in window) {
    r.classList.add("sl-anim");
    var targets = d.querySelectorAll(".intro-g, .specs > div, .gal figure, .qg > div, .xc, .fg > div, .pc, .post-card, .rules, .cn, .tw");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

    targets.forEach(function (el, idx) {
      el.classList.add("rv");
      el.style.setProperty("--d", ((idx % 4) * 70) + "ms");
      io.observe(el);
    });
  }

  /* 8. Smooth metric count-up for hero stats (pure numeric or numeric + unit) */
  if (!reduce) {
    d.querySelectorAll(".stats b").forEach(function (b) {
      var raw = b.textContent.trim();
      var m = raw.match(/^(\d+)(\s*[A-Za-z]+)?$/);
      if (!m) return;
      var target = parseInt(m[1], 10), suffix = m[2] || "", start = performance.now(), dur = 950;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* 9. Interactive click-to-zoom lightbox for library photo galleries */
  var imgs = Array.prototype.slice.call(d.querySelectorAll(".gal figure img"));
  if (imgs.length) {
    var lb = d.createElement("div");
    lb.className = "sl-lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Library photo preview");
    lb.innerHTML = '<button class="sl-lb-btn" type="button" aria-label="Close preview">✕</button><button class="sl-lb-nav sl-lb-prev" type="button" aria-label="Previous photo">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="sl-lb-nav sl-lb-next" type="button" aria-label="Next photo">›</button>';
    d.body.appendChild(lb);

    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector("figcaption"), cur = 0;
    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      var im = imgs[cur];
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt || "";
      var fig = im.closest("figure");
      lbCap.textContent = fig && fig.querySelector("figcaption") ? fig.querySelector("figcaption").textContent : im.alt;
    }
    function openLB(i) { show(i); lb.classList.add("open"); d.body.classList.add("lock"); }
    function closeLB() { lb.classList.remove("open"); d.body.classList.remove("lock"); }

    imgs.forEach(function (im, i) {
      var fig = im.closest("figure") || im;
      fig.addEventListener("click", function () { openLB(i); });
    });
    lb.querySelector(".sl-lb-btn").onclick = closeLB;
    lb.querySelector(".sl-lb-prev").onclick = function (e) { e.stopPropagation(); show(cur - 1); };
    lb.querySelector(".sl-lb-next").onclick = function (e) { e.stopPropagation(); show(cur + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
    d.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
    });
  }
})();
