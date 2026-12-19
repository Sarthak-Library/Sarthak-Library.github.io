(function () {
  var d = document, $ = function (i) { return d.getElementById(i); }, box = $("timer");
  if (!box) return;

  var pom = box.dataset.mode === "pomodoro",
    mins = +box.dataset.def || 25,
    phase = "focus",
    cycle = 0,
    left = mins * 60,
    run = null,
    endAt = 0,
    autoT = 0,
    T0 = d.title,
    A = window.SLAudio,
    tm = $("tm"),
    ph = $("ph"),
    sm = box.querySelector("small"),
    smT = sm ? sm.textContent : "";

  var P = { focus: 25, short: 5, long: 15 };
  if (pom) { mins = P.focus; left = P.focus * 60; }

  /* 1. Header Equalizer + Zen Fullscreen Button */
  var eqEl = null;
  if (ph && !box.querySelector(".focus-head-row")) {
    var hr = d.createElement("div");
    hr.className = "focus-head-row";
    ph.parentNode.insertBefore(hr, ph);
    hr.appendChild(ph);
    eqEl = d.createElement("span");
    eqEl.className = "sl-eq";
    eqEl.setAttribute("aria-hidden", "true");
    eqEl.innerHTML = "<i></i><i></i><i></i><i></i>";
    hr.appendChild(eqEl);
  }

  if (!box.querySelector(".focus-zen-btn")) {
    var zb = d.createElement("button");
    zb.type = "button";
    zb.className = "focus-zen-btn";
    zb.setAttribute("aria-label", "Toggle Zen full-screen timer");
    zb.title = "Zen full-screen mode (F)";
    zb.textContent = "⤢";
    zb.onclick = function () {
      if (d.fullscreenElement) d.exitFullscreen && d.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen().catch(function () {});
    };
    d.addEventListener("fullscreenchange", function () {
      var fs = d.fullscreenElement === box;
      zb.textContent = fs ? "✕" : "⤢";
      zb.setAttribute("aria-label", fs ? "Exit Zen full-screen timer" : "Toggle Zen full-screen timer");
    });
    box.appendChild(zb);
  }

  /* 2. Study Goal Input */
  var goalWrap = d.createElement("div");
  goalWrap.className = "focus-goal";
  goalWrap.innerHTML = '<input id="slGoal" type="text" maxlength="48" placeholder="Target topic (e.g. Mock Paper 3)…" aria-label="Current study goal">';
  tm.parentNode.insertBefore(goalWrap, tm);
  var goalIn = $("slGoal");
  try { var sg = localStorage.getItem("sl-focus-goal"); if (sg) goalIn.value = sg; } catch (e) {}
  goalIn.addEventListener("input", function () { try { localStorage.setItem("sl-focus-goal", goalIn.value); } catch (e) {} });

  /* 3. Gold Swiss-Watch SVG Circular Progress Dial */
  var R = 90, C = 2 * Math.PI * R, prog = null;
  if (!box.querySelector(".ring-wrap")) {
    var wrap = d.createElement("div");
    wrap.className = "ring-wrap";
    wrap.innerHTML =
      '<svg class="ring-svg" viewBox="0 0 204 204" aria-hidden="true">' +
      '<defs><linearGradient id="slGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#F7D782"/><stop offset="100%" stop-color="#C8922E"/>' +
      "</linearGradient></defs>" +
      '<circle class="ring-ticks" cx="102" cy="102" r="98"/>' +
      '<circle class="ring-track" cx="102" cy="102" r="' + R + '"/>' +
      '<circle class="ring-prog" cx="102" cy="102" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="0"/>' +
      "</svg>";
    tm.parentNode.insertBefore(wrap, tm);
    wrap.appendChild(tm);
    prog = wrap.querySelector(".ring-prog");
  }

  /* 4. Custom Minutes Toggle (for non-pomodoro timers) */
  var modesEl = box.querySelector(".modes");
  var cusWrap = $("cu");
  if (!pom && modesEl && cusWrap) {
    var cb = d.createElement("button");
    cb.type = "button";
    cb.textContent = "Custom";
    cb.setAttribute("aria-pressed", "false");
    cb.onclick = function () {
      cusWrap.classList.toggle("open");
      if (cusWrap.classList.contains("open") && $("cm")) { $("cm").focus(); $("cm").select(); }
    };
    modesEl.appendChild(cb);
    cusWrap.onsubmit = function (e) {
      e.preventDefault();
      var v = Math.round(+$("cm").value || 0);
      if (v >= 1 && v <= 600) {
        setMins(v);
        modesEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === cb ? "true" : "false"); });
        cb.textContent = v + " min";
        cusWrap.classList.remove("open");
      }
    };
  } else if (pom && modesEl) {
    /* Pomodoro mode quick phase selector pills */
    modesEl.innerHTML =
      '<button type="button" data-phase="focus" aria-pressed="true">Focus 25m</button>' +
      '<button type="button" data-phase="short" aria-pressed="false">Short 5m</button>' +
      '<button type="button" data-phase="long" aria-pressed="false">Long 15m</button>';
    modesEl.querySelectorAll("button[data-phase]").forEach(function (b) {
      b.onclick = function () {
        stop();
        phase = b.getAttribute("data-phase");
        mins = P[phase];
        left = mins * 60;
        syncPhaseBtns();
        paint();
      };
    });
  }

  function syncPhaseBtns() {
    if (!pom || !modesEl) return;
    modesEl.querySelectorAll("button[data-phase]").forEach(function (x) {
      x.setAttribute("aria-pressed", x.getAttribute("data-phase") === phase ? "true" : "false");
    });
  }

  /* 5. Unified Focus Audio Studio Bar + Box Breathing + Session Streak */
  var barRef = A ? A.mountBar(box, { variant: "focus", eqEl: eqEl, isRunning: function () { return !!run; } }) : null;

  var brBtn = d.createElement("button");
  brBtn.type = "button";
  brBtn.className = "focus-breathe-btn";
  brBtn.textContent = "1-Min Box Breathing Reset";
  brBtn.onclick = function () { if (window.SLOpenBreathing) window.SLOpenBreathing(); };
  box.appendChild(brBtn);

  var streakEl = d.createElement("div");
  streakEl.className = "focus-streak";
  streakEl.setAttribute("aria-live", "polite");
  box.appendChild(streakEl);

  function paintStreak() {
    var s = A ? A.getSessions() : { cnt: 0, min: 0 };
    streakEl.textContent = s.cnt > 0
      ? ("✓ " + s.cnt + " session" + (s.cnt === 1 ? "" : "s") + " · " + s.min + " min focused today")
      : "Shortcut: Space to start · T for tick · F for Zen";
  }
  paintStreak();

  function fmt(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ":" : "") + (h && m < 10 ? "0" : "") + (m < 10 && !h ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x;
  }

  function phaseLabel() {
    if (pom) {
      return phase === "focus"
        ? "Focus · Session " + ((cycle % 4) + 1) + " of 4"
        : phase === "short" ? "Short Break" : "Long Break";
    }
    return box.dataset.label || "Focus session";
  }

  function paint() {
    var t = fmt(left);
    tm.textContent = t;
    tm.classList.toggle("long", t.length > 5);
    if (ph) ph.textContent = phaseLabel();
    if (prog) {
      var total = (pom ? P[phase] : mins) * 60;
      var frac = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
      prog.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    }
    var gtxt = goalIn && goalIn.value.trim() ? " · " + goalIn.value.trim() : "";
    d.title = run ? t + gtxt + " | " + T0 : T0;
    if (barRef) barRef.sync();
  }

  function stop() {
    clearTimeout(autoT);
    autoT = 0;
    if (typeof run === "number") clearInterval(run);
    run = false;
    box.classList.remove("running");
    if (window.BGT) BGT.disarm();
    $("go").textContent = "Start";
    paint();
  }

  function setMins(m) {
    stop();
    mins = m;
    left = m * 60;
    paint();
    if (modesEl) {
      modesEl.querySelectorAll("button[data-m]").forEach(function (b) {
        b.setAttribute("aria-pressed", +b.dataset.m === m ? "true" : "false");
      });
    }
  }

  function start() {
    clearTimeout(autoT);
    if (A) A.unlock();
    if (left <= 0) left = (pom ? P[phase] : mins) * 60;
    if (sm) sm.textContent = smT;
    endAt = Date.now() + left * 1000;
    $("go").textContent = "Pause";
    run = true;
    box.classList.add("running");
    if (A) A.playTic(left);
    if (window.BGT) BGT.arm(tick);
    else run = setInterval(tick, 250);
    paint();
  }

  function tick() {
    if (!run) return;
    var nextLeft = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    if (nextLeft !== left) {
      left = nextLeft;
      if (left > 0 && A) A.playTic(left);
      paint();
    }
    if (left > 0) return;

    if (A) {
      A.chime();
      A.celebrate(box);
      if (!pom || phase === "focus") A.addSession(pom ? P.focus : mins);
    }
    paintStreak();
    if (window.BGT) BGT.notify(phaseLabel() + " complete", "Open Sarthak Library to continue.");
    stop();

    if (pom) {
      if (phase === "focus") {
        cycle++;
        phase = cycle % 4 === 0 ? "long" : "short";
        left = P[phase] * 60;
      } else {
        phase = "focus";
        left = P.focus * 60;
      }
      syncPhaseBtns();
      paint();
      autoT = setTimeout(start, 1400);
    } else {
      if (A) A.stopAmbient();
      if (sm) sm.textContent = "Time is up! Great work.";
    }
  }

  $("go").onclick = function () { run ? stop() : start(); };
  $("rs").onclick = function () {
    stop();
    if (pom) { phase = "focus"; cycle = 0; left = P.focus * 60; syncPhaseBtns(); }
    else left = mins * 60;
    if (sm) sm.textContent = smT;
    paint();
  };

  box.querySelectorAll(".modes button[data-m]").forEach(function (b) {
    b.onclick = function () {
      if (cusWrap) cusWrap.classList.remove("open");
      setMins(+this.dataset.m);
    };
  });

  d.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (d.body.classList.contains("lock")) return;
    if (e.code === "Space") { e.preventDefault(); $("go").click(); }
    else if (e.key.toLowerCase() === "t") { if (A) A.toggleTick(); }
    else if (e.key.toLowerCase() === "r" && d.fullscreenElement === box) { $("rs").click(); }
    else if (e.key.toLowerCase() === "f") { var z = box.querySelector(".focus-zen-btn"); if (z) z.click(); }
  });

  paint();
})();
