// Jalur pendidikan: kartu dibuat dari data di bawah, dihubungkan panah melengkung
(function () {
  // ===== EDIT DATA DI SINI =====
  const DATA = [
    { ikon: "sekolah", jenis: "SEKOLAH DASAR", nama: "SDN Sandingrowo 2", ket: "Pendidikan dasar" },
    { ikon: "buku", jenis: "SEKOLAH MENENGAH PERTAMA", nama: "SMPN 1 Soko", ket: "Pendidikan menengah pertama" },
    { ikon: "topi", jenis: "SEKOLAH MENENGAH ATAS", nama: "SMAN 1 Soko", ket: "Jurusan Ekonomi Bisnis, 2022 - 2025" },
    { ikon: "laptop", jenis: "PERGURUAN TINGGI", nama: "Institut Teknologi dan Bisnis Tuban", ket: "S1 Sistem Informasi, 2025 - sekarang" }
  ];

  const jalur = document.getElementById("jalur");
  if (!jalur) return;
  const NS = "http://www.w3.org/2000/svg";
  const gerak = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nol = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hitung = document.querySelector(".jalur-hitung");
  if (hitung) hitung.textContent = "01-" + nol(DATA.length);

  jalur.innerHTML = DATA.map((d, i) =>
    '<article class="jalur-kartu" style="--r:' + (i + 1) + '">' +
      '<div class="jk-atas"><span class="jk-no">' + nol(i + 1) + '</span>' +
      '<span class="jk-ikon"><svg class="ik" aria-hidden="true"><use href="#ik-' + esc(d.ikon) + '"/></svg></span>' +
      '<span>PENDIDIKAN / JALUR</span><span class="jk-panah" aria-hidden="true">\u2197</span></div>' +
      '<p class="jk-jenis">' + esc(d.jenis) + '</p>' +
      '<h4 class="jk-nama">' + esc(d.nama) + '</h4>' +
      '<p class="jk-ket">' + esc(d.ket) + '</p></article>'
  ).join("");

  const kartu = Array.from(jalur.querySelectorAll(".jalur-kartu"));
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "jalur-garis");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<defs><marker id="kepala" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto">' +
    '<path d="M1 1l8 4-8 4" stroke-linejoin="round"/></marker></defs>';
  jalur.append(svg);

  let garis = [];
  function gambar() {
    garis.forEach((g) => g.remove());
    garis = [];
    if (innerWidth < 760) return;
    svg.setAttribute("viewBox", "0 0 " + jalur.offsetWidth + " " + jalur.offsetHeight);
    kartu.slice(0, -1).forEach((a, i) => {
      const b = kartu[i + 1];
      const kanan = i % 2 === 0;
      const arah = kanan ? 1 : -1;
      const sx = a.offsetLeft + (kanan ? a.offsetWidth : 0);
      const sy = a.offsetTop + a.offsetHeight / 2;
      const ex = b.offsetLeft + b.offsetWidth * (kanan ? 0.14 : 0.86);
      const ey = b.offsetTop - 10;
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", "M" + sx + " " + sy +
        " C" + (sx + arah * Math.abs(ex - sx) * 0.6) + " " + sy +
        " " + ex + " " + (ey - (ey - sy) * 0.5) +
        " " + ex + " " + ey);
      svg.append(p);
      if (b.classList.contains("tampil") || !gerak) {
        p.setAttribute("marker-end", "url(#kepala)");
      } else {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      }
      garis.push(p);
    });
  }
  new ResizeObserver(gambar).observe(jalur);

  const io = new IntersectionObserver((daftar) => {
    daftar.forEach((d) => {
      if (!d.isIntersecting) return;
      io.unobserve(d.target);
      d.target.classList.add("tampil");
      const p = garis[kartu.indexOf(d.target) - 1];
      if (p && gerak) {
        p.style.transition = "stroke-dashoffset 1s ease .35s";
        p.style.strokeDashoffset = 0;
        setTimeout(() => p.setAttribute("marker-end", "url(#kepala)"), 1300);
      }
    });
  }, { threshold: 0.3 });
  kartu.forEach((k) => io.observe(k));
})();
