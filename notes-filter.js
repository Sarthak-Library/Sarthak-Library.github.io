(function () {
  var d = document;
  var btns = d.querySelectorAll("[data-tier-f]");
  var cards = d.querySelectorAll(".note-card[data-tiers], .note-card[data-tier]");
  var rows = d.querySelectorAll(".tier-dl-row[data-row-tier]");
  var cntEl = d.getElementById("tierCount");

  if (!btns.length) return;

  function applyTier(t) {
    btns.forEach(function (x) {
      x.setAttribute("aria-pressed", x.getAttribute("data-tier-f") === t ? "true" : "false");
    });
    var fVis = 0, sVis = 0, eVis = 0;
    rows.forEach(function (r) {
      var show = (t === "all" || r.getAttribute("data-row-tier") === t);
      r.hidden = !show;
      r.style.display = show ? "" : "none";
      if (show) fVis++;
    });
    cards.forEach(function (c) {
      var list = (c.getAttribute("data-tiers") || c.getAttribute("data-tier") || "").split(",");
      var show = (t === "all" || list.indexOf(t) > -1);
      c.hidden = !show;
      c.style.display = show ? "" : "none";
      if (show) {
        if (c.classList.contains("subj-card")) sVis++;
        else if (c.classList.contains("exam-card")) eVis++;
      }
    });
    if (cntEl) {
      var lbl = t === "all" ? "all tiers" : (t === "1" ? "Tier I · High-Grade" : t === "2" ? "Tier II · Medium Speed" : "Tier III · State & Foundation");
      cntEl.textContent = "Showing " + fVis + " standalone textbook PDF" + (fVis === 1 ? "" : "s") + ", " + sVis + " subject PDF" + (sVis === 1 ? "" : "s") + " & " + eVis + " exam strategy PDF" + (eVis === 1 ? "" : "s") + " for " + lbl + ".";
    }
  }

  btns.forEach(function (b) {
    b.addEventListener("click", function () { applyTier(b.getAttribute("data-tier-f")); });
  });
})();
