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

  /* Reviews pager lives inline in index.html (self-contained). */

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
