/* Shared Focus Audio & Celebration Engine (window.SLAudio)
   Used across the homepage timer, all 5 standalone timer pages, and all timed student tools.
   100% offline Web Audio API synthesis: zero external files, zero trackers. */
(function () {
  var AC = null, OUT = null, ambNodes = null, ambGain = null, ambMode = "off";
  var ambVol = 0.65, tickOn = true;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var listeners = [];

  try {
    var st = localStorage.getItem("sl-tick-on");
    if (st === "0") tickOn = false;
    var sv = parseFloat(localStorage.getItem("sl-amb-vol"));
    if (isFinite(sv) && sv >= 0.1 && sv <= 1) ambVol = sv;
  } catch (e) {}

  function notify() {
    listeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  function unlock() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended" && AC.resume) AC.resume();
    } catch (e) {}
    return AC;
  }

  /* Subtle mechanical desk-clock escapement tic-toc */
  function playTic(sec) {
    if (!tickOn) return;
    unlock();
    if (!AC || AC.state !== "running") return;
    try {
      var t = AC.currentTime + 0.004;
      var isEven = (Math.floor(sec) % 2 === 0);

      var o = AC.createOscillator(), g = AC.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(isEven ? 1420 : 1120, t);
      o.frequency.exponentialRampToValueAtTime(isEven ? 420 : 340, t + 0.018);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(isEven ? 0.14 : 0.10, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      o.connect(g);
      g.connect(AC.destination);
      o.start(t);
      o.stop(t + 0.026);

      var o2 = AC.createOscillator(), g2 = AC.createGain();
      o2.type = "sine";
      o2.frequency.setValueAtTime(isEven ? 3200 : 2650, t);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.linearRampToValueAtTime(0.045, t + 0.0015);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.01);
      o2.connect(g2);
      g2.connect(AC.destination);
      o2.start(t);
      o2.stop(t + 0.014);
    } catch (e) {}
  }

  function baseGain(mode) {
    return (mode === "rain" ? 0.22 : mode === "brown" ? 0.28 : 0.065) * ambVol;
  }

  function stopAmbient() {
    if (ambGain && AC) {
      try {
        ambGain.gain.cancelScheduledValues(AC.currentTime);
        ambGain.gain.linearRampToValueAtTime(0.0001, AC.currentTime + 0.18);
      } catch (e) {}
    }
    var old = ambNodes;
    ambNodes = null;
    ambGain = null;
    ambMode = "off";
    if (old) {
      setTimeout(function () {
        old.forEach(function (n) { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (e) {} });
      }, 220);
    }
    notify();
  }

  function startAmbient(mode) {
    stopAmbient();
    ambMode = mode || "off";
    if (ambMode === "off") { notify(); return; }
    unlock();
    if (!AC) { notify(); return; }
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
      }

      g.gain.linearRampToValueAtTime(baseGain(mode), AC.currentTime + 0.45);
      ambNodes = nodes;
      ambGain = g;
    } catch (e) {}
    notify();
  }

  function setVolume(v) {
    ambVol = Math.max(0.1, Math.min(1, Number(v) || 0.65));
    try { localStorage.setItem("sl-amb-vol", String(ambVol)); } catch (e) {}
    if (ambGain && AC && ambMode !== "off") {
      try { ambGain.gain.setTargetAtTime(baseGain(ambMode), AC.currentTime, 0.05); } catch (e) {}
    }
    notify();
  }

  function toggleTick() {
    tickOn = !tickOn;
    try { localStorage.setItem("sl-tick-on", tickOn ? "1" : "0"); } catch (e) {}
    if (tickOn) { unlock(); playTic(2); }
    notify();
    return tickOn;
  }

  /* Harmonic 3-bell alarm with compressor limiter */
  function chime() {
    try {
      unlock();
      if (!AC) return;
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
    } catch (e) {}
    try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) {}
  }

  /* Royal Navy & Champagne Gold celebration confetti burst */
  function celebrate(anchorEl) {
    if (reduce) return;
    var cv = document.createElement("canvas");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200";
    cv.width = innerWidth;
    cv.height = innerHeight;
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    var rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
    var ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;
    var cols = ["#E8BA54", "#F7D782", "#FAF8F2", "#B6832A", "#1C3B66"];
    var pts = [];
    for (var i = 0; i < 56; i++) {
      var ang = (Math.PI * 2 * i) / 56 + (Math.random() - 0.5) * 0.35;
      var spd = 3.5 + Math.random() * 6.8;
      pts.push({
        x: ox, y: oy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2.6,
        s: 4 + Math.random() * 5.5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.22,
        c: cols[i % cols.length], a: 1
      });
    }
    var frame = 0;
    function step() {
      frame++;
      ctx.clearRect(0, 0, cv.width, cv.height);
      var alive = false;
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.vx *= 0.985; p.r += p.vr; p.a -= 0.013;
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
      if (alive && frame < 115) requestAnimationFrame(step);
      else cv.remove();
    }
    requestAnimationFrame(step);
  }

  /* Mount unified sound bar (variant: "focus" for obsidian dial cards, "tool" for light/dark tool cards) */
  function mountBar(container, opts) {
    opts = opts || {};
    var isTool = opts.variant === "tool";
    var wrap = document.createElement("div");
    wrap.className = isTool ? "sl-snd-studio" : "focus-audio-wrap";
    wrap.innerHTML =
      (isTool
        ? '<div class="sl-snd-head"><span>Focus audio &amp; clock tick</span><span class="sl-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>'
        : '') +
      '<div class="' + (isTool ? 'sl-snd-btns' : 'focus-audio') + '" role="group" aria-label="Focus clock tick and ambient audio">' +
      '<button type="button" data-act="tick" aria-pressed="' + (tickOn ? "true" : "false") + '" title="Toggle mechanical tic-tic sound (T)">' + (tickOn ? "Tick: On" : "Tick: Off") + '</button>' +
      '<button type="button" data-snd="off" aria-pressed="' + (ambMode === "off" ? "true" : "false") + '">Silent</button>' +
      '<button type="button" data-snd="rain" aria-pressed="' + (ambMode === "rain" ? "true" : "false") + '">Rain</button>' +
      '<button type="button" data-snd="brown" aria-pressed="' + (ambMode === "brown" ? "true" : "false") + '">Deep Hum</button>' +
      '<button type="button" data-snd="focus" aria-pressed="' + (ambMode === "focus" ? "true" : "false") + '">40Hz</button>' +
      '</div>' +
      '<div class="focus-vol' + (ambMode !== "off" ? " on" : "") + '">' +
      '<span>Volume</span><input type="range" min="10" max="100" value="' + Math.round(ambVol * 100) + '" aria-label="Ambient audio volume">' +
      '</div>';

    if (opts.prepend && container.firstChild) container.insertBefore(wrap, container.firstChild);
    else container.appendChild(wrap);

    var tickB = wrap.querySelector('[data-act="tick"]');
    var sndBs = wrap.querySelectorAll('[data-snd]');
    var volEl = wrap.querySelector('.focus-vol');
    var volIn = wrap.querySelector('input[type="range"]');
    var eq = opts.eqEl || wrap.querySelector('.sl-eq');

    function sync() {
      tickB.setAttribute("aria-pressed", tickOn ? "true" : "false");
      tickB.textContent = tickOn ? "Tick: On" : "Tick: Off";
      sndBs.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-snd") === ambMode ? "true" : "false");
      });
      volEl.classList.toggle("on", ambMode !== "off");
      volIn.value = String(Math.round(ambVol * 100));
      if (eq) {
        var active = ambMode !== "off" || (opts.isRunning && opts.isRunning() && tickOn);
        eq.classList.toggle("on", !!active);
      }
    }

    tickB.onclick = function () { toggleTick(); };
    sndBs.forEach(function (b) {
      b.onclick = function () { startAmbient(b.getAttribute("data-snd")); };
    });
    volIn.addEventListener("input", function () { setVolume((+this.value || 65) / 100); });
    listeners.push(sync);
    sync();
    return { el: wrap, sync: sync };
  }

  /* Daily focus session streak helpers shared between homepage & all 5 timer pages */
  function todayKey(suffix) {
    var d = new Date();
    return "sl-focus-" + suffix + "-" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function getSessions() {
    try {
      return {
        cnt: parseInt(localStorage.getItem(todayKey("cnt")) || "0", 10) || 0,
        min: parseInt(localStorage.getItem(todayKey("min")) || "0", 10) || 0
      };
    } catch (e) { return { cnt: 0, min: 0 }; }
  }
  function addSession(m) {
    var s = getSessions();
    s.cnt += 1;
    s.min += Math.max(1, Math.round(m || 0));
    try {
      localStorage.setItem(todayKey("cnt"), String(s.cnt));
      localStorage.setItem(todayKey("min"), String(s.min));
    } catch (e) {}
    return s;
  }

  window.SLAudio = {
    unlock: unlock,
    playTic: playTic,
    startAmbient: startAmbient,
    stopAmbient: stopAmbient,
    setVolume: setVolume,
    toggleTick: toggleTick,
    isTickOn: function () { return tickOn; },
    getAmbient: function () { return ambMode; },
    chime: chime,
    celebrate: celebrate,
    mountBar: mountBar,
    getSessions: getSessions,
    addSession: addSession
  };
  window.SLToggleTick = toggleTick;
})();
