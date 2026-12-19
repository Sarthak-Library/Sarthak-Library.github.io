(function () {
  var $ = function (i) { return document.getElementById(i); };
  var box = document.querySelector(".focus"), tm = $("tm");
  if (!box || !tm) return;

  var mins = 25, left = 1500, run = null, endAt = 0, T0 = document.title;
  var sm = box.querySelector("small"), smT = sm ? sm.textContent : "";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var A = window.SLAudio;

  /* 1. Header Equalizer + Zen Fullscreen */
  var eb = box.querySelector(".eb"), eqEl = null;
  if (eb && !box.querySelector(".focus-head-row")) {
    var hr = document.createElement("div");
    hr.className = "focus-head-row";
    eb.parentNode.insertBefore(hr, eb);
    hr.appendChild(eb);
    eqEl = document.createElement("span");
    eqEl.className = "sl-eq";
    eqEl.setAttribute("aria-hidden", "true");
    eqEl.innerHTML = "<i></i><i></i><i></i><i></i>";
    hr.appendChild(eqEl);
  }

  if (!box.querySelector(".focus-zen-btn")) {
    var zb = document.createElement("button");
    zb.type = "button";
    zb.className = "focus-zen-btn";
    zb.setAttribute("aria-label", "Toggle Zen full-screen timer");
    zb.title = "Zen full-screen mode (F)";
    zb.textContent = "⤢";
    zb.onclick = function () {
      if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen().catch(function () {});
    };
    document.addEventListener("fullscreenchange", function () {
      var fs = document.fullscreenElement === box;
      zb.textContent = fs ? "✕" : "⤢";
      zb.setAttribute("aria-label", fs ? "Exit Zen full-screen timer" : "Toggle Zen full-screen timer");
    });
    box.appendChild(zb);
  }

  /* 2. Study Goal Input */
  var goalWrap = document.createElement("div");
  goalWrap.className = "focus-goal";
  goalWrap.innerHTML = '<input id="slGoal" type="text" maxlength="48" placeholder="Target topic (e.g. Polity Ch. 4)…" aria-label="Current study goal">';
  tm.parentNode.insertBefore(goalWrap, tm);
  var goalIn = $("slGoal");
  try { var sg = localStorage.getItem("sl-focus-goal"); if (sg) goalIn.value = sg; } catch (e) {}
  goalIn.addEventListener("input", function () { try { localStorage.setItem("sl-focus-goal", goalIn.value); } catch (e) {} });

  /* 3. Gold Swiss-Watch SVG Circular Progress Dial */
  var R = 90, C = 2 * Math.PI * R, prog = null;
  if (!box.querySelector(".ring-wrap")) {
    var wrap = document.createElement("div");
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

  /* 4. Custom Minutes Button inside .modes */
  var modesEl = box.querySelector(".modes");
  var cusWrap = document.createElement("div");
  cusWrap.className = "focus-custom";
  cusWrap.innerHTML = '<input id="slCusMin" type="number" min="1" max="180" value="35" aria-label="Custom minutes"><button type="button" id="slCusSet">Set min</button>';
  if (modesEl) {
    var cb = document.createElement("button");
    cb.type = "button";
    cb.textContent = "Custom";
    cb.setAttribute("aria-pressed", "false");
    cb.onclick = function () {
      cusWrap.classList.toggle("open");
      if (cusWrap.classList.contains("open")) { $("slCusMin").focus(); $("slCusMin").select(); }
    };
    modesEl.appendChild(cb);
    modesEl.parentNode.insertBefore(cusWrap, modesEl.nextSibling);
    $("slCusSet").onclick = function () {
      var v = Math.max(1, Math.min(180, Math.round(+$("slCusMin").value || 25)));
      stop();
      mins = v; left = v * 60; paint();
      modesEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === cb ? "true" : "false"); });
      cb.textContent = v + " min";
      cusWrap.classList.remove("open");
    };
    $("slCusMin").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("slCusSet").click(); } });
  }

  /* 5. Unified Focus Audio Studio Bar (Tick + Silent + Rain + Deep Hum + 40Hz + Volume) */
  var barRef = A ? A.mountBar(box, { variant: "focus", eqEl: eqEl, isRunning: function () { return !!run; } }) : null;

  var brBtn = document.createElement("button");
  brBtn.type = "button";
  brBtn.className = "focus-breathe-btn";
  brBtn.textContent = "1-Min Box Breathing Reset";
  brBtn.onclick = function () { if (window.SLOpenBreathing) window.SLOpenBreathing(); };
  box.appendChild(brBtn);

  var streakEl = document.createElement("div");
  streakEl.className = "focus-streak";
  streakEl.setAttribute("aria-live", "polite");
  box.appendChild(streakEl);

  function paintStreak() {
    var s = A ? A.getSessions() : { cnt: 0, min: 0 };
    streakEl.textContent = s.cnt > 0
      ? ("✓ " + s.cnt + " session" + (s.cnt === 1 ? "" : "s") + " · " + s.min + " min focused today")
      : "Shortcut: Space to start · T for tick";
  }
  paintStreak();

  function fmt(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ":" : "") + (h && m < 10 ? "0" : "") + (m < 10 && !h ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x;
  }

  function paint() {
    var t = fmt(left);
    tm.textContent = t;
    tm.classList.toggle("long", t.length > 5);
    if (prog) {
      var total = mins * 60;
      var frac = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
      prog.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    }
    var gtxt = goalIn && goalIn.value.trim() ? " · " + goalIn.value.trim() : "";
    document.title = run ? t + gtxt + " | Sarthak Library" : T0;
    if (barRef) barRef.sync();
  }

  function stop() {
    if (typeof run === "number") clearInterval(run);
    run = false;
    box.classList.remove("running");
    if (window.BGT) BGT.disarm();
    $("st").textContent = "Start";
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
    if (left <= 0) {
      if (A) { A.stopAmbient(); A.chime(); A.celebrate(box); A.addSession(mins); }
      paintStreak();
      if (window.BGT) BGT.notify("Focus session complete", "Nice work. Time for a short break.");
      stop();
      if (sm) sm.textContent = "Session complete. Take a short break.";
    }
  }

  paint();

  box.querySelectorAll(".modes button[data-m]").forEach(function (b) {
    b.onclick = function () {
      stop();
      mins = +this.dataset.m;
      left = mins * 60;
      paint();
      cusWrap.classList.remove("open");
      box.querySelectorAll(".modes button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
    };
  });

  $("st").onclick = function () {
    if (run) { stop(); return; }
    if (left <= 0) left = mins * 60;
    if (A) A.unlock();
    if (sm) sm.textContent = smT;
    endAt = Date.now() + left * 1000;
    this.textContent = "Pause";
    run = true;
    box.classList.add("running");
    if (A) A.playTic(left);
    if (window.BGT) BGT.arm(tick);
    else run = setInterval(tick, 250);
    paint();
  };

  $("rs").onclick = function () {
    stop();
    left = mins * 60;
    paint();
  };

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.body.classList.contains("lock")) return;
    if (e.code === "Space" && (document.fullscreenElement === box || window.scrollY < 420)) {
      e.preventDefault(); $("st").click();
    } else if (e.key.toLowerCase() === "t" && (document.fullscreenElement === box || window.scrollY < 420)) {
      if (A) A.toggleTick();
    } else if (e.key.toLowerCase() === "r" && document.fullscreenElement === box) {
      $("rs").click();
    } else if (e.key.toLowerCase() === "f" && window.scrollY < 420) {
      var z = box.querySelector(".focus-zen-btn");
      if (z) z.click();
    }
  });

  window.SLFocusLaunch = function (m) {
    var btn = box.querySelector('.modes button[data-m="' + m + '"]');
    if (btn) btn.click();
    box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    setTimeout(function () { if (!run) $("st").click(); }, 450);
  };
})();
