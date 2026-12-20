(function () {
  var d = document, $ = function (i) { return d.getElementById(i); };
  var root = $("caRoot");
  if (!root) return;

  var DATA = null, curExam = "All", curCat = "All", quizAnswered = {}, quizScore = 0;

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

  function render() {
    if (!DATA) return;
    var today = istToday();
    var isToday = DATA.date === today.iso;

    if ($("caDateBadge")) {
      $("caDateBadge").innerHTML = "<i></i><span>" + (isToday ? "Live Today · " + esc(DATA.date_display) : "Latest Briefing · " + esc(DATA.date_display) + " (Today IST: " + esc(today.disp) + ")") + "</span>";
    }
    if ($("caWindow")) $("caWindow").textContent = DATA.window || "";
    if ($("caNotice")) $("caNotice").textContent = DATA.ephemeral_notice || "";

    /* 1. Today's Scheduled Events / Important Observances */
    var evWrap = $("caTodayEvents");
    var evs = (DATA.today_events || []).filter(function (it) {
      var okE = curExam === "All" || (it.exams || []).indexOf(curExam) > -1;
      var okC = curCat === "All" || it.category === curCat;
      return okE && okC;
    });
    if (evWrap) {
      if (evs.length) {
        evWrap.hidden = false;
        evWrap.innerHTML =
          '<div class="ca-sec-hd"><p class="eb">Happening Today &amp; Scheduled</p><h2>Today’s Exam-Important Observances &amp; Milestones</h2></div>' +
          '<div class="ca-ev-grid">' +
          evs.map(function (it) {
            return '<article class="ca-card ca-card-today">' +
              '<div class="ca-tags"><span class="ca-pill gold">' + esc(it.tag || "Today") + '</span><span class="ca-pill">' + esc(it.category) + '</span></div>' +
              '<h3>' + esc(it.title) + '</h3>' +
              '<p>' + esc(it.summary) + '</p>' +
              '<div class="ca-pt"><b>Exam Takeaway:</b> ' + esc(it.exam_point) + '</div>' +
              '<div class="ca-exams">' + (it.exams || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join("") + '</div>' +
              '</article>';
          }).join("") + '</div>';
      } else {
        evWrap.hidden = true;
      }
    }

    /* 2. Yesterday & Today's Top Current Affairs List */
    var listEl = $("caList");
    var items = (DATA.items || []).filter(function (it) {
      var okE = curExam === "All" || (it.exams || []).indexOf(curExam) > -1;
      var okC = curCat === "All" || it.category === curCat;
      return okE && okC;
    });
    if ($("caCount")) $("caCount").textContent = items.length + " exam-filtered update" + (items.length === 1 ? "" : "s") + " shown for " + DATA.date_display;

    if (!items.length) {
      listEl.innerHTML = '<div class="ca-empty"><b>No updates match this filter combination.</b><p>Tap “All” above to view today’s full briefing.</p></div>';
    } else {
      listEl.innerHTML = items.map(function (it, idx) {
        return '<article class="ca-card">' +
          '<div class="ca-tags"><span class="ca-num">#' + (idx + 1) + '</span><span class="ca-pill">' + esc(it.category) + '</span><span class="ca-meta">' + esc(it.date_ref || DATA.date) + (it.source ? " · " + esc(it.source) : "") + '</span></div>' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p>' + esc(it.summary) + '</p>' +
          '<div class="ca-pt"><b>Exam Point:</b> ' + esc(it.exam_point) + '</div>' +
          '<div class="ca-exams">' + (it.exams || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join("") + '</div>' +
          '</article>';
      }).join("");
    }

    /* 3. Daily 5-Question Recall Quiz */
    renderQuiz();
  }

  function renderQuiz() {
    var qWrap = $("caQuiz");
    if (!qWrap || !DATA || !DATA.quiz || !DATA.quiz.length) return;
    qWrap.innerHTML = DATA.quiz.map(function (q, qi) {
      var picked = quizAnswered[qi];
      var done = picked !== undefined;
      return '<div class="ca-q">' +
        '<p class="ca-qt"><b>Q' + (qi + 1) + '.</b> ' + esc(q.q) + '</p>' +
        '<div class="ca-qopts">' +
        q.opts.map(function (op, oi) {
          var cls = "";
          if (done) {
            if (oi === q.ans) cls = " ok";
            else if (oi === picked) cls = " bad";
          }
          return '<button type="button" class="ca-qopt' + cls + '" data-qi="' + qi + '" data-oi="' + oi + '"' + (done ? " disabled" : "") + '>' + esc(op) + '</button>';
        }).join("") +
        '</div>' +
        (done ? '<p class="ca-qexp">' + (picked === q.ans ? "✓ Correct — " : "✕ Incorrect — ") + esc(q.exp) + '</p>' : "") +
        '</div>';
    }).join("");

    var totalDone = Object.keys(quizAnswered).length;
    if ($("caQuizScore")) {
      $("caQuizScore").textContent = totalDone ? ("Score: " + quizScore + " / " + DATA.quiz.length + (totalDone === DATA.quiz.length ? " · Daily recall complete!" : "")) : "Tap an option to test today’s recall";
    }

    qWrap.querySelectorAll(".ca-qopt").forEach(function (btn) {
      btn.onclick = function () {
        var qi = +btn.getAttribute("data-qi"), oi = +btn.getAttribute("data-oi");
        if (quizAnswered[qi] !== undefined) return;
        quizAnswered[qi] = oi;
        if (oi === DATA.quiz[qi].ans) quizScore++;
        renderQuiz();
      };
    });
  }

  /* Filter Wiring */
  d.querySelectorAll("[data-ca-exam]").forEach(function (b) {
    b.onclick = function () {
      curExam = b.getAttribute("data-ca-exam");
      d.querySelectorAll("[data-ca-exam]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      render();
    };
  });
  d.querySelectorAll("[data-ca-cat]").forEach(function (b) {
    b.onclick = function () {
      curCat = b.getAttribute("data-ca-cat");
      d.querySelectorAll("[data-ca-cat]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      render();
    };
  });
  var prBtn = $("caPrint");
  if (prBtn) prBtn.onclick = function () { window.print(); };

  /* Always fetch fresh with cache-busting date parameter (never store archives) */
  var bust = istToday().iso + "-" + Math.floor(Date.now() / 300000);
  fetch("/data/current-affairs.json?v=" + encodeURIComponent(bust), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw Error("HTTP " + r.status); return r.json(); })
    .then(function (j) { DATA = j; render(); })
    .catch(function () {
      if ($("caList")) $("caList").innerHTML = '<div class="ca-empty"><b>Could not load today’s briefing.</b><p>Please check your connection and refresh the page.</p></div>';
    });
})();
