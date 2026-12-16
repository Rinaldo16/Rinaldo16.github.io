// Layar pembuka
(function () {
  const root = document.documentElement;
  const loader = document.getElementById("loader");
  const bar = document.getElementById("loaderBar");
  const angka = document.getElementById("loaderAngka");
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sudah = false;
  try { sudah = sessionStorage.getItem("intro") === "1"; } catch (e) {}

  function lewati() {
    if (loader) loader.remove();
    root.classList.add("siap");
  }

  if (!loader || kurangiGerak || sudah) {
    lewati();
    return;
  }

  // Pengaman: apa pun yang terjadi, halaman terbuka setelah 4 detik
  setTimeout(lewati, 4000);

  const durasi = 1400;
  const mulai = performance.now();

  function jalan(sekarang) {
    const p = Math.min((sekarang - mulai) / durasi, 1);
    bar.style.width = p * 100 + "%";
    angka.textContent = Math.round(p * 100);

    if (p < 1) {
      requestAnimationFrame(jalan);
    } else {
      loader.classList.add("selesai");
      root.classList.add("siap");
      loader.addEventListener("transitionend", () => loader.remove(), { once: true });
      try { sessionStorage.setItem("intro", "1"); } catch (e) {}
    }
  }

  requestAnimationFrame(jalan);
})();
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