(function () {
  var d = document, btns = d.querySelectorAll("[data-tier-f]"), cards = d.querySelectorAll(".note-card[data-tier]");
  if (!btns.length || !cards.length) return;
  btns.forEach(function (b) {
    b.onclick = function () {
      var t = b.getAttribute("data-tier-f");
      btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      cards.forEach(function (c) {
        c.hidden = !(t === "all" || c.getAttribute("data-tier") === t);
      });
    };
  });
})();
