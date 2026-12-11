/* =========================================
   DINA DOES IT — shared behaviour
   (mobile menu, cursor glow, scroll reveal, count-up stats)
   Loaded on every page before the page-specific script.
   ========================================= */

(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Mobile nav (slides in from the right) ----
  function initMobileMenu() {
    const navToggle = document.getElementById("navToggle");
    const mobileMenuClose = document.getElementById("mobileMenuClose");
    const mobileMenu = document.getElementById("mobileMenu");
    if (!navToggle || !mobileMenu) return;

    const openMenu = () => {
      mobileMenu.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };

    const closeMenu = () => {
      mobileMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    navToggle.addEventListener("click", openMenu);
    mobileMenuClose?.addEventListener("click", closeMenu);
    mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) closeMenu();
    });
  }

  // ---- Cursor-following gradient glow ----
  function initCursorGlow() {
    const glow = document.getElementById("cursorGlow");
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!glow || !supportsHover || reducedMotion) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let active = false;

    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        glow.classList.add("is-active");
      }
    });

    document.addEventListener("mouseleave", () => {
      active = false;
      glow.classList.remove("is-active");
    });

    function tick() {
      currentX += (targetX - currentX) * 0.35;
      currentY += (targetY - currentY) * 0.35;
      glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ---- Scroll reveal ----
  // The stagger delay is only applied while an element is revealing and is
  // cleared afterwards, so hover transitions (border, shadow…) stay instant.
  const REVEAL_DURATION = 1100; // keep in sync with .reveal transition in CSS
  const STAGGER = 0.12; // seconds between items of one group

  let observer = null;

  function revealNow(el) {
    el.classList.add("is-visible");
    const delay = parseFloat(el.style.transitionDelay) || 0;
    window.setTimeout(() => {
      el.style.transitionDelay = "";
      el.classList.remove("reveal", "is-visible");
    }, delay * 1000 + REVEAL_DURATION + 50);
  }

  function getObserver() {
    if (observer || !("IntersectionObserver" in window)) return observer;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealNow(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    return observer;
  }

  /**
   * @param {string} targetsSelector  elements that fade/slide in on scroll
   * @param {string[]} staggerGroups  selectors whose matches get a cascading delay
   */
  function initReveal(targetsSelector, staggerGroups = []) {
    const targets = document.querySelectorAll(targetsSelector);
    if (reducedMotion) return;

    staggerGroups.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        el.style.transitionDelay = `${(i * STAGGER).toFixed(2)}s`;
      });
    });

    targets.forEach((el) => el.classList.add("reveal"));

    const obs = getObserver();
    if (!obs) {
      targets.forEach(revealNow);
      return;
    }
    targets.forEach((el) => obs.observe(el));
  }

  // Reveal elements added later (e.g. "Load More")
  function revealLater(elements) {
    if (reducedMotion) return;
    elements.forEach((el, i) => {
      el.classList.remove("is-visible");
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i * STAGGER).toFixed(2)}s`;
      const obs = getObserver();
      if (obs) obs.observe(el);
      else revealNow(el);
    });
  }

  // ---- Count-up numbers (200+, 5 yrs, 15k+ …) ----
  function initCountUp(selector = ".stat-num, .stat-num-lg") {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const parse = (text) => {
      // skip things like "24/7" or values without a number
      if (text.includes("/")) return null;
      const m = text.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/);
      if (!m) return null;
      const value = parseFloat(m[2].replace(",", "."));
      // don't count up years (e.g. "2026")
      if (value >= 1900 && value <= 2100 && !m[1] && !m[3].trim()) return null;
      return { prefix: m[1], value, decimals: (m[2].split(/[.,]/)[1] || "").length, suffix: m[3] };
    };

    const animate = (el, data) => {
      const duration = Math.min(2200, 1200 + data.value * 4);
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const frame = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const current = data.value * ease(t);
        const shown = data.decimals ? current.toFixed(data.decimals) : Math.round(current);
        el.textContent = `${data.prefix}${shown}${data.suffix}`;
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };

    const items = [];
    els.forEach((el) => {
      const data = parse(el.textContent.trim());
      if (!data) return;
      items.push({ el, data, final: el.textContent });
      if (!reducedMotion) el.textContent = `${data.prefix}0${data.suffix}`;
    });
    if (reducedMotion) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(({ el, final }) => (el.textContent = final));
      return;
    }

    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const item = items.find((it) => it.el === entry.target);
          if (item) animate(item.el, item.data);
          countObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    items.forEach(({ el }) => countObserver.observe(el));
  }

  window.DDI = { initReveal, revealLater, initCountUp };

  document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initCursorGlow();
    initCountUp();
  });
})();
