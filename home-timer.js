(function () {
  var $ = function (i) { return document.getElementById(i); };
  var mins = 25, left = 1500, run = null, endAt = 0, T0 = document.title;
  var AC, OUT;
  var box = document.querySelector(".focus"),
    sm = document.querySelector(".focus small"),
    smT = sm ? sm.textContent : "",
    tm = $("tm");

  /* Inject animated SVG progress ring around #tm */
  var R = 88, C = 2 * Math.PI * R, prog = null;
  if (tm && tm.parentNode && !document.querySelector(".ring-wrap")) {
    var wrap = document.createElement("div");
    wrap.className = "ring-wrap";
    wrap.innerHTML =
      '<svg class="ring-svg" viewBox="0 0 196 196" aria-hidden="true">' +
      '<defs><linearGradient id="slGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#F7D782"/><stop offset="100%" stop-color="#C8922E"/>' +
      "</linearGradient></defs>" +
      '<circle class="ring-track" cx="98" cy="98" r="' + R + '"/>' +
      '<circle class="ring-prog" cx="98" cy="98" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="0"/>' +
      "</svg>";
    tm.parentNode.insertBefore(wrap, tm);
    wrap.appendChild(tm);
    prog = wrap.querySelector(".ring-prog");
  }

  function unlock() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.resume) AC.resume();
    } catch (e) {}
  }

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
    try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300, 120, 300]); } catch (e) {}
  }

  function paint() {
    var m = Math.floor(left / 60), s = left % 60;
    var t = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    if (tm) tm.textContent = t;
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
    if (box) box.classList.remove("running");
    if (window.BGT) BGT.disarm();
    $("st").textContent = "Start";
    paint();
  }

  function tick() {
    if (!run) return;
    left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    paint();
    if (left <= 0) {
      beep();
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
    if (box) box.classList.add("running");
    if (window.BGT) BGT.arm(tick);
    else run = setInterval(tick, 500);
    paint();
  };

  $("rs").onclick = function () {
    stop();
    left = mins * 60;
    paint();
  };
})();
