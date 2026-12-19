// Tahap 13: variasi animasi (peran berganti, huruf nama, ticker, garis waktu, kartu 3D, tombol magnet)
// Dimuat setelah swarm.js
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const adaMouse = matchMedia("(hover: hover)").matches;

  const st = document.createElement("style");
  st.textContent = `
.peran{min-height:1.65em}
.peran::after{content:"";display:inline-block;width:2px;height:1em;margin-left:3px;background:currentColor;vertical-align:-.12em;animation:kedip 1s steps(1) infinite}
@keyframes kedip{50%{opacity:0}}
.nama .k{display:inline-block;white-space:nowrap}
.nama .h{display:inline-block;font-style:normal;transition:translate .3s cubic-bezier(.2,.7,.2,1),scale .3s cubic-bezier(.2,.7,.2,1)}
.js .nama span{opacity:1;transform:none}
.js.siap .nama span{animation:none}
.js .nama .h{opacity:0}
.js.siap .nama .h{animation:hurufMasuk .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0) * 60ms + 150ms)}
@keyframes hurufMasuk{from{opacity:0;transform:translateY(.6em) rotate(8deg)}to{opacity:1;transform:none}}
.ticker{margin:2rem -2rem 0;overflow:hidden;border-block:1px solid var(--line);padding:1.1rem 0}
.trek{display:flex;width:max-content;animation:jalan 30s linear infinite}
.trek span{padding-right:3rem;white-space:nowrap;font:800 clamp(1.6rem,4vw,2.6rem)/1 var(--head);color:transparent;-webkit-text-stroke:1.5px var(--muted)}
.trek span::after{content:"\\2726";margin-left:3rem;color:var(--accent);-webkit-text-stroke:0}
@keyframes jalan{to{transform:translateX(-50%)}}
.timeline{position:relative;border-left-color:transparent}
.timeline::before,.timeline::after{content:"";position:absolute;left:-2px;top:0;bottom:0;width:2px}
.timeline::before{background:var(--line)}
.timeline::after{background:var(--accent);transform-origin:top;transform:scaleY(var(--p,0));transition:transform .15s linear}
.timeline li::before{transition:background .3s ease}
.timeline li.sampai::before{background:var(--accent)}
.card{position:relative;overflow:hidden}
.card::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(14rem circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.09),transparent 60%);opacity:0;transition:opacity .25s}
.card:hover::after{opacity:1}
.diagram img{transition:scale .4s ease}
.diagram:hover img{scale:1.05}
.btn{transition:translate .2s ease-out,background .2s}
@media(max-width:600px){.ticker{margin:2rem -1rem 0}}`;
  document.head.append(st);

  // 1. Teks peran diketik dan diganti-ganti
  const peran = document.querySelector(".hero p:first-child");
  if (peran) {
    const daftar = [peran.textContent.trim(), "Pembuat aplikasi Android", "Pembuat aplikasi desktop", "Perancang sistem"];
    peran.classList.add("peran");
    let i = 0, n = daftar[0].length, hapus = false;
    const ketik = function () {
      const kata = daftar[i];
      peran.textContent = kata.slice(0, n);
      if (!hapus && n === kata.length) { hapus = true; return setTimeout(ketik, 1800); }
      if (hapus && n === 0) { hapus = false; i = (i + 1) % daftar.length; return setTimeout(ketik, 350); }
      n += hapus ? -1 : 1;
      setTimeout(ketik, hapus ? 35 : 70);
    };
    setTimeout(ketik, 2600);
  }

  // 2. Huruf nama bergelombang mengikuti kursor
  const h1 = document.querySelector(".nama");
  if (h1) {
    h1.setAttribute("aria-label", Array.from(h1.children).map((s) => s.textContent.trim()).join(" "));
    const huruf = [];
    let urut = 0;
    h1.querySelectorAll(":scope > span").forEach((s) => {
      const teks = s.textContent.trim();
      s.textContent = "";
      s.setAttribute("aria-hidden", "true");
      teks.split(" ").forEach((kata, ik) => {
        if (ik) { s.append(" "); urut += 2; }
        const k = document.createElement("i");
        k.className = "k";
        for (const c of kata) {
          const h = document.createElement("i");
          h.className = "h";
          h.textContent = c;
          h.style.setProperty("--i", urut++);
          k.append(h);
          huruf.push(h);
        }
        s.append(k);
      });
      urut += 3;
    });
    if (adaMouse) {
    let nampak = true, kursor = null, antri = false;
    new IntersectionObserver((d) => { nampak = d[0].isIntersecting; }).observe(h1);
    const gelombang = function () {
      antri = false;
      if (!kursor) return;
      for (const h of huruf) {
        const r = h.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2 - (h._y || 0);
        const f = Math.max(0, 1 - Math.hypot(kursor.x - cx, kursor.y - cy) / 160);
        h._y = -f * 22;
        h.style.translate = "0 " + h._y + "px";
        h.style.scale = 1 + f * 0.14;
      }
    };
    addEventListener("pointermove", (e) => {
      if (!nampak) return;
      kursor = { x: e.clientX, y: e.clientY };
      if (!antri) { antri = true; requestAnimationFrame(gelombang); }
    }, { passive: true });
    document.addEventListener("mouseleave", () => { kursor = { x: -9999, y: -9999 }; gelombang(); });
    }
  }

  // 3. Ticker teknologi di bawah hero, ngebut saat di-scroll
  const hero = document.querySelector(".hero");
  if (hero) {
    const m = document.createElement("div");
    m.className = "ticker";
    m.setAttribute("aria-hidden", "true");
    const baris = ["Java", "Android Studio", "Firebase", "SQLite", "UML", "ERD", "Flowchart"]
      .map((k) => "<span>" + k + "</span>").join("");
    m.innerHTML = '<div class="trek">' + baris + baris + baris + baris + "</div>";
    hero.after(m);
    const anim = m.firstChild.getAnimations()[0];
    if (anim) {
      let terakhir = scrollY, laju = 1, jalan = false;
      const tick = function () {
        laju += (1 - laju) * 0.06;
        anim.playbackRate = laju;
        if (laju > 1.01) requestAnimationFrame(tick);
        else { anim.playbackRate = 1; jalan = false; }
      };
      addEventListener("scroll", () => {
        laju = Math.min(1 + Math.abs(scrollY - terakhir) / 6, 8);
        terakhir = scrollY;
        if (!jalan) { jalan = true; requestAnimationFrame(tick); }
      }, { passive: true });
    }
  }

  // 4. Garis waktu tergambar mengikuti scroll
  const tl = document.querySelector(".timeline");
  if (tl) {
    const items = Array.from(tl.children);
    const garis = function () {
      const r = tl.getBoundingClientRect();
      const batas = innerHeight * 0.7;
      tl.style.setProperty("--p", Math.min(1, Math.max(0, (batas - r.top) / r.height)));
      items.forEach((li) => li.classList.toggle("sampai", li.getBoundingClientRect().top < batas));
    };
    addEventListener("scroll", garis, { passive: true });
    garis();
  }

  // 5. Kartu miring 3D dengan kilau, dan 6. tombol magnet
  if (adaMouse) {
    document.querySelectorAll(".card").forEach((k) => {
      k.addEventListener("pointermove", (e) => {
        const r = k.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        k.style.transform = "perspective(700px) rotateX(" + (0.5 - y) * 8 + "deg) rotateY(" + (x - 0.5) * 10 + "deg) translateY(-6px)";
        k.style.setProperty("--mx", x * 100 + "%");
        k.style.setProperty("--my", y * 100 + "%");
      });
      k.addEventListener("pointerleave", () => { k.style.transform = ""; });
    });

    document.querySelectorAll(".btn").forEach((b) => {
      let ox = 0, oy = 0;
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2 - ox);
        const dy = e.clientY - (r.top + r.height / 2 - oy);
        ox = dx * 0.25;
        oy = dy * 0.35;
        b.style.translate = ox + "px " + oy + "px";
      });
      b.addEventListener("pointerleave", () => { ox = oy = 0; b.style.translate = ""; });
    });
  }
})();
