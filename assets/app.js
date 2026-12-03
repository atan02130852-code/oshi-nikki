// 推し日記 — ページめくり
(function () {
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var total = pages.length;
  var cur = 0;
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var tocBtn = document.getElementById("tocBtn");
  var dotsBox = document.getElementById("dots");

  pages.forEach(function (_, i) {
    var d = document.createElement("i");
    if (i === 0) d.className = "on";
    dotsBox.appendChild(d);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);

  function show(i, dir) {
    if (i < 0 || i >= total || i === cur) return;
    pages[cur].classList.remove("active", "flip-next", "flip-prev");
    dots[cur].classList.remove("on");
    cur = i;
    var p = pages[cur];
    p.classList.add("active");
    if (dir) {
      p.classList.remove("flip-next", "flip-prev");
      void p.offsetWidth;
      p.classList.add(dir > 0 ? "flip-next" : "flip-prev");
    }
    dots[cur].classList.add("on");
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === total - 1;
    try { history.replaceState(null, "", "#p" + (cur + 1)); } catch (e) {}
    window.scrollTo(0, 0);
  }

  prevBtn.addEventListener("click", function () { show(cur - 1, -1); });
  nextBtn.addEventListener("click", function () { show(cur + 1, 1); });
  tocBtn.addEventListener("click", function () { show(1, cur > 1 ? -1 : 1); });

  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var t = parseInt(el.getAttribute("data-goto"), 10);
      show(t, t > cur ? 1 : -1);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") show(cur + 1, 1);
    else if (e.key === "ArrowLeft") show(cur - 1, -1);
  });

  var sx = null, sy = null;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) show(cur + 1, 1); else show(cur - 1, -1);
    }
    sx = null; sy = null;
  }, { passive: true });

  var m = /#p(\d+)/.exec(location.hash || "");
  if (m) {
    var t = parseInt(m[1], 10) - 1;
    if (t > 0 && t < total) { pages[0].classList.remove("active"); dots[0].classList.remove("on"); cur = 0; show(t, 0); }
  }
  prevBtn.disabled = cur === 0;
  nextBtn.disabled = cur === total - 1;
})();
