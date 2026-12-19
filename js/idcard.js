// Tahap 14: kartu ID menggantung di hero, bisa ditarik dan diayunkan (fisika tali + bandul)
// Dimuat setelah jalur.js. Butuh: img/foto-id.jpg dan kumpulan ikon (#ik-java dst) dari tahap sebelumnya
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const root = document.documentElement;
  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const st = document.createElement("style");
  st.textContent = `
.hero{position:relative}
.idscena{position:relative;width:100%;height:34rem;margin-top:2rem;z-index:3;pointer-events:none}
@media(min-width:900px){
  .hero .nama{font-size:clamp(3rem,6.2vw,5.4rem)}
  .idscena{position:absolute;top:-1rem;right:-1rem;width:22rem;height:38rem;margin:0}
}
.js:not(.siap) .idscena{opacity:0}
.js.siap .idscena{opacity:1;transition:opacity .8s ease .4s}
.id-tali{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#idTaliLuar{stroke:rgba(255,255,255,.16);stroke-width:34px;stroke-linejoin:round}
#idTali{stroke:#0c1311;stroke-width:30px;stroke-linejoin:round}
.id-tali text{font:700 11px var(--mono,monospace);letter-spacing:.3em;fill:#9fb0aa}
.idcard{--cw:min(16rem,70vw);position:absolute;left:0;top:0;width:var(--cw);transform-origin:50% 0;perspective:900px;pointer-events:auto;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;container-type:inline-size;will-change:transform}
@media(min-width:900px){.idcard{--cw:clamp(14rem,21vw,17rem)}}
.idcard.pegang{cursor:grabbing}
.id-klip{position:absolute;left:50%;top:-.9rem;width:1.5rem;height:2.5rem;translate:-50% 0;border-radius:.45rem;background:linear-gradient(90deg,#7f8a87,#e4eae8 45%,#78837f);box-shadow:0 .3rem .6rem rgba(0,0,0,.5);z-index:4}
.id-klip::after{content:"";position:absolute;left:50%;bottom:.35rem;width:.55rem;height:.55rem;translate:-50% 0;border-radius:50%;background:#0b110f}
.id-badan{position:relative;margin-top:.5rem;aspect-ratio:3/4.4;border-radius:1.2rem;overflow:hidden;background:radial-gradient(120% 60% at 80% 0%,rgba(45,212,168,.22),transparent 60%),linear-gradient(165deg,#17231f,#0a100e);border:1px solid rgba(255,255,255,.14);box-shadow:0 2rem 3rem rgba(0,0,0,.55),inset 0 0 0 .35rem #0e1613}
.id-badan::before{content:"";position:absolute;inset:.6rem;border:1px solid rgba(255,255,255,.2);border-radius:.9rem;pointer-events:none;z-index:3}
.id-nama{position:absolute;left:8%;top:9%;display:grid;gap:.2em;z-index:2}
.id-nama b{font:800 16.5cqw/.88 var(--head);letter-spacing:-.04em;color:#fff;transform:skewX(-8deg);transform-origin:left}
.id-nama span{font:600 4.6cqw var(--mono,monospace);letter-spacing:.14em;color:var(--accent)}
.id-ikon{position:absolute;right:7%;top:9%;display:grid;gap:.5rem;z-index:2}
.id-ikon i{display:grid;place-items:center;width:9cqw;aspect-ratio:1;border-radius:28%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#e8f1ee}
.id-ikon .ik{width:55%;height:55%}
.id-foto{position:absolute;left:0;right:0;bottom:0;height:56%;background:url(img/foto-id.jpg) center 15%/cover;filter:grayscale(1) contrast(1.12);-webkit-mask-image:linear-gradient(to bottom,transparent,#000 28%);mask-image:linear-gradient(to bottom,transparent,#000 28%)}
.id-kode{position:absolute;left:8%;top:34%;width:58%;display:grid;padding:.5rem .6rem;border:1px solid rgba(255,255,255,.25);border-radius:.5rem;background:rgba(0,0,0,.4);font:500 3.1cqw/1.55 var(--mono,monospace);color:#cfe9e1;z-index:2}
.id-hantu{position:absolute;left:7%;bottom:13%;z-index:2;font:800 italic 12cqw/.9 var(--head);color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.6);transform:rotate(-7deg);transform-origin:left bottom}
.id-bawah{position:absolute;left:8%;right:8%;bottom:4.5%;display:flex;justify-content:space-between;padding:.35em .9em;border:1px solid rgba(255,255,255,.35);border-radius:2rem;background:rgba(0,0,0,.5);font:600 3.3cqw var(--mono,monospace);color:#e8f1ee;z-index:2}
.id-petunjuk{position:absolute;left:50%;bottom:-.5rem;translate:-50% 0;font:600 .7rem var(--mono,monospace);letter-spacing:.2em;color:var(--muted);transition:opacity .5s;pointer-events:none}
.id-petunjuk.hilang{opacity:0}`;
  document.head.append(st);

  const kata = "RINALDO \u2022 DWI \u2022 FERDIANZAH \u2022 ".repeat(8);
  const scene = document.createElement("div");
  scene.className = "idscena";
  scene.innerHTML =
    '<svg class="id-tali" aria-hidden="true"><path id="idTaliLuar" fill="none"/><path id="idTali" fill="none"/>' +
    '<text dy="4"><textPath href="#idTali">' + kata + '</textPath></text></svg>' +
    '<div class="idcard" role="img" aria-label="Kartu ID Rinaldo Dwi Ferdianzah. Tarik dan lepas untuk mengayunkan.">' +
      '<div class="id-klip"></div>' +
      '<div class="id-badan">' +
        '<div class="id-nama"><b>RINALDO</b><span>DWI FERDIANZAH</span></div>' +
        '<div class="id-ikon">' +
          '<i><svg class="ik"><use href="#ik-java"/></svg></i><i><svg class="ik"><use href="#ik-hp"/></svg></i>' +
          '<i><svg class="ik"><use href="#ik-api"/></svg></i><i><svg class="ik"><use href="#ik-db"/></svg></i>' +
        '</div>' +
        '<div class="id-foto"></div>' +
        '<div class="id-kode"><span>const saya = {</span><span>&nbsp; nama: "Rinaldo",</span><span>&nbsp; peran: "Mahasiswa SI",</span><span>&nbsp; tech: ["Java", "SQLite"]</span><span>};</span></div>' +
        '<div class="id-hantu">SISTEM<br>INFORMASI</div>' +
        '<div class="id-bawah"><span>Portofolio</span><span>rinaldo16.github.io</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="id-petunjuk">TARIK KARTUNYA</div>';
  hero.append(scene);

  const card = scene.querySelector(".idcard");
  const badan = scene.querySelector(".id-badan");
  const luar = scene.querySelector("#idTaliLuar");
  const tali = scene.querySelector("#idTali");
  const petunjuk = scene.querySelector(".id-petunjuk");

  const N = 8, G = 0.5;
  let pts = [], seg = 0, ax = 0, ay = 0, panjang = 0, Lc = 180, cw = 0;
  let th = 0, av = 0, ry = 0, pvx = 0, pvy = 0;
  let drag = null, jalan = false, lama = 0, sisa = 0;
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v));

  function siapkan() {
    cw = card.offsetWidth;
    panjang = Math.max(150, cw);
    seg = panjang / N;
    ax = scene.clientWidth * 0.52;
    ay = innerWidth >= 900 ? -panjang * 0.45 : 0;
    Lc = card.offsetHeight * 0.45;
    pts = [];
    for (let i = 0; i <= N; i++) pts.push({ x: ax, y: ay + i * seg, px: ax, py: ay + i * seg });
    th = av = ry = pvx = pvy = 0;
  }

  function langkah() {
    for (let i = 1; i <= N; i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * 0.992, vy = (p.y - p.py) * 0.992;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + G;
    }
    const e = pts[N];
    if (drag) {
      e.px = e.x; e.py = e.y;
      e.x += (drag.x - e.x) * 0.5;
      e.y += (drag.y - e.y) * 0.5;
    }
    for (let k = 0; k < 14; k++) {
      pts[0].x = ax; pts[0].y = ay;
      for (let i = 0; i < N; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const f = (d - seg) / d;
        if (i === 0) { b.x -= dx * f; b.y -= dy * f; }
        else if (drag && i === N - 1) { a.x += dx * f; a.y += dy * f; }
        else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; b.x -= dx * f * 0.5; b.y -= dy * f * 0.5; }
      }
    }
    // Kartu sebagai bandul yang berengsel di ujung tali
    const vx = e.x - e.px, vy = e.y - e.py;
    const hx = jepit(vx - pvx, -6, 6), hy = jepit(vy - pvy, -6, 6);
    pvx = vx; pvy = vy;
    av += -((G + hy) / Lc) * Math.sin(th) - (hx / Lc) * Math.cos(th);
    av *= 0.985;
    th = jepit(th + av, -1.3, 1.3);
    ry += (jepit(vx * 2.4, -32, 32) - ry) * 0.1;
  }

  function gambar() {
    const f = (p) => p.x.toFixed(1) + " " + p.y.toFixed(1);
    let d = "M" + f(pts[0]);
    for (let i = 1; i < N; i++) {
      const m = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 };
      d += " Q" + f(pts[i]) + " " + f(m);
    }
    d += " L" + f(pts[N]);
    luar.setAttribute("d", d);
    tali.setAttribute("d", d);
    const e = pts[N];
    card.style.transform = "translate(" + (e.x - cw / 2).toFixed(1) + "px," + e.y.toFixed(1) + "px) rotate(" + (-th * 57.2958).toFixed(2) + "deg)";
    badan.style.transform = "rotateY(" + ry.toFixed(1) + "deg)";
  }

  function frame(t) {
    if (!jalan) return;
    sisa += Math.min(t - lama, 50);
    lama = t;
    while (sisa >= 16.667) { langkah(); sisa -= 16.667; }
    gambar();
    requestAnimationFrame(frame);
  }
  function nyalakan() {
    if (jalan || diam) return;
    jalan = true; lama = performance.now(); sisa = 0;
    requestAnimationFrame(frame);
  }

  // Tarik dan lepas
  card.addEventListener("pointerdown", (e) => {
    if (diam) return;
    card.setPointerCapture(e.pointerId);
    const r = scene.getBoundingClientRect();
    const vx = e.clientX - r.left - pts[N].x, vy = e.clientY - r.top - pts[N].y;
    const c = Math.cos(th), s = Math.sin(th);
    drag = { gx: vx * c - vy * s, gy: vx * s + vy * c, x: pts[N].x, y: pts[N].y };
    card.classList.add("pegang");
    petunjuk.classList.add("hilang");
  });
  card.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = scene.getBoundingClientRect();
    const c = Math.cos(th), s = Math.sin(th);
    let x = e.clientX - r.left - (drag.gx * c + drag.gy * s);
    let y = e.clientY - r.top - (-drag.gx * s + drag.gy * c);
    const dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy), maks = panjang * 0.985;
    if (d > maks) { x = ax + (dx / d) * maks; y = ay + (dy / d) * maks; }
    drag.x = x; drag.y = y;
  });
  const lepas = () => { drag = null; card.classList.remove("pegang"); };
  card.addEventListener("pointerup", lepas);
  card.addEventListener("pointercancel", lepas);

  siapkan();
  gambar();

  // Mulai bergoyang pelan saat layar pembuka selesai
  function saatSiap(fn) {
    if (root.classList.contains("siap")) return fn();
    const mo = new MutationObserver(() => {
      if (root.classList.contains("siap")) { mo.disconnect(); fn(); }
    });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  }
  saatSiap(() => setTimeout(() => { if (!diam) pts[N].px -= 4; }, 500));

  // Hemat tenaga: berhenti saat tidak terlihat
  new IntersectionObserver((d) => {
    if (d[0].isIntersecting) nyalakan(); else jalan = false;
  }).observe(scene);

  let tunggu;
  addEventListener("resize", () => {
    clearTimeout(tunggu);
    tunggu = setTimeout(() => { siapkan(); gambar(); }, 150);
  });
})();
