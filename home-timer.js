(function () {
  var $ = function (i) { return document.getElementById(i); };
  var mins = 25, left = 1500, run = null, endAt = 0, T0 = document.title;
  var AC, OUT, ambNode = null, ambGain = null, ambMode = "off";
  var box = document.querySelector(".focus"),
    sm = document.querySelector(".focus small"),
    smT = sm ? sm.textContent : "",
    tm = $("tm"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!box || !tm) return;

  /* 1. Inject Zen Fullscreen button, Equalizer, SVG Swiss Dial, Soundscapes & Session Streak */
  var eb = box.querySelector(".eb");
  var eqEl = null;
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
    zb.title = "Zen full-screen mode";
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

  var R = 90, C = 2 * Math.PI * R, prog = null;
  if (!document.querySelector(".ring-wrap")) {
    var wrap = document.createElement("div");
    wrap.className = "ring-wrap";
    wrap.innerHTML =
      '<svg class="ring-svg" viewBox="0 0 204 204" aria-hidden="true">' +
      '<circle class="ring-ticks" cx="102" cy="102" r="98"/>' +
      '<circle class="ring-track" cx="102" cy="102" r="' + R + '"/>' +
      '<circle class="ring-prog" cx="102" cy="102" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="0"/>' +
      "</svg>";
    tm.parentNode.insertBefore(wrap, tm);
    wrap.appendChild(tm);
    prog = wrap.querySelector(".ring-prog");
  }

  var audioBar = document.createElement("div");
  audioBar.className = "focus-audio";
  audioBar.setAttribute("role", "group");
  audioBar.setAttribute("aria-label", "Ambient focus audio");
  audioBar.innerHTML =
    '<button type="button" data-snd="off" aria-pressed="true">Silent</button>' +
    '<button type="button" data-snd="rain" aria-pressed="false">Rain</button>' +
    '<button type="button" data-snd="brown" aria-pressed="false">Deep Hum</button>' +
    '<button type="button" data-snd="focus" aria-pressed="false">40Hz Focus</button>';
  box.appendChild(audioBar);

  var streakEl = document.createElement("div");
  streakEl.className = "focus-streak";
  streakEl.setAttribute("aria-live", "polite");
  box.appendChild(streakEl);

  function todayKey() {
    var d = new Date();
    return "sl-focus-" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function getSessions() {
    try { return parseInt(localStorage.getItem(todayKey()) || "0", 10) || 0; } catch (e) { return 0; }
  }
  function addSession() {
    var n = getSessions() + 1;
    try { localStorage.setItem(todayKey(), String(n)); } catch (e) {}
    paintStreak();
  }
  function paintStreak() {
    var n = getSessions();
    streakEl.textContent = n > 0 ? "✓ " + n + " focus session" + (n === 1 ? "" : "s") + " completed today" : "";
  }
  paintStreak();

  /* 2. Web Audio API Synthesizer (Chime + Zero-Asset Ambient Focus Soundscapes) */
  function unlock() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended" && AC.resume) AC.resume();
    } catch (e) {}
  }

  function stopAmbient() {
    if (ambGain && AC) {
      try {
        ambGain.gain.cancelScheduledValues(AC.currentTime);
        ambGain.gain.linearRampToValueAtTime(0.0001, AC.currentTime + 0.18);
      } catch (e) {}
    }
    var old = ambNode;
    ambNode = null;
    ambGain = null;
    if (old) {
      setTimeout(function () {
        old.forEach(function (n) { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (e) {} });
      }, 220);
    }
    if (eqEl) eqEl.classList.remove("on");
  }

  function startAmbient(mode) {
    stopAmbient();
    ambMode = mode;
    if (mode === "off") return;
    unlock();
    if (!AC) return;
    try {
      var nodes = [];
      var g = AC.createGain();
      g.gain.setValueAtTime(0.0001, AC.currentTime);
      g.connect(AC.destination);
      nodes.push(g);

      if (mode === "rain" || mode === "brown") {
        var len = AC.sampleRate * 3;
        var buf = AC.createBuffer(1, len, AC.sampleRate);
        var data = buf.getChannelData(0);
        var last = 0;
        for (var i = 0; i < len; i++) {
          var w = Math.random() * 2 - 1;
          last = (last + 0.025 * w) / 1.025;
          data[i] = mode === "brown" ? last * 2.8 : (last * 1.4 + w * 0.18);
        }
        var src = AC.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        var flt = AC.createBiquadFilter();
        flt.type = mode === "rain" ? "bandpass" : "lowpass";
        flt.frequency.value = mode === "rain" ? 950 : 280;
        flt.Q.value = mode === "rain" ? 0.65 : 0.9;

        src.connect(flt);
        flt.connect(g);
        src.start();
        nodes.push(src, flt);
        g.gain.linearRampToValueAtTime(mode === "rain" ? 0.16 : 0.22, AC.currentTime + 0.45);
      } else if (mode === "focus") {
        /* Gentle 200Hz + 240Hz stereo binaural 40Hz focus beat */
        var merger = AC.createChannelMerger(2);
        var oL = AC.createOscillator(), oR = AC.createOscillator();
        oL.type = "sine"; oR.type = "sine";
        oL.frequency.value = 200; oR.frequency.value = 240;
        oL.connect(merger, 0, 0); oR.connect(merger, 0, 1);
        merger.connect(g);
        oL.start(); oR.start();
        nodes.push(oL, oR, merger);
        g.gain.linearRampToValueAtTime(0.045, AC.currentTime + 0.5);
      }
      ambNode = nodes;
      ambGain = g;
      if (eqEl) eqEl.classList.add("on");
    } catch (e) {}
  }

  audioBar.querySelectorAll("button").forEach(function (b) {
    b.onclick = function () {
      var m = b.getAttribute("data-snd");
      audioBar.querySelectorAll("button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      startAmbient(m);
    };
  });

  function chime() {
    unlock();
    var t0 = AC.currentTime + 0.05;
    if (!OUT) {
      var cp = AC.createDynamicsCompressor();
      cp.threshold.value = -8;
      cp.ratio.value = 12;
      var mg = AC.createGain();
      mg.gain.value = 1.1;
      cp.connect(mg);
      mg.connect(AC.destination);
      OUT = cp;
    }
    function bell(t, f, len, v) {
      [[1, 1], [2.01, 0.5], [3.02, 0.28], [4.17, 0.14]].forEach(function (p) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = "sine";
        o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v * p[1], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g);
        g.connect(OUT);
        o.start(t);
        o.stop(t + len + 0.05);
      });
    }
    for (var r = 0; r < 3; r++) {
      var b = t0 + r * 1.35;
      [784, 988, 1175, 1568].forEach(function (f, i) {
        bell(b + i * 0.17, f, i === 3 ? 1.1 : 0.5, 0.55);
      });
    }
  }

  function beep() {
    try { chime(); } catch (e) {}
    try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) {}
  }

  /* 3. Crisp Monochrome Geometric Celebration Burst on Session Completion */
  function celebrate() {
    if (reduce) return;
    var cv = document.createElement("canvas");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200";
    cv.width = innerWidth;
    cv.height = innerHeight;
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    var rect = box.getBoundingClientRect();
    var ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;
    var cols = ["#FFFFFF", "#0A0A0A", "#A1A1AA", "#E6E6E8"];
    var pts = [];
    for (var i = 0; i < 48; i++) {
      var ang = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.35;
      var spd = 3.5 + Math.random() * 6.5;
      pts.push({
        x: ox, y: oy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.5,
        s: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2,
        c: cols[i % cols.length], a: 1
      });
    }
    var frame = 0;
    function step() {
      frame++;
      ctx.clearRect(0, 0, cv.width, cv.height);
      var alive = false;
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.vx *= 0.985; p.r += p.vr; p.a -= 0.014;
        if (p.a > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.a);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.r);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.65);
          ctx.restore();
        }
      });
      if (alive && frame < 110) requestAnimationFrame(step);
      else cv.remove();
    }
    requestAnimationFrame(step);
  }

  /* 4. Core Timer Controls */
  function paint() {
    var m = Math.floor(left / 60), s = left % 60;
    var t = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    tm.textContent = t;
    if (prog) {
      var total = mins * 60;
      var frac = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
      prog.style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    }
    document.title = run ? t + " | Focus - Sarthak Library" : T0;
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
    left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    paint();
    if (left <= 0) {
      stopAmbient();
      audioBar.querySelectorAll("button").forEach(function (x) {
        x.setAttribute("aria-pressed", x.getAttribute("data-snd") === "off" ? "true" : "false");
      });
      beep();
      celebrate();
      addSession();
      if (window.BGT) BGT.notify("Focus session complete", "Nice work. Time for a short break.");
      stop();
      if (sm) sm.textContent = "Session complete. Take a short break.";
    }
  }

  paint();

  document.querySelectorAll(".modes button").forEach(function (b) {
    b.onclick = function () {
      stop();
      mins = +this.dataset.m;
      left = mins * 60;
      paint();
      document.querySelectorAll(".modes button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
    };
  });

  $("st").onclick = function () {
    if (run) { stop(); return; }
    if (left <= 0) left = mins * 60;
    unlock();
    if (sm) sm.textContent = smT;
    endAt = Date.now() + left * 1000;
    this.textContent = "Pause";
    run = true;
    box.classList.add("running");
    if (window.BGT) BGT.arm(tick);
    else run = setInterval(tick, 500);
    paint();
  };

  $("rs").onclick = function () {
    stop();
    left = mins * 60;
    paint();
  };

  /* Allow Exam Kit Finder to launch a specific preset cleanly */
  window.SLFocusLaunch = function (m) {
    var btn = document.querySelector('.modes button[data-m="' + m + '"]');
    if (btn) btn.click();
    box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    setTimeout(function () { if (!run) $("st").click(); }, 450);
  };
})();
