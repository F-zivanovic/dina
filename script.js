document.addEventListener("DOMContentLoaded", () => {
  const PAGE_SIZE = 8;

  const pills = document.querySelectorAll(".filter-pill");
  const cards = Array.from(document.querySelectorAll(".card"));
  const emptyState = document.getElementById("emptyState");
  const loadMoreWrap = document.getElementById("loadMoreWrap");
  const loadMoreBtn = document.getElementById("loadMore");

  let currentFilter = "all";
  let visibleLimit = PAGE_SIZE;

  const matching = () =>
    cards.filter((card) => currentFilter === "all" || card.dataset.categories.split(" ").includes(currentFilter));

  // Show the first `visibleLimit` matching cards; returns the cards that were newly shown
  function render() {
    const list = matching();
    const newlyShown = [];

    cards.forEach((card) => {
      const index = list.indexOf(card);
      const show = index !== -1 && index < visibleLimit;
      if (show && card.classList.contains("is-hidden")) newlyShown.push(card);
      card.classList.toggle("is-hidden", !show);
    });

    emptyState.hidden = list.length !== 0;
    loadMoreWrap.hidden = list.length <= visibleLimit;
    return newlyShown;
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => {
        p.classList.remove("active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");

      currentFilter = pill.dataset.filter;
      visibleLimit = PAGE_SIZE;
      cards.forEach((card) => card.classList.add("is-hidden"));
      const shown = render();
      window.DDI.revealLater(shown);
    });
  });

  loadMoreBtn?.addEventListener("click", () => {
    visibleLimit += PAGE_SIZE;
    const shown = render();
    window.DDI.revealLater(shown);
  });

  // initial state: first page only
  cards.forEach((card, i) => card.classList.toggle("is-hidden", i >= PAGE_SIZE));
  render();

  window.DDI.initReveal(".card:not(.is-hidden)", [".card:not(.is-hidden)"]);
});
