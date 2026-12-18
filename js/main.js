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


// Tahap 11: foto tersusun dari butiran (swarm)
(function () {
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const adaMouse = window.matchMedia("(hover: hover)").matches;
  const avatar = document.querySelector(".avatar");
  const img = avatar && avatar.querySelector("img");
  if (!img || kurangiGerak) return;

  function mulai() {
    const N = adaMouse ? 72 : 48;               // kepadatan butiran
    const ukuran = avatar.clientWidth;          // lebar lingkaran dalam px
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sel = ukuran / N;
    const r = ukuran / 2;

    // 1. Baca warna foto, dikecilkan jadi N x N titik
    const kecil = document.createElement("canvas");
    kecil.width = kecil.height = N;
    const kctx = kecil.getContext("2d", { willReadFrequently: true });
    kctx.drawImage(img, 0, 0, N, N);
    let data;
    try {
      data = kctx.getImageData(0, 0, N, N).data;
    } catch (e) {
      return; // dibuka lewat file://, foto biasa tetap tampil
    }

    // 2. Buat butiran, satu per titik di dalam lingkaran
    const butir = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const tx = (i + 0.5) * sel;
        const ty = (j + 0.5) * sel;
        if (Math.hypot(tx - r, ty - r) > r + sel) continue;
        const k = (j * N + i) * 4;
        const abu = Math.round(data[k] * 0.299 + data[k + 1] * 0.587 + data[k + 2] * 0.114);
        butir.push({
          tx, ty,
          x: Math.random() * ukuran,
          y: Math.random() * ukuran,
          vx: 0, vy: 0,
          k: 0.03 + Math.random() * 0.06,       // kekuatan tarikan
          tunda: Math.random() * 0.9,            // berangkat bergantian
          warna: "rgb(" + abu + "," + abu + "," + abu + ")"
        });
      }
    }

    // 3. Kanvas di atas foto
    const kanvas = document.createElement("canvas");
    kanvas.width = kanvas.height = Math.round(ukuran * dpr);
    kanvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    kanvas.setAttribute("aria-hidden", "true");
    const ctx = kanvas.getContext("2d");
    ctx.scale(dpr, dpr);
    avatar.style.position = "relative";
    img.style.opacity = "0"; // tetap ada di halaman untuk pembaca layar
    avatar.append(kanvas);

    // 4. Animasi
    const R = ukuran * 0.18;   // jangkauan dorongan kursor
    let kursor = null;
    let jalan = false;
    let waktu0 = 0;

    function frame(t) {
      if (!waktu0) waktu0 = t;
      const detik = (t - waktu0) / 1000;
      ctx.clearRect(0, 0, ukuran, ukuran);
      let aktif = false;

      for (const p of butir) {
        if (detik >= p.tunda) {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          p.vx += dx * p.k - dy * 0.003;   // tarik ke tujuan + sedikit berputar
          p.vy += dy * p.k + dx * 0.003;

          if (kursor) {
            const ex = p.x - kursor.x;
            const ey = p.y - kursor.y;
            const d2 = ex * ex + ey * ey;
            if (d2 < R * R && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const gaya = (1 - d / R) * 3;
              p.vx += (ex / d) * gaya;
              p.vy += (ey / d) * gaya;
            }
          }

          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
          if (Math.abs(p.vx) + Math.abs(p.vy) > 0.02 || Math.abs(dx) + Math.abs(dy) > 0.3) aktif = true;
        } else {
          aktif = true;
        }
        ctx.fillStyle = p.warna;
        ctx.fillRect(p.x - sel / 2, p.y - sel / 2, sel + 0.5, sel + 0.5);
      }

      if (aktif || kursor) requestAnimationFrame(frame);
      else jalan = false;   // sudah diam, hemat tenaga
    }

    function nyalakan() {
      if (!jalan) { jalan = true; requestAnimationFrame(frame); }
    }

    function posisi(e) {
      const b = kanvas.getBoundingClientRect();
      return { x: ((e.clientX - b.left) / b.width) * ukuran, y: ((e.clientY - b.top) / b.height) * ukuran };
    }

    avatar.addEventListener("pointermove", (e) => { kursor = posisi(e); nyalakan(); });
    avatar.addEventListener("pointerleave", () => { kursor = null; nyalakan(); });
        let tutupFoto;
    avatar.addEventListener("click", () => {
      for (const p of butir) {
        const a = Math.random() * Math.PI * 2;
        const s = 4 + Math.random() * 8;
        p.vx += Math.cos(a) * s;
        p.vy += Math.sin(a) * s;
      }
      nyalakan();

      // Munculkan foto asli (berwarna, latar merah) di belakang butiran
      img.style.transition = "opacity .25s ease";
      img.style.filter = "none";
      img.style.opacity = "1";
      clearTimeout(tutupFoto);
      tutupFoto = setTimeout(() => {
        img.style.transition = "opacity .7s ease";
        img.style.opacity = "0";
      }, 900);
    });

    // Mulai saat foto terlihat di layar
    const io = new IntersectionObserver((d) => {
      if (d[0].isIntersecting) { waktu0 = 0; nyalakan(); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(avatar);
  }

  if (img.complete && img.naturalWidth) mulai();
  else img.addEventListener("load", mulai, { once: true });
})();