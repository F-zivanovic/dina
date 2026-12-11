document.addEventListener("DOMContentLoaded", () => {
  // ---- Scroll reveal ----
  window.DDI.initReveal(
    ".section-head, .service-card, .section-cta, .work-card, .work-cta, .process-quote, .process-step, .cta",
    [
      ".services-grid .service-card",
      ".work-grid .work-card",
      ".process-steps .process-step",
    ]
  );
});
