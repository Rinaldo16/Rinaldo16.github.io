const chips = document.querySelectorAll(".chip");
const cards = document.querySelectorAll(".card");

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const filter = chip.dataset.filter;

    chips.forEach((c) => {
      c.classList.remove("on");
      c.setAttribute("aria-pressed", "false");
    });
    chip.classList.add("on");
    chip.setAttribute("aria-pressed", "true");

    cards.forEach((card) => {
      const cocok = filter === "all" || card.classList.contains(filter);
      card.hidden = !cocok;
    });
  });
});