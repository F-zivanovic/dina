document.addEventListener("DOMContentLoaded", () => {
  // ---- Mockups: boxes whose image is missing fall back to a plain placeholder ----
  document.querySelectorAll(".mockup-box img").forEach((img) => {
    const box = img.closest(".mockup-box");
    const markMissing = () => box.classList.add("no-image");
    if (img.complete && img.naturalWidth === 0) markMissing();
    else img.addEventListener("error", markMissing);
  });

  // ---- Scroll reveal ----
  window.DDI.initReveal(
    ".meta-card, .tag-pill, .story-row, .stat-card, .mockup-box, .case-web-media, .case-web-copy, .feature-list li, .explore-head, .explore-card",
    [
      ".case-meta-row .meta-card",
      ".case-tags .tag-pill",
      ".case-stats .stat-card",
      ".case-mockups .mockup-box",
      ".feature-list li",
      ".explore-grid .explore-card",
    ]
  );
});
