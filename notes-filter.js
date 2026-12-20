(function () {
  var d = document;

  /* 1. Hub Tier Filter on /exam-notes.html */
  var btns = d.querySelectorAll("[data-tier-f]");
  var cards = d.querySelectorAll(".note-card[data-tiers], .note-card[data-tier]");
  var cntEl = d.getElementById("tierCount");

  if (btns.length && cards.length) {
    function applyTier(t) {
      btns.forEach(function (x) {
        x.setAttribute("aria-pressed", x.getAttribute("data-tier-f") === t ? "true" : "false");
      });
      var sVis = 0, eVis = 0;
      cards.forEach(function (c) {
        var list = (c.getAttribute("data-tiers") || c.getAttribute("data-tier") || "").split(",");
        var show = (t === "all" || list.indexOf(t) > -1);
        c.hidden = !show;
        c.style.display = show ? "" : "none";
        if (show) {
          if (c.classList.contains("subj-card")) sVis++;
          else eVis++;
        }
      });
      if (cntEl) {
        var lbl = t === "all" ? "all tiers" : (t === "1" ? "Tier I · High-Grade" : t === "2" ? "Tier II · Medium Speed" : "Tier III · State & Foundation");
        cntEl.textContent = "Showing " + sVis + " complete subject book" + (sVis === 1 ? "" : "s") + " and " + eVis + " exam blueprint" + (eVis === 1 ? "" : "s") + " for " + lbl + ".";
      }
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { applyTier(b.getAttribute("data-tier-f")); });
    });
  }

  /* 2. Chapter Depth Switcher on /subject-*.html */
  var dBtns = d.querySelectorAll("[data-depth-f]");
  var dBoxes = d.querySelectorAll(".tier-box[data-depth]");
  if (dBtns.length && dBoxes.length) {
    dBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-depth-f");
        dBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        dBoxes.forEach(function (box) {
          var show = (v === "all" || box.getAttribute("data-depth") === v);
          box.hidden = !show;
          box.style.display = show ? "" : "none";
        });
      });
    });
  }
})();
