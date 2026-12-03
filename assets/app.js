// 推し日記 — ページめくり（縦＝1ページずつ／横・PC＝見開き）
(function () {
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var total = pages.length;
  var cur = 0;
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var tocBtn = document.getElementById("tocBtn");
  var dotsBox = document.getElementById("dots");

  function spreadMode() {
    return window.matchMedia("(orientation: landscape) and (min-width: 680px)").matches;
  }
  function base(i) { return i - (i % 2); }

  function buildDots() {
    dotsBox.innerHTML = "";
    var n = spreadMode() ? Math.ceil(total / 2) : total;
    for (var i = 0; i < n; i++) dotsBox.appendChild(document.createElement("i"));
  }

  function render(dir, openAnim) {
    var spread = spreadMode();
    pages.forEach(function (p) { p.classList.remove("active", "spread-on", "flip-next", "flip-prev", "open-anim"); });
    if (spread) {
      cur = base(cur);
      pages[cur].classList.add("active");
      if (cur + 1 < total) pages[cur + 1].classList.add("spread-on");
    } else {
      pages[cur].classList.add("active");
    }
    var act = pages[cur];
    if (openAnim) { void act.offsetWidth; act.classList.add("open-anim"); }
    else if (dir) { void act.offsetWidth; act.classList.add(dir > 0 ? "flip-next" : "flip-prev"); }
    var dots = dotsBox.children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("on", i === (spread ? cur / 2 : cur));
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = spread ? cur + 2 >= total : cur === total - 1;
    try { history.replaceState(null, "", "#p" + (cur + 1)); } catch (e) {}
    window.scrollTo(0, 0);
  }

  function step(d) {
    var t = spreadMode() ? cur + d * 2 : cur + d;
    if (t < 0 || t >= total || t === cur) return;
    cur = t;
    render(d, false);
  }
  function jump(t, openAnim) {
    if (t < 0 || t >= total) return;
    var dir = t > cur ? 1 : -1;
    cur = t;
    render(openAnim ? 0 : dir, openAnim);
  }

  prevBtn.addEventListener("click", function () { step(-1); });
  nextBtn.addEventListener("click", function () { step(1); });
  tocBtn.addEventListener("click", function () { jump(1, false); });

  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      jump(parseInt(el.getAttribute("data-goto"), 10), true);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });

  var sx = null, sy = null;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    sx = null; sy = null;
  }, { passive: true });

  var lastSpread = spreadMode();
  window.addEventListener("resize", function () {
    if (spreadMode() !== lastSpread) { lastSpread = spreadMode(); buildDots(); render(0, false); }
  });

  var m = /#p(\d+)/.exec(location.hash || "");
  if (m) {
    var t = parseInt(m[1], 10) - 1;
    if (t > 0 && t < total) cur = t;
  }
  buildDots();
  render(0, false);
})();
