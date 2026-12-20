(function () {
  var d = document,
    $ = function (i) { return d.getElementById(i); },
    r = d.documentElement,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
    hasHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
  }

  /* Strip removed legacy #student hash cleanly */
  if (location.hash === "#student" && history.replaceState) {
    history.replaceState(null, "", location.pathname + location.search);
  }

  /* 0. Toast helper for copy / quick feedback */
  var toastEl = null, toastT = 0;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = d.createElement("div");
      toastEl.className = "sl-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      d.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(label); }).catch(function () { showToast(text); });
    } else {
      showToast(text);
    }
  }

  /* 1. Theme toggle + monochrome mobile theme-color */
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

  /* 3. Scroll progress hairline (#sp), frosted nav elevation, back-to-top & article reading pill */
  var bt = $("bt"), sp = $("sp"), nav = d.querySelector("nav"), raf = 0;
  var art = d.querySelector("article .prose"), readPill = null;
  if (art) {
    readPill = d.createElement("div");
    readPill.className = "sl-read-pill";
    readPill.setAttribute("aria-hidden", "true");
    readPill.innerHTML = '<i></i><span>0% read</span>';
    d.body.appendChild(readPill);
  }
  function onScroll() {
    raf = 0;
    var y = scrollY || 0;
    if (bt) bt.classList.toggle("on", y > 520);
    if (nav) nav.classList.toggle("scrolled", y > 16);
    var max = d.documentElement.scrollHeight - innerHeight;
    var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (sp) sp.style.transform = "scaleX(" + pct + ")";
    if (readPill) {
      var rect = art.getBoundingClientRect();
      var total = art.offsetHeight - innerHeight * 0.6;
      var prog = total > 0 ? Math.min(100, Math.max(0, Math.round((-rect.top + innerHeight * 0.2) / total * 100))) : 0;
      readPill.classList.toggle("on", y > 260 && prog < 99);
      readPill.querySelector("span").textContent = prog + "% read";
    }
  }
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();
  if (bt) bt.onclick = function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };

  /* 4. Dynamic year & WhatsApp CTA */
  var y = $("yr");
  if (y) y.textContent = new Date().getFullYear();
  var w = $("wa");
  if (w) w.href = "https://wa.me/919450860232?text=" + encodeURIComponent("Hi, I want to try the 2-day free trial at Sarthak Library Shahjahanpur.");

  /* 5. Live Real-Time IST Open/Closes Status Pill (Asia/Kolkata, 8 AM - 8 PM daily) */
  var liveEl = d.querySelector(".hero .live");
  function updateLiveIST() {
    if (!liveEl) return;
    try {
      var now = new Date();
      var ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      var mins = ist.getHours() * 60 + ist.getMinutes();
      var span = liveEl.querySelector("span");
      if (!span) return;
      if (mins >= 480 && mins < 1200) {
        var rem = 1200 - mins, h = Math.floor(rem / 60), m = rem % 60;
        var leftTxt = h > 0 ? (h + "h " + (m > 0 ? m + "m" : "")) : (m + "m");
        liveEl.classList.remove("closed");
        span.textContent = "Open now · Closes in " + leftTxt.trim() + " · Near Loharon Wala Chauraha";
      } else {
        liveEl.classList.add("closed");
        span.textContent = (mins < 480 ? "Opens today at 8:00 AM" : "Opens tomorrow at 8:00 AM") + " · Daily 8 AM – 8 PM";
      }
    } catch (e) {}
  }
  if (liveEl) { updateLiveIST(); setInterval(updateLiveIST, 60000); }

  /* 6. Command Palette (Ctrl+K / ⌘K) + Navbar Search Button across all public pages */
  var toolsEl = d.querySelector("nav .tools");
  if (toolsEl && !d.getElementById("cmdBtn")) {
    var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");
    var cBtn = d.createElement("button");
    cBtn.type = "button";
    cBtn.id = "cmdBtn";
    cBtn.className = "cmd-trig";
    cBtn.setAttribute("aria-label", "Quick search tools, guides and pages");
    cBtn.className = "icon-btn";
    cBtn.setAttribute("aria-label", "Search library (" + (isMac ? "⌘K" : "Ctrl+K") + ")");
    cBtn.setAttribute("title", "Search (" + (isMac ? "⌘K" : "Ctrl+K") + ")");
    cBtn.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    toolsEl.insertBefore(cBtn, tg || toolsEl.firstChild);

    var ITEMS = [
      { g: "Quick Actions", t: "Start 2-Day Free Trial (₹0)", k: "book reserve seat trial free", u: "/plans.html#booking" },
      { g: "Quick Actions", t: "Start 1-Min Box Breathing Reset", k: "calm relax stress break breathe", act: function () { if (window.SLOpenBreathing) window.SLOpenBreathing(); } },
      { g: "Quick Actions", t: "Toggle Timer Tic-Tic Sound", k: "clock tick sound audio focus", act: function () { if (window.SLToggleTick) { window.SLToggleTick(); showToast("Toggled timer tick sound"); } else { location.href = "/#top"; } } },
      { g: "Quick Actions", t: "Toggle Dark / Light Mode", k: "theme dark light night", act: function () { th(r.dataset.theme === "dark" ? "light" : "dark"); showToast("Switched to " + r.dataset.theme + " mode"); } },
      { g: "Quick Actions", t: "Copy Phone (+91 94508 60232)", k: "call phone number mobile contact", act: function () { copyText("+91 94508 60232", "Phone number copied"); } },
      { g: "Quick Actions", t: "Copy Library Address", k: "location map gangapuram loharon chauraha", act: function () { copyText("355, Moh. Gangapuram Colony, Tilhar Zai, Near Malik Montessori School, Loharon Wala Chauraha, Shahjahanpur, UP 242001", "Library address copied"); } },
      { g: "Study Hub", t: "Today's Current Affairs (140 Verified Items)", k: "news national international tech space sports awards military exercises", u: "/daily-current-affairs.html" },
      { g: "Study Hub", t: "Revision Handbooks & Strategy PDFs (45 PDFs)", k: "notes pdf textbooks static gk polity science history geography quant", u: "/exam-notes.html" },
      { g: "Revision Handbooks (PDF)", t: "Static GK Revision Handbook — Tier I (UPSC/CDS PDF)", k: "static gk awards unesco parks exercises tier 1 pdf", u: "/pdfs/static-gk-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Static GK Revision Handbook — Tier II (SSC/Bank/RRB PDF)", k: "static gk awards orgs railways ports tier 2 pdf", u: "/pdfs/static-gk-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Static GK Revision Handbook — Tier III (State/Police PDF)", k: "static gk awards dances parks days tier 3 pdf", u: "/pdfs/static-gk-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Polity Revision Handbook — Tier I (UPSC/CDS PDF)", k: "polity constitution articles cases tier 1 pdf", u: "/pdfs/polity-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Polity Revision Handbook — Tier II (SSC/RRB PDF)", k: "polity constitution amendments emergency tier 2 pdf", u: "/pdfs/polity-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Polity Revision Handbook — Tier III (State/Police PDF)", k: "polity constitution rights panchayats tier 3 pdf", u: "/pdfs/polity-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "NCERT Science Revision Handbook — Tier I (UPSC/CDS PDF)", k: "science physics chemistry biology ncert tier 1 pdf", u: "/pdfs/ncert-science-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "NCERT Science Revision Handbook — Tier II (SSC/RRB PDF)", k: "science numericals polymers ncert tier 2 pdf", u: "/pdfs/ncert-science-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "NCERT Science Revision Handbook — Tier III (State/Police PDF)", k: "science basics vitamins ncert tier 3 pdf", u: "/pdfs/ncert-science-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Modern History Revision Handbook — Tier I (UPSC/CDS PDF)", k: "modern history 1857 gandhi spectrum tier 1 pdf", u: "/pdfs/modern-history-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Modern History Revision Handbook — Tier II (SSC/RRB PDF)", k: "modern history viceroys press education tier 2 pdf", u: "/pdfs/modern-history-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Modern History Revision Handbook — Tier III (State/Police PDF)", k: "modern history freedom struggle tier 3 pdf", u: "/pdfs/modern-history-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Geography Revision Handbook — Tier I (UPSC/CDS PDF)", k: "geography physical indian monsoon ramsar currents tier 1 pdf", u: "/pdfs/geography-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Geography Revision Handbook — Tier II (SSC/RRB PDF)", k: "geography world straits winds volcanoes rivers tier 2 pdf", u: "/pdfs/geography-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Geography Revision Handbook — Tier III (State/Police PDF)", k: "geography india passes rivers soils crops tier 3 pdf", u: "/pdfs/geography-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "English Grammar Revision Handbook — Tier I (CDS/CAT PDF)", k: "english grammar syntax subjunctive homophones tones tier 1 pdf", u: "/pdfs/english-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "English Grammar Revision Handbook — Tier II (SSC/Bank PDF)", k: "english voice narration conditionals phrasal verbs roots tier 2 pdf", u: "/pdfs/english-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "English Grammar Revision Handbook — Tier III (State/CTET PDF)", k: "english nouns tenses articles idioms spellings tier 3 pdf", u: "/pdfs/english-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Economy Revision Handbook — Tier I (UPSC/CDS PDF · 24p)", k: "economy banking rbi 16th finance commission budget gst tier 1 pdf", u: "/pdfs/economy-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Economy Revision Handbook — Tier II (Bank/SSC PDF · 21p)", k: "economy banking npa basel bop wto money market tier 2 pdf", u: "/pdfs/economy-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Indian Economy Revision Handbook — Tier III (State/PET PDF · 17p)", k: "economy gdp inflation rbi budget gst schemes tier 3 pdf", u: "/pdfs/economy-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Quantitative Aptitude Revision Handbook — Tier I (CDS/CAT PDF)", k: "maths quant algebra geometry trig probability statistics tier 1 pdf", u: "/pdfs/quant-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Quantitative Aptitude Revision Handbook — Tier II (SSC/Bank PDF)", k: "maths quant percentage ratio ci si algebra geometry tier 2 pdf", u: "/pdfs/quant-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "Quantitative Aptitude Revision Handbook — Tier III (State/Police PDF)", k: "maths arithmetic number system mensuration di tier 3 pdf", u: "/pdfs/quant-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "General Hindi Revision Handbook — Tier I (UPPSC/CSAT PDF)", k: "hindi vyakaran rajbhasha patra lekhan sahitya tier 1 pdf", u: "/pdfs/general-hindi-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "General Hindi Revision Handbook — Tier II (RO-ARO/UP SI PDF)", k: "hindi sandhi samas visheshya sahitya jnanpith tier 2 pdf", u: "/pdfs/general-hindi-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "General Hindi Revision Handbook — Tier III (UP Police/PET PDF)", k: "hindi varnamala tatsam vilom ras chhand alankar tier 3 pdf", u: "/pdfs/general-hindi-tier3.pdf" },
      { g: "Revision Handbooks (PDF)", t: "UP Special GK Revision Handbook — Tier I (UPPSC Paper V & VI)", k: "uttar pradesh uppsc budget 2026 ramsar agro climatic tier 1 pdf", u: "/pdfs/up-special-gk-tier1.pdf" },
      { g: "Revision Handbooks (PDF)", t: "UP Special GK Revision Handbook — Tier II (RO-ARO/VDO/SI PDF)", k: "uttar pradesh tribes minerals defence corridor budget tier 2 pdf", u: "/pdfs/up-special-gk-tier2.pdf" },
      { g: "Revision Handbooks (PDF)", t: "UP Special GK Revision Handbook — Tier III (PET/Police PDF)", k: "uttar pradesh 75 districts odop rivers census 14 ramsar tier 3 pdf", u: "/pdfs/up-special-gk-tier3.pdf" },
      { g: "Library Pages", t: "Home", k: "main landing focus timer", u: "/" },
      { g: "Library Pages", t: "Facilities & Rules", k: "wifi ro water cctv silent desk", u: "/facilities.html" },
      { g: "Library Pages", t: "₹500 Full Day Plan & Booking", k: "fees price discount 3 months 6 months", u: "/plans.html" },
      { g: "Library Pages", t: "Library Photos (8 Real Photos)", k: "gallery desks chairs interior", u: "/library-photos-shahjahanpur.html" },
      { g: "Library Pages", t: "FAQ (Frequently Asked Questions)", k: "questions timings fees concessions", u: "/faq.html" },
      { g: "Library Pages", t: "Contact & Directions", k: "map address call whatsapp", u: "/contact.html" },
      { g: "Free Student Tools", t: "All Free Student Tools Hub", k: "calculators timers hub", u: "/free-tools.html" },
      { g: "Free Student Tools", t: "Photo & Signature Resizer (20KB–50KB)", k: "ssc upsssc upsc form compress image", u: "/photo-signature-resizer.html" },
      { g: "Free Student Tools", t: "Exam Age Calculator", k: "dob cutoff ssc police upsc age limit", u: "/exam-age-calculator.html" },
      { g: "Free Student Tools", t: "Marks & Negative Marking Calculator", k: "score accuracy ssc upsc rrb pet", u: "/negative-marking-calculator.html" },
      { g: "Free Student Tools", t: "Daily Study Tracker & Status Card", k: "hours streak whatsapp card", u: "/study-tracker.html" },
      { g: "Free Student Tools", t: "Digital OMR Practice Sheet", k: "bubbles mock test offline pdf", u: "/omr-practice-sheet.html" },
      { g: "Free Student Tools", t: "Mental Maths Speed Drill", k: "tables squares cubes fractions quant", u: "/maths-speed-drill.html" },
      { g: "Free Student Tools", t: "Typing Speed Test (WPM)", k: "english ssc chsl upsssc keyboard", u: "/typing-speed-test.html" },
      { g: "Free Student Tools", t: "CGPA to Percentage Calculator", k: "mjpru aktu cbse sgpa marks", u: "/cgpa-percentage-calculator.html" },
      { g: "Free Student Tools", t: "Pomodoro Timer (25/5)", k: "focus break countdown", u: "/pomodoro-timer.html" },
      { g: "Free Student Tools", t: "Study Timer (25 / 45 / 60 / 90 min)", k: "focus blocks countdown", u: "/study-timer.html" },
      { g: "Free Student Tools", t: "Mock Test Exam Timer (30–180 min)", k: "full length paper clock", u: "/exam-timer-mock-test.html" },
      { g: "Exam Guides", t: "All 16 Exam Preparation Guides", k: "blog tips articles", u: "/exam-tips.html" },
      { g: "Exam Guides", t: "UPSC & State PCS Preparation Tips", k: "ias pcs ncert mains prelims", u: "/upsc-preparation-tips.html" },
      { g: "Exam Guides", t: "SSC CGL & CHSL Tips", k: "quant reasoning english speed", u: "/ssc-cgl-chsl-tips.html" },
      { g: "Exam Guides", t: "NDA & CDS Written + SSB Guide", k: "defence officer ima ina ota", u: "/nda-cds-preparation-tips.html" },
      { g: "Exam Guides", t: "Defence & Police Exam Tips", k: "agniveer up police physical running", u: "/defence-police-exam-tips.html" },
      { g: "Exam Guides", t: "Banking (IBPS / SBI) Tips", k: "po clerk puzzles di awareness", u: "/banking-ibps-sbi-tips.html" },
      { g: "Exam Guides", t: "Railways (RRB NTPC / Group D) Tips", k: "science pyq alp", u: "/railways-rrb-tips.html" },
      { g: "Exam Guides", t: "UPSSSC PET & UP State Exams", k: "hindi gk lekhpal up", u: "/upsssc-pet-up-exams-preparation-tips.html" },
      { g: "Exam Guides", t: "JEE Main & Advanced Plan", k: "iit nit physics chemistry maths", u: "/jee-main-advanced-preparation-tips.html" },
      { g: "Exam Guides", t: "NEET UG Biology & NCERT Plan", k: "medical mbbs omr", u: "/neet-ug-preparation-tips.html" },
      { g: "Exam Guides", t: "CTET & UPTET Teaching Tips", k: "pedagogy cdp paper 1 2", u: "/ctet-uptet-tips.html" },
      { g: "Exam Guides", t: "CUET UG / CAT / CLAT / GATE / UGC NET", k: "entrance mba law engineering", u: "/exam-tips.html" },
      { g: "Exam Guides", t: "Study Habits That Raise Your Score", k: "active recall spaced revision sleep", u: "/study-habits-for-exam-prep.html" }
    ];

    var cmdOv = d.createElement("div");
    cmdOv.className = "sl-cmd-ov";
    cmdOv.setAttribute("role", "dialog");
    cmdOv.setAttribute("aria-modal", "true");
    cmdOv.setAttribute("aria-label", "Quick search");
    cmdOv.innerHTML =
      '<div class="sl-cmd">' +
      '<div class="sl-cmd-top"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="slCmdIn" type="search" placeholder="Jump to any tool, exam guide, or action…" autocomplete="off">' +
      '<button type="button" class="sl-cmd-esc" id="slCmdX">ESC</button></div>' +
      '<div class="sl-cmd-list" id="slCmdList"></div>' +
      '<div class="sl-cmd-ft"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate · <kbd>↵</kbd> open</span><span>Sarthak Library</span></div>' +
      '</div>';
    d.body.appendChild(cmdOv);

    var cIn = $("slCmdIn"), cList = $("slCmdList"), cIdx = 0, cShown = [];
    function renderCmd(q) {
      q = (q || "").trim().toLowerCase();
      var terms = q ? q.split(/\s+/) : [];
      cShown = ITEMS.filter(function (it) {
        if (!terms.length) return true;
        var hay = (it.t + " " + it.k + " " + it.g).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) > -1; });
      }).slice(0, 14);
      cIdx = 0;
      if (!cShown.length) {
        cList.innerHTML = '<div class="sl-cmd-empty">No matching tool or page found. Try “OMR”, “UPSC”, “typing”, or “trial”.</div>';
        return;
      }
      var html = "", lastG = "";
      cShown.forEach(function (it, i) {
        if (it.g !== lastG) { lastG = it.g; html += '<div class="sl-cmd-grp">' + it.g + '</div>'; }
        html += '<button type="button" class="sl-cmd-item' + (i === 0 ? " on" : "") + '" data-i="' + i + '"><span>' + it.t + '</span><small>' + (it.act ? "Action" : "Open →") + '</small></button>';
      });
      cList.innerHTML = html;
      cList.querySelectorAll(".sl-cmd-item").forEach(function (b) {
        b.onmouseenter = function () { setCmdIdx(+b.dataset.i); };
        b.onclick = function () { runCmd(+b.dataset.i); };
      });
    }
    function setCmdIdx(i) {
      if (!cShown.length) return;
      cIdx = (i + cShown.length) % cShown.length;
      cList.querySelectorAll(".sl-cmd-item").forEach(function (b, j) {
        var on = j === cIdx;
        b.classList.toggle("on", on);
        if (on) b.scrollIntoView({ block: "nearest" });
      });
    }
    function runCmd(i) {
      var it = cShown[i];
      if (!it) return;
      closeCmd();
      if (it.act) it.act();
      else if (it.u) location.href = it.u;
    }
    function openCmd() {
      cmdOv.classList.add("open");
      d.body.classList.add("lock");
      cIn.value = "";
      renderCmd("");
      setTimeout(function () { cIn.focus(); }, 30);
    }
    function closeCmd() {
      cmdOv.classList.remove("open");
      d.body.classList.remove("lock");
    }
    cBtn.onclick = openCmd;
    $("slCmdX").onclick = closeCmd;
    cmdOv.addEventListener("click", function (e) { if (e.target === cmdOv) closeCmd(); });
    cIn.addEventListener("input", function () { renderCmd(cIn.value); });
    d.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdOv.classList.contains("open")) closeCmd(); else openCmd();
        return;
      }
      if (!cmdOv.classList.contains("open")) return;
      if (e.key === "Escape") { e.preventDefault(); closeCmd(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); setCmdIdx(cIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setCmdIdx(cIdx - 1); }
      else if (e.key === "Enter") { e.preventDefault(); runCmd(cIdx); }
    });
  }

  /* 7. Pointer-tracking spotlight, 3D specular tilt & subtle magnetic buttons */
  if (!reduce && hasHover) {
    d.querySelectorAll(".xc, .pc, .post-card, .rel, .fg > div").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        el.style.setProperty("--my", (e.clientY - rect.top) + "px");
      }, { passive: true });
    });

    /* Subtle 3D tilt on hero focus dial & membership pass */
    d.querySelectorAll(".hero .focus, .pass").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (d.fullscreenElement === card) return;
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        var rx = (0.5 - py) * 5;
        var ry = (px - 0.5) * 5;
        card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
        card.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });

    /* Subtle magnetic pull on hero & CTA primary buttons */
    d.querySelectorAll(".hero .cta .btn, .cn .cta .btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - rect.left - rect.width / 2) * 0.12;
        var dy = (e.clientY - rect.top - rect.height / 2) * 0.16;
        btn.style.transform = "translate(" + dx.toFixed(1) + "px," + (dy - 2).toFixed(1) + "px)";
      }, { passive: true });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* 8. Progressive staggered scroll-reveal choreography */
  if (!reduce && "IntersectionObserver" in window) {
    r.classList.add("sl-anim");
    var targets = d.querySelectorAll(".intro-g, .specs > div, .gal figure, .qg > div, .xc, .fg > div, .pc, .post-card, .rel, .rules, .cn, .tw, .ekit, .plan-card");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

    targets.forEach(function (el, idx) {
      el.classList.add("rv");
      el.style.setProperty("--d", ((idx % 4) * 55) + "ms");
      io.observe(el);
    });
  }

  /* 9. Smooth cubic count-up for numeric hero stats */
  if (!reduce) {
    d.querySelectorAll(".stats b").forEach(function (b) {
      var raw = b.textContent.trim();
      var m = raw.match(/^(\d+)(\s*[A-Za-z]+)?$/);
      if (!m) return;
      var target = parseInt(m[1], 10), suffix = m[2] || "", start = performance.now(), dur = 900;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* 10. Interactive Exam Study Kit Finder (Homepage #ekit) */
  var ekit = $("ekit");
  if (ekit) {
    var KITS = {
      upsc: {
        title: "UPSC & State PCS Study Kit",
        desc: "Start with syllabus + NCERTs, maintain one weekly current-affairs notebook, and drill Prelims accuracy under strict 1/3 negative marking.",
        rx: "Recommended desk block: 60 min deep reading + 10 min blank-page active recall.",
        mins: 60,
        links: [
          ["UPSC Guide", "/upsc-preparation-tips.html"],
          ["Negative Marking Calc", "/negative-marking-calculator.html"],
          ["Daily Study Tracker", "/study-tracker.html"],
          ["Exam Age Check", "/exam-age-calculator.html"]
        ]
      },
      ssc: {
        title: "SSC CGL, CHSL & MTS Kit",
        desc: "Separate accuracy from speed: drill mental calculations daily, log mistakes weekly, and build steady English typing WPM early.",
        rx: "Recommended desk block: 25 min timed quant drill + 10 min typing test.",
        mins: 25,
        links: [
          ["SSC Speed Guide", "/ssc-cgl-chsl-tips.html"],
          ["Maths Speed Drill", "/maths-speed-drill.html"],
          ["Typing Speed Test", "/typing-speed-test.html"],
          ["Photo Resizer", "/photo-signature-resizer.html"]
        ]
      },
      defence: {
        title: "Defence (NDA, CDS & Police) Kit",
        desc: "Run written practice and physical conditioning in parallel from month one. Check exact age cut-offs and practise full OMR mock papers.",
        rx: "Recommended desk block: 45 min Maths/English practice + 25 min GK revision.",
        mins: 45,
        links: [
          ["NDA & CDS Guide", "/nda-cds-preparation-tips.html"],
          ["Defence & Police Guide", "/defence-police-exam-tips.html"],
          ["Digital OMR Sheet", "/omr-practice-sheet.html"],
          ["Exam Age Calc", "/exam-age-calculator.html"]
        ]
      },
      banking: {
        title: "Banking (IBPS / SBI) Kit",
        desc: "Prelims is a speed trial in puzzles, seating arrangement and DI. Train sectional timing and keep a daily financial awareness notebook.",
        rx: "Recommended desk block: 25 min timed puzzle sets + 25 min DI & arithmetic.",
        mins: 25,
        links: [
          ["Banking Guide", "/banking-ibps-sbi-tips.html"],
          ["Maths Speed Drill", "/maths-speed-drill.html"],
          ["Mock Test Timer", "/exam-timer-mock-test.html"],
          ["Daily Study Tracker", "/study-tracker.html"]
        ]
      },
      railways: {
        title: "Railways (RRB NTPC / Group D) Kit",
        desc: "Go deep on Class 6–10 NCERT science, fast school-level arithmetic, and ten years of previous RRB papers under CBT conditions.",
        rx: "Recommended desk block: 45 min NCERT science + 25 min PYQ speed set.",
        mins: 45,
        links: [
          ["Railways RRB Guide", "/railways-rrb-tips.html"],
          ["Negative Marking Calc", "/negative-marking-calculator.html"],
          ["Maths Speed Drill", "/maths-speed-drill.html"],
          ["Photo Resizer", "/photo-signature-resizer.html"]
        ]
      },
      up: {
        title: "UPSSSC PET & UP State Exams Kit",
        desc: "Build one strong foundation across Hindi, arithmetic, reasoning, and a dedicated Uttar Pradesh GK notebook that carries across recruitments.",
        rx: "Recommended desk block: 45 min Hindi & UP GK + 25 min timed OMR mock.",
        mins: 45,
        links: [
          ["UPSSSC PET Guide", "/upsssc-pet-up-exams-preparation-tips.html"],
          ["Digital OMR Sheet", "/omr-practice-sheet.html"],
          ["Exam Age Calc", "/exam-age-calculator.html"],
          ["Photo Resizer", "/photo-signature-resizer.html"]
        ]
      },
      jeeneet: {
        title: "JEE & NEET UG Kit",
        desc: "Anchor Biology and Chemistry in NCERT line by line, keep an honest numerical error log, and rehearse full 3-hour timed sittings.",
        rx: "Recommended desk block: 60 min timed problem solving + 15 min error-log review.",
        mins: 60,
        links: [
          ["JEE Guide", "/jee-main-advanced-preparation-tips.html"],
          ["NEET Guide →", "/neet-ug-preparation-tips.html"],
          ["Digital OMR Sheet", "/omr-practice-sheet.html"],
          ["Mock Test Timer", "/exam-timer-mock-test.html"]
        ]
      }
    };
    var ekOut = $("ekit-out");
    function paintKit(key) {
      var k = KITS[key] || KITS.upsc;
      ekOut.innerHTML =
        '<div><h3>' + k.title + '</h3><p>' + k.desc + '</p><div class="ekit-links">' +
        k.links.map(function (l) { return '<a href="' + l[1] + '">' + l[0] + '</a>'; }).join("") +
        '</div></div>' +
        '<div class="ekit-rx"><small>Focus prescription</small><strong>' + k.rx + '</strong>' +
        '<button type="button" class="btn sm" id="ekitGo">Launch ' + k.mins + ' min focus timer ↑</button></div>';
      $("ekitGo").onclick = function () { if (window.SLFocusLaunch) window.SLFocusLaunch(k.mins); };
    }
    ekit.querySelectorAll(".ekit-chips button").forEach(function (b) {
      b.onclick = function () {
        ekit.querySelectorAll(".ekit-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        paintKit(b.getAttribute("data-kit"));
      };
    });
    paintKit("upsc");
  }

  /* 11. Interactive Plan Cards Sync with Booking Form (plans.html) */
  var pCards = d.querySelectorAll(".plan-card[data-dur]");
  if (pCards.length) {
    var duSel = $("du");
    function syncCards(val) {
      pCards.forEach(function (c) {
        var on = c.getAttribute("data-dur") === String(val);
        c.classList.toggle("on", on);
        var b = c.querySelector(".btn");
        if (b) {
          b.classList.toggle("ghost", !on);
          var dNum = c.getAttribute("data-dur"); b.textContent = on ? "Selected" : "Select " + dNum + (dNum === "1" ? " month" : " months");
        }
      });
    }
    pCards.forEach(function (c) {
      c.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.click(); }
      });
      c.addEventListener("click", function () {
        var dur = c.getAttribute("data-dur");
        if (duSel) {
          duSel.value = dur;
          duSel.dispatchEvent(new Event("change", { bubbles: true }));
        }
        syncCards(dur);
        var bk = $("booking");
        if (bk) bk.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      });
    });
    if (duSel) duSel.addEventListener("change", function () { syncCards(duSel.value); });
  }

  /* 12. Instant FAQ Search Filter (faq.html) */
  var faqIn = $("faqSearch"), fqBox = $("fq");
  if (faqIn && fqBox) {
    var fqItems = Array.prototype.slice.call(fqBox.querySelectorAll("details"));
    var fqCnt = $("faqCount");
    faqIn.addEventListener("input", function () {
      var q = faqIn.value.trim().toLowerCase(), shown = 0;
      fqItems.forEach(function (el) {
        var hit = !q || el.textContent.toLowerCase().indexOf(q) > -1;
        el.hidden = !hit;
        if (q && hit) el.open = true;
        else if (!q) el.open = false;
        if (hit) shown++;
      });
      if (fqCnt) fqCnt.textContent = q ? (shown + " matching question" + (shown === 1 ? "" : "s")) : "";
    });
  }

  /* 13. Copy-to-Clipboard buttons (contact.html) */
  d.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy"), btn.getAttribute("data-copy-msg") || "Copied");
    });
  });

  /* 14. Active Table-of-Contents ScrollSpy on Exam-Tip article pages */
  var tocLinks = Array.prototype.slice.call(d.querySelectorAll(".rail ol a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = [];
    tocLinks.forEach(function (a) {
      var h = d.getElementById(a.getAttribute("href").slice(1));
      if (h) map.push({ h: h, a: a });
    });
    if (map.length) {
      map[0].a.classList.add("on");
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            var hit = map.find(function (x) { return x.h === en.target; });
            if (hit) {
              tocLinks.forEach(function (x) { x.classList.remove("on"); });
              hit.a.classList.add("on");
            }
          }
        });
      }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
      map.forEach(function (x) { spy.observe(x.h); });
    }
  }

  /* 15. Full-screen keyboard & touch-swipe lightbox for library photo galleries */
  var imgs = Array.prototype.slice.call(d.querySelectorAll(".gal figure img"));
  if (imgs.length) {
    var lb = d.createElement("div");
    lb.className = "sl-lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Library photo preview");
    lb.innerHTML =
      '<span class="sl-lb-count" aria-live="polite"></span>' +
      '<button class="sl-lb-btn" type="button" aria-label="Close preview">✕</button>' +
      '<button class="sl-lb-nav sl-lb-prev" type="button" aria-label="Previous photo">‹</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="sl-lb-nav sl-lb-next" type="button" aria-label="Next photo">›</button>';
    d.body.appendChild(lb);

    var lbImg = lb.querySelector("img"),
      lbCap = lb.querySelector("figcaption"),
      lbCnt = lb.querySelector(".sl-lb-count"),
      cur = 0, tx = 0;

    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      var im = imgs[cur];
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt || "";
      var fig = im.closest("figure");
      lbCap.textContent = fig && fig.querySelector("figcaption") ? fig.querySelector("figcaption").textContent : im.alt;
      lbCnt.textContent = (cur + 1) + " / " + imgs.length;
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
    lb.addEventListener("touchstart", function (e) { if (e.touches.length) tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 42) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    d.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowLeft") show(cur - 1);
      else if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* 16. Public holiday closure banner (if declared by admin) */
  var hb = $("hb");
  if (hb) {
    fetch("https://bypixbchtdyimshlnbkn.supabase.co/rest/v1/rpc/public_closures", {
      method: "POST",
      headers: {
        apikey: "sb_publishable_jURYK2fzBX1ZJnt5n8bLXw_f1TkxO8h",
        "Content-Type": "application/json"
      },
      body: "{}"
    })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (a) {
        if (!a || !a.length) return;
        var c = a[0], t = new Date();
        var td = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())).toISOString().slice(0, 10);
        var on = c.start_date <= td && td <= c.end_date;
        var fd = function (x) {
          try { return new Date(x).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }
          catch (e) { return x || ""; }
        };
        hb.textContent = (on ? "Closed today" : "Closed") + " " + fd(c.start_date) + " to " + fd(c.end_date) +
          (c.note ? " for " + c.note : "") + ". Membership periods are extended automatically.";
        hb.hidden = false;
      })
      .catch(function () {});
  }

  /* 17. Guided 1-Minute 4-4-4-4 Box Breathing Reset Modal */
  var brOv = null, brTimer = 0;
  function openBreathing() {
    if (!brOv) {
      brOv = d.createElement("div");
      brOv.className = "sl-br-ov";
      brOv.setAttribute("role", "dialog");
      brOv.setAttribute("aria-modal", "true");
      brOv.setAttribute("aria-label", "1-minute box breathing reset");
      brOv.innerHTML =
        '<div class="sl-br">' +
        '<h3>Box Breathing Reset</h3>' +
        '<p>4s inhale · 4s hold · 4s exhale · 4s hold — clears exam fatigue fast.</p>' +
        '<div class="sl-br-stage"><div class="sl-br-ring"></div><div class="sl-br-orb" id="slBrOrb"></div><span class="sl-br-lbl" id="slBrLbl">Ready</span></div>' +
        '<div class="sl-br-cnt" id="slBrCnt">60 seconds remaining</div>' +
        '<button type="button" class="btn sm" id="slBrClose">Done</button>' +
        '</div>';
      d.body.appendChild(brOv);
      $("slBrClose").onclick = closeBreathing;
      brOv.addEventListener("click", function (e) { if (e.target === brOv) closeBreathing(); });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape" && brOv.classList.contains("open")) closeBreathing(); });
    }
    brOv.classList.add("open");
    d.body.classList.add("lock");
    var orb = $("slBrOrb"), lbl = $("slBrLbl"), cnt = $("slBrCnt");
    var sec = 60, phases = [["Inhale", true], ["Hold", true], ["Exhale", false], ["Hold", false]];
    clearInterval(brTimer);
    function step() {
      if (sec <= 0) {
        clearInterval(brTimer);
        orb.classList.remove("big");
        lbl.textContent = "Refreshed";
        cnt.textContent = "Great reset. Back to deep focus.";
        return;
      }
      var idx = Math.floor((60 - sec) / 4) % 4;
      var remInPhase = 4 - ((60 - sec) % 4);
      lbl.textContent = phases[idx][0] + " · " + remInPhase;
      orb.classList.toggle("big", phases[idx][1]);
      cnt.textContent = sec + "s remaining";
      sec--;
    }
    step();
    brTimer = setInterval(step, 1000);
  }
  function closeBreathing() {
    clearInterval(brTimer);
    if (brOv) brOv.classList.remove("open");
    d.body.classList.remove("lock");
  }
  window.SLOpenBreathing = openBreathing;

  /* 18. Interactive Hindi/English Study Mantra Cycler on Hero Pill (.hi) */
  var hiEl = d.querySelector(".hero .hi");
  if (hiEl) {
    var MANTRAS = [
      "सपने बड़े हैं, तो मेहनत भी बड़ी करो।",
      "हर दिन का अनुशासन ही कल की सफलता बनता है।",
      "खामोशी से मेहनत करो, सफलता शोर मचाएगी।",
      "एक शांत कुर्सी, एक लक्ष्य और हर रोज़ की निरंतरता।",
      "कल के लिए मत टालो — आज का एक घंटा ही फर्क बनाता है।"
    ];
    var mIdx = 0;
    hiEl.title = "Tap for another study mantra";
    hiEl.innerHTML = '<span>' + MANTRAS[0] + '</span><span class="hi-swap" aria-hidden="true">↻</span>';
    hiEl.addEventListener("click", function () {
      mIdx = (mIdx + 1) % MANTRAS.length;
      hiEl.querySelector("span").textContent = MANTRAS[mIdx];
    });
  }

  /* 19. Personal Target Exam Countdown Widget (#ecount) */
  var ec = $("ecount");
  if (ec) {
    var EC_KEY = "sl-exam-cd-v1";
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(EC_KEY) || "null"); } catch (e) {}
    if (!saved || !saved.date) {
      var defDate = new Date();
      defDate.setDate(defDate.getDate() + 90);
      saved = { name: "Your Target Exam", date: defDate.toISOString().slice(0, 10) };
    }
    var ecNm = $("ecName"), ecDt = $("ecDate"), ecTitle = $("ecTitle"), ecForm = $("ecForm");
    if (ecNm) ecNm.value = saved.name === "Your Target Exam" ? "" : saved.name;
    if (ecDt) ecDt.value = saved.date;

    function paintCD() {
      if (ecTitle) ecTitle.textContent = (saved.name || "Your Target Exam") + " Countdown";
      var target = new Date(saved.date + "T09:00:00+05:30").getTime();
      var diff = Math.max(0, target - Date.now());
      var days = Math.floor(diff / 86400000);
      var hrs = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      if ($("cdD")) $("cdD").textContent = String(days);
      if ($("cdH")) $("cdH").textContent = (hrs < 10 ? "0" : "") + hrs;
      if ($("cdM")) $("cdM").textContent = (mins < 10 ? "0" : "") + mins;
      if ($("cdS")) $("cdS").textContent = (secs < 10 ? "0" : "") + secs;
    }
    if (ecForm) {
      ecForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var n = (ecNm.value || "").trim() || "Your Target Exam";
        var dt = ecDt.value;
        if (!dt) return;
        saved = { name: n, date: dt };
        try { localStorage.setItem(EC_KEY, JSON.stringify(saved)); } catch (err) {}
        paintCD();
        showToast("Countdown saved for " + n);
      });
    }
    paintCD();
    setInterval(paintCD, 1000);
  }

  /* 20. Interactive Plan Value & Referral Calculator (#pval on plans.html) */
  var pval = $("pval");
  if (pval) {
    var pHrs = $("pvHrs"), pHrsVal = $("pvHrsVal"), pRef = $("pvRef"), duSel2 = $("du");
    var RATES = { "1": 500, "3": 1350, "6": 2550 };
    function calcVal() {
      var dur = (duSel2 && duSel2.value) || "1";
      var hrs = +(pHrs && pHrs.value) || 8;
      var ref = !!(pRef && pRef.checked);
      if (pHrsVal) pHrsVal.textContent = hrs + " hrs/day";
      var tot = Math.max(0, (RATES[dur] || 500) - (ref ? 100 : 0));
      var days = (+dur) * 30;
      var perDay = tot / days;
      var perHr = perDay / hrs;
      if ($("pvTot")) $("pvTot").textContent = "₹" + tot.toLocaleString("en-IN");
      if ($("pvDay")) $("pvDay").textContent = "₹" + perDay.toFixed(1);
      if ($("pvHr")) $("pvHr").textContent = "₹" + perHr.toFixed(2);
    }
    if (pHrs) pHrs.addEventListener("input", calcVal);
    if (pRef) pRef.addEventListener("change", calcVal);
    if (duSel2) duSel2.addEventListener("change", calcVal);
    d.querySelectorAll(".plan-card[data-dur]").forEach(function (c) { c.addEventListener("click", function () { setTimeout(calcVal, 20); }); });
    calcVal();
  }

  /* 21. Click-to-Copy Direct Section Link on Exam-Tip Article H2 Headings */
  d.querySelectorAll("article .prose h2[id]").forEach(function (h) {
    h.title = "Click to copy link to this section";
    h.addEventListener("click", function () {
      var u = location.origin + location.pathname + "#" + h.id;
      copyText(u, "Section link copied");
    });
  });
})();
