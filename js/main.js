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

// Tahap 10: animasi
(function () {
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const adaMouse = window.matchMedia("(hover: hover)").matches;
  if (kurangiGerak) return;

  // 1. Muncul saat di-scroll
  const target = "section > h2, .about-text, .sub, .filters, .card, .diagram, .skill-group, .timeline li, #kontak .lead, #kontak .btn";
  const els = document.querySelectorAll(target);
  els.forEach((el) => {
    el.classList.add("reveal");
    const urutan = Array.from(el.parentElement.children).indexOf(el);
    el.style.setProperty("--d", Math.min(urutan, 4) * 0.08 + "s");
  });

  const pengamat = new IntersectionObserver((daftar) => {
    daftar.forEach((d) => {
      if (d.isIntersecting) {
        d.target.classList.add("tampil");
        pengamat.unobserve(d.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach((el) => pengamat.observe(el));

  // 2. Foto: miring mengikuti kursor, goyang saat diklik
  const foto = document.querySelector(".avatar");
  if (foto) {
    if (adaMouse) {
      foto.addEventListener("pointermove", (e) => {
        const r = foto.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        foto.style.transform = `perspective(600px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) scale(1.05)`;
      });
      foto.addEventListener("pointerleave", () => { foto.style.transform = ""; });
    }
    foto.addEventListener("click", () => {
      foto.classList.remove("goyang");
      void foto.offsetWidth;
      foto.classList.add("goyang");
    });
    foto.addEventListener("animationend", (e) => {
      if (e.animationName === "goyang") foto.classList.remove("goyang");
    });
  }

  // 3. Bar progres
  const progres = document.createElement("div");
  progres.className = "progres";
  document.body.append(progres);
  const perbarui = () => {
    const tinggi = document.documentElement.scrollHeight - window.innerHeight;
    progres.style.transform = "scaleX(" + (tinggi > 0 ? window.scrollY / tinggi : 0) + ")";
  };
  window.addEventListener("scroll", perbarui, { passive: true });
  perbarui();

  // 4. Cahaya yang mengikuti kursor
  if (adaMouse) {
    const sorot = document.createElement("div");
    sorot.className = "sorot";
    document.body.append(sorot);
    window.addEventListener("pointermove", (e) => {
      sorot.style.setProperty("--x", e.clientX + "px");
      sorot.style.setProperty("--y", e.clientY + "px");
    }, { passive: true });
  }
})();