/**
 * The Cornubia — site interactions
 */
(function () {
  "use strict";

  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  const toTop = document.getElementById("toTop");
  const yearEl = document.getElementById("year");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const reviewsTrack = document.getElementById("reviewsTrack");
  const reviewsSlider = document.getElementById("reviewsSlider");
  const prevReview = document.getElementById("prevReview");
  const nextReview = document.getElementById("nextReview");
  const reviewDots = document.getElementById("reviewDots");

  /* ---------- Year ---------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Sticky header shadow ---------- */
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle("scrolled", y > 12);
    }
    if (toTop) {
      toTop.classList.toggle("visible", y > 480);
    }
    highlightNav();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------- Active nav section ---------- */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".main-nav a[href^='#']")];

  function highlightNav() {
    const offset = 120;
    let current = "";
    for (const section of sections) {
      if (section.offsetTop - offset <= window.scrollY) {
        current = section.id;
      }
    }
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${current}`);
    });
  }

  /* ---------- Back to top ---------- */
  function scrollToTop() {
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduceMotion ? "auto" : "smooth";

    try {
      window.scrollTo({ top: 0, left: 0, behavior: behavior });
    } catch (_) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }

  if (toTop) {
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      scrollToTop();
      if (window.history && history.replaceState) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  }

  /* ---------- Scroll reveal (not review cards — carousel manages those) ---------- */
  const revealTargets = document.querySelectorAll(
    ".feature-card, .event-card, .news-card, .hours-card, .contact-card, .map-card, .history-plaque, .history-copy, .about-copy"
  );

  revealTargets.forEach((el) => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Reviews slider (pixel widths + translateX) ---------- */
  if (reviewsTrack && prevReview && nextReview) {
    var cards = reviewsTrack.querySelectorAll(".review-card");
    var viewport = reviewsTrack.parentElement;
    var index = 0;
    var dots = [];
    var gap = 20;

    function perView() {
      var w = window.innerWidth || document.documentElement.clientWidth;
      if (w <= 720) return 1;
      if (w <= 960) return 2;
      return 3;
    }

    function maxIndex() {
      return Math.max(0, cards.length - perView());
    }

    function cardStep() {
      if (!cards.length) return 0;
      return cards[0].offsetWidth + gap;
    }

    function layoutCards() {
      if (!viewport || !cards.length) return;
      var n = perView();
      var vw = viewport.clientWidth;
      var width = Math.floor((vw - gap * (n - 1)) / n);
      if (width < 1) width = vw;

      for (var i = 0; i < cards.length; i++) {
        cards[i].style.flex = "0 0 " + width + "px";
        cards[i].style.width = width + "px";
        cards[i].style.maxWidth = width + "px";
        cards[i].style.marginRight = i < cards.length - 1 ? gap + "px" : "0px";
        cards[i].style.boxSizing = "border-box";
      }
    }

    function buildDots() {
      if (!reviewDots) return;
      reviewDots.innerHTML = "";
      dots = [];
      var count = maxIndex() + 1;
      for (var i = 0; i < count; i++) {
        (function (dotIndex) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "carousel-dot" + (dotIndex === index ? " is-active" : "");
          btn.setAttribute("aria-label", "Go to reviews group " + (dotIndex + 1));
          btn.addEventListener("click", function () {
            index = dotIndex;
            updateUI();
          });
          reviewDots.appendChild(btn);
          dots.push(btn);
        })(i);
      }
    }

    function updateUI() {
      var max = maxIndex();
      if (index > max) index = max;
      if (index < 0) index = 0;

      var step = cardStep();
      reviewsTrack.style.transform = "translate3d(" + -(index * step) + "px, 0, 0)";

      prevReview.disabled = index <= 0;
      nextReview.disabled = index >= max;

      if (reviewsSlider) {
        reviewsSlider.setAttribute("data-index", String(index));
      }

      for (var d = 0; d < dots.length; d++) {
        if (d === index) dots[d].classList.add("is-active");
        else dots[d].classList.remove("is-active");
      }
    }

    function goNext() {
      if (index < maxIndex()) {
        index += 1;
        updateUI();
      }
    }

    function goPrev() {
      if (index > 0) {
        index -= 1;
        updateUI();
      }
    }

    prevReview.onclick = function (e) {
      e.preventDefault();
      goPrev();
      return false;
    };

    nextReview.onclick = function (e) {
      e.preventDefault();
      goNext();
      return false;
    };

    if (reviewsSlider) {
      reviewsSlider.setAttribute("tabindex", "0");
      reviewsSlider.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          goNext();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          goPrev();
        }
      });
    }

    function refresh() {
      layoutCards();
      buildDots();
      updateUI();
    }

    refresh();
    window.setTimeout(refresh, 150);
    window.setTimeout(refresh, 500);

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refresh, 100);
    });
  }

  /* ---------- Contact form (front-end only) ---------- */
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.textContent = "";
      formStatus.className = "form-status";

      const name = contactForm.querySelector("#name");
      const email = contactForm.querySelector("#email");
      const message = contactForm.querySelector("#message");
      let valid = true;

      [name, email, message].forEach((field) => {
        if (!field) return;
        field.classList.remove("error");
        if (!field.value.trim()) {
          field.classList.add("error");
          valid = false;
        }
      });

      if (email && email.value.trim()) {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        if (!ok) {
          email.classList.add("error");
          valid = false;
        }
      }

      if (!valid) {
        formStatus.textContent = "Please fill in all required fields correctly.";
        formStatus.classList.add("error");
        return;
      }

      // Demo only — no backend. In production, wire to your email/API.
      formStatus.textContent =
        "Thank you! Your message is ready to send. Please ring us on 0117 925 4415 or drop by the pub — this demo form does not submit online.";
      formStatus.classList.add("success");
      contactForm.reset();
    });
  }
})();
