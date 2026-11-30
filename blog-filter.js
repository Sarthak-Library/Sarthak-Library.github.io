/* Exam-tips blog index: filter the cards by exam, without a page reload. */
(function () {
  var chips = document.querySelectorAll(".tips-filter button");
  var cards = document.querySelectorAll(".post-card[data-cat]");
  var empty = document.querySelector(".tips-empty");
  if (!chips.length || !cards.length) return;

  function apply(cat) {
    var shown = 0;
    cards.forEach(function (c) {
      var on = cat === "All" || c.getAttribute("data-cat") === cat;
      c.hidden = !on;
      if (on) shown++;
      // only the first card spans both columns when it is the only wide one
      c.classList.toggle("wide", on && shown === 1 && cat === "All");
    });
    if (empty) empty.hidden = shown > 0;
  }

  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      apply(b.getAttribute("data-f"));
    });
  });
})();
