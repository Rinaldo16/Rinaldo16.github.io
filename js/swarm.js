// Tahap 12: setiap bagian tersusun dari butiran saat masuk layar (swarm rebuild)
// Dimuat setelah main.js
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const root = document.documentElement;
  const kecil = innerWidth < 700;
  const MAKS = kecil ? 700 : 1800; // batas butiran aktif sekaligus
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const css = getComputedStyle(root);
  const AKSEN = css.getPropertyValue("--accent").trim() || "#2DD4A8";
  const DATA = css.getPropertyValue("--data").trim() || "#F5B544";
  const sasaran = "section > h2, .card, .diagram, .skill-group, .timeline li, .about-text, #kontak .btn";
  const els = Array.from(document.querySelectorAll(sasaran));

  function tampilSemua() {
    els.forEach((e) => { e.style.opacity = ""; e.style.transition = ""; });
  }

  function saatSiap(fn) {
    if (root.classList.contains("siap")) return fn();
    const mo = new MutationObserver(() => {
      if (root.classList.contains("siap")) { mo.disconnect(); fn(); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  }

  function mulai() {
    // Matikan efek muncul lama dari tahap 10, digantikan swarm
    document.querySelectorAll(".reveal").forEach((e) => {
      e.classList.remove("reveal");
      e.style.removeProperty("--d");
    });
    const st = document.createElement("style");
    st.textContent = ".card{transition:transform .25s ease,box-shadow .25s ease}";
    document.head.append(st);
    els.forEach((e) => { e.style.opacity = "0"; });

    // Kanvas layar penuh: di atas konten, di bawah header
    const kanvas = document.createElement("canvas");
    kanvas.setAttribute("aria-hidden", "true");
    kanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4";
    document.body.append(kanvas);
    const ctx = kanvas.getContext("2d");
    function ukur() {
      kanvas.width = Math.round(innerWidth * dpr);
      kanvas.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ukur();
    addEventListener("resize", ukur);

    const kerja = [];
    let jumlah = 0;
    let jalan = false;

    // Titik tujuan berbentuk huruf (untuk judul)
    function titikTeks(el, r) {
      const cs = getComputedStyle(el);
      const w = Math.ceil(r.width);
      const h = Math.ceil(r.height);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      x.textBaseline = "middle";
      x.fillStyle = "#000";
      x.fillText(el.textContent.trim(), 0, h / 2, w);
      let d;
      try { d = x.getImageData(0, 0, w, h).data; } catch (e) { return titikKotak(r); }
      const langkah = kecil ? 4 : 3;
      let p = [];
      for (let y = 0; y < h; y += langkah) {
        for (let xx = 0; xx < w; xx += langkah) {
          if (d[(y * w + xx) * 4 + 3] > 128) p.push({ ox: xx, oy: y });
        }
      }
      if (!p.length) return titikKotak(r);
      const batas = kecil ? 260 : 450;
      if (p.length > batas) p = p.filter(() => Math.random() < batas / p.length);
      return p;
    }

    // Titik tujuan berbentuk bingkai + isian (untuk kartu dan blok)
    function titikKotak(r) {
      const w = r.width;
      const h = r.height;
      const keliling = 2 * (w + h);
      const n = Math.min(Math.round(keliling / (kecil ? 22 : 14)), 140);
      const p = [];
      for (let i = 0; i < n; i++) {
        const s = (i / n) * keliling;
        let x, y;
        if (s < w) { x = s; y = 0; }
        else if (s < w + h) { x = w; y = s - w; }
        else if (s < 2 * w + h) { x = w - (s - w - h); y = h; }
        else { x = 0; y = h - (s - 2 * w - h); }
        p.push({ ox: x, oy: y });
      }
      const isi = kecil ? 12 : 26;
      for (let i = 0; i < isi; i++) p.push({ ox: Math.random() * w, oy: Math.random() * h });
      return p;
    }

    function swarm(el) {
      const r = el.getBoundingClientRect();
      const pts = el.matches("h2") ? titikTeks(el, r) : titikKotak(r);
      if (r.width < 2 || r.height < 2 || jumlah + pts.length > MAKS) {
        el.style.transition = "opacity .5s ease";
        el.style.opacity = "1";
        return;
      }
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const bs = pts.map((p) => {
        const a = Math.random() * Math.PI * 2;
        const d = 120 + Math.random() * 260;
        return {
          ox: p.ox, oy: p.oy,
          x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d,
          vx: 0, vy: 0,
          k: 0.04 + Math.random() * 0.07,
          tunda: Math.random() * 0.5
        };
      });
      el.style.opacity = "0";
      kerja.push({
        el, bs,
        t0: performance.now(),
        muncul: false,
        warna: el.classList.contains("desktop") ? DATA : AKSEN
      });
      jumlah += bs.length;
      if (!jalan) { jalan = true; requestAnimationFrame(frame); }
    }

    function frame(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = kerja.length - 1; i >= 0; i--) {
        const j = kerja[i];
        const t = (now - j.t0) / 1000;
        const r = j.el.getBoundingClientRect();
        if (!j.muncul && t > 0.9) {
          j.muncul = true;
          j.el.style.transition = "opacity .6s ease";
          j.el.style.opacity = "1";
        }
        ctx.globalAlpha = t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.6);
        ctx.fillStyle = j.warna;
        for (const p of j.bs) {
          if (t >= p.tunda) {
            const dx = r.left + p.ox - p.x;
            const dy = r.top + p.oy - p.y;
            p.vx += dx * p.k - dy * 0.003;
            p.vy += dy * p.k + dx * 0.003;
            p.vx *= 0.84;
            p.vy *= 0.84;
            p.x += p.vx;
            p.y += p.vy;
          }
          ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
        }
        if (t > 1.8) {
          j.el.style.transition = "";
          j.el.style.opacity = "";
          jumlah -= j.bs.length;
          kerja.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;
      if (kerja.length) requestAnimationFrame(frame);
      else jalan = false;
    }

    // Muncul saat bagian masuk layar, bergantian
    const io = new IntersectionObserver((daftar) => {
      let n = 0;
      daftar.forEach((d) => {
        if (!d.isIntersecting) return;
        io.unobserve(d.target);
        setTimeout(() => swarm(d.target), n++ * 110);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
    saatSiap(() => els.forEach((e) => io.observe(e)));

    // Kartu dibangun ulang tiap filter diganti
    document.querySelectorAll(".chip").forEach((c) => {
      c.addEventListener("click", () => {
        requestAnimationFrame(() => {
          document.querySelectorAll(".card:not([hidden])").forEach((k, i) => {
            k.style.opacity = "0";
            setTimeout(() => swarm(k), i * 120);
          });
        });
      });
    });
  }

  try { mulai(); } catch (err) { tampilSemua(); }
})();
