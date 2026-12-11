(function () {
  "use strict";
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Los Angeles clock (Halden-style office clock; real location)
  var clk = document.querySelector("[data-la-clock]");
  if (clk && window.Intl) {
    var fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles" });
    var tick = function () { clk.textContent = fmt.format(new Date()); };
    tick(); window.setInterval(tick, 30000);
  }

  // Mobile menu
  var toggle = document.querySelector("[data-menu-toggle]");
  var drawer = document.getElementById("drawer");
  if (toggle && drawer) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      drawer.hidden = !open;
      if (header) header.classList.toggle("is-scrolled", open || window.scrollY > 8);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Reveal on scroll (fallback timer never leaves content hidden)
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var showAll = function () { reveals.forEach(function (el) { el.classList.add("is-in"); }); };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
    window.setTimeout(showAll, 4000);
  } else { showAll(); }

  // Hero slideshow — 7s hold, 1.8s crossfade + slow zoom; slides 2-5 load after window load.
  (function () {
    var root = document.querySelector("[data-hero-slideshow]");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(root.querySelectorAll(".hs-dot"));
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || slides.length < 2) return;
    var loaded = false;
    var loadRest = function () {
      if (loaded) return; loaded = true;
      slides.forEach(function (s, i) {
        if (!i) return;
        var img = s.querySelector("img");
        if (img && !img.getAttribute("src")) {
          if (img.dataset.srcset) img.setAttribute("srcset", img.dataset.srcset);
          if (img.dataset.src) img.setAttribute("src", img.dataset.src);
        }
      });
    };
    var cur = 0, timer = null, HOLD = 7000;
    var show = function (n) {
      n = (n + slides.length) % slides.length;
      var img = slides[n].querySelector("img");
      if (img && !img.getAttribute("src")) loadRest();
      slides[cur].classList.remove("is-active");
      if (dots[cur]) dots[cur].classList.remove("is-active");
      cur = n;
      void slides[cur].offsetWidth;
      slides[cur].classList.add("is-active");
      if (dots[cur]) { void dots[cur].offsetWidth; dots[cur].classList.add("is-active"); }
    };
    var stop = function () { if (timer) window.clearInterval(timer); timer = null; };
    var start = function () { stop(); timer = window.setInterval(function () { show(cur + 1); }, HOLD); };
    dots.forEach(function (d, i) { d.addEventListener("click", function () { loadRest(); show(i); start(); }); });
    var foot = root.querySelector(".hs-dots");
    if (foot) {
      foot.addEventListener("mouseenter", function () { root.classList.add("is-paused"); stop(); });
      foot.addEventListener("mouseleave", function () { root.classList.remove("is-paused"); start(); });
    }
    root.addEventListener("focusin", function () { root.classList.add("is-paused"); stop(); });
    root.addEventListener("focusout", function () { root.classList.remove("is-paused"); start(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    var kick = function () { window.setTimeout(loadRest, 600); };
    if (document.readyState === "complete") kick(); else window.addEventListener("load", kick);
    start();
  })();

  // Tally embed (the live Aeneas Project Inquiry form)
  if (document.querySelector("iframe[data-tally-src]")) {
    var w = "https://tally.so/widgets/embed.js";
    var v = function () {
      if (typeof window.Tally !== "undefined") window.Tally.loadEmbeds();
      else document.querySelectorAll("iframe[data-tally-src]:not([src])").forEach(function (e) { e.src = e.dataset.tallySrc; });
    };
    var s = document.createElement("script"); s.src = w; s.async = true; s.onload = v; s.onerror = v; document.body.appendChild(s);
  }

  var pr = document.querySelector("[data-print]");
  if (pr) pr.addEventListener("click", function () { window.print(); });
})();
