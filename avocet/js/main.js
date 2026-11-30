(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Entrée du hero ---------- */
  const hero = $("main > section:first-of-type");
  if (hero) {
    const left = $(".lg\\:col-span-8", hero);
    if (left)
      Array.from(left.children).forEach((el, i) => {
        el.classList.add("hero-in");
        el.style.setProperty("--delay", 150 + i * 130 + "ms");
      });
    const card = $(".lg\\:col-span-4 > div", hero);
    if (card) {
      card.classList.add("hero-in");
      card.style.setProperty("--delay", "700ms");
      setTimeout(() => card.classList.add("floaty"), 1800);
    }
    const mainCta = $('a[href="#diagnostic"]', hero);
    if (mainCta) mainCta.classList.add("cta-halo", "shine");
  }
  const headerCta = $('header a[href="#diagnostic"]');
  if (headerCta) headerCta.classList.add("shine");
  const formBtn = $('#contactForm button[type="submit"]');
  if (formBtn) formBtn.classList.add("shine");

  /* ---------- 2. Apparition au défilement ---------- */
  const targets = [];
  const add = (sel, opts = {}) => {
    $$(sel).forEach((el, i) => {
      el.classList.add("reveal");
      if (opts.type) el.classList.add(opts.type);
      el.style.setProperty(
        "--delay",
        (opts.stagger ? (i % (opts.cols || 4)) * 110 : 0) + "ms",
      );
      targets.push(el);
    });
  };

  add("#qui-sommes-nous .lg\\:col-span-5", { type: "reveal-left" });
  add("#qui-sommes-nous .lg\\:col-span-7", { type: "reveal-right" });
  add("#qui-sommes-nous .lg\\:col-span-7 .grid > div", {
    stagger: true,
    cols: 3,
    type: "reveal-zoom",
  });
  add("#nos-domaines-qhse .text-center");
  add("#nos-domaines-qhse .grid > div", { stagger: true, cols: 4 });
  add("#services .flex.flex-col.md\\:flex-row");
  add("#services .grid > div", { stagger: true, cols: 3 });
  add("#methodologie .text-center");
  add("#methodologie .grid > div", {
    stagger: true,
    cols: 5,
    type: "reveal-zoom",
  });
  add("#secteurs .text-center");
  add("#secteurs .grid > div", { stagger: true, cols: 7, type: "reveal-zoom" });
  add(
    "section.bg-slate-50.border-t:not(#methodologie) .lg\\:col-span-6:first-child",
    { type: "reveal-left" },
  );
  add(
    "section.bg-slate-50.border-t:not(#methodologie) .lg\\:col-span-6:last-child",
    { type: "reveal-right" },
  );
  add("#diagnostic .lg\\:col-span-5", { type: "reveal-left" });
  add("#diagnostic .lg\\:col-span-7", { type: "reveal-right" });
  add("footer .grid > div", { stagger: true, cols: 4 });

  // Métriques flottantes
  add("section.relative.z-20 > div > div", { stagger: true, cols: 4 });

  // Barres de l'impact : démarrent à 0
  const bars = $$("section.bg-slate-50 .bg-slate-100.rounded-full > div");
  bars.forEach((b) => {
    b.dataset.w = b.style.width;
    if (!reduce) {
      b.style.width = "0";
      b.style.transition = "width 1.4s cubic-bezier(.22,1,.36,1) .2s";
    }
  });

  /* ---------- 3. Compteurs animés ---------- */
  const counters = $$("section.relative.z-20 .font-display")
    .map((el) => {
      const m = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
      return m ? { el, pre: m[1], end: +m[2], suf: m[3] } : null;
    })
    .filter(Boolean);

  const runCounter = ({ el, pre, end, suf }) => {
    if (reduce || end === 0) return;
    const dur = 1800,
      t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = pre + "0" + suf;
    requestAnimationFrame(tick);
  };

  /* ---------- Observer ---------- */
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          el.classList.add("is-visible");
          io.unobserve(el);
          // Rend la main à Tailwind (hover, etc.) une fois l'animation finie
          setTimeout(() => {
            el.classList.remove(
              "reveal",
              "reveal-left",
              "reveal-right",
              "reveal-zoom",
              "is-visible",
            );
            el.style.removeProperty("--delay");
          }, 1800);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
    );
    targets.forEach((t) => io.observe(t));

    const io2 = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io2.unobserve(e.target);
          if (e.target.dataset.counter !== undefined)
            runCounter(counters[+e.target.dataset.counter]);
          if (e.target.dataset.w) e.target.style.width = e.target.dataset.w;
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((c, i) => {
      c.el.dataset.counter = i;
      io2.observe(c.el);
    });
    bars.forEach((b) => io2.observe(b));
  }

  /* ---------- 4. Barre de progression + retour en haut + menu ---------- */
  const progress = document.createElement("div");
  progress.id = "scroll-progress";
  document.body.appendChild(progress);

  const topBtn = document.createElement("button");
  topBtn.id = "back-to-top";
  topBtn.setAttribute("aria-label", "Retour en haut");
  topBtn.innerHTML =
    '<span class="material-symbols-outlined">arrow_upward</span>';
  topBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
  document.body.appendChild(topBtn);

  const header = $("header");
  const navLinks = $$("header nav a");
  const sections = navLinks
    .map((a) => a.getAttribute("href"))
    .filter((h) => h && h.length > 1)
    .map((h) => $(h))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    topBtn.classList.toggle("is-shown", y > 600);
    if (header) header.classList.toggle("is-scrolled", y > 10);

    let current = null;
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= 140) current = s.id;
    });
    navLinks.forEach((a) =>
      a.classList.toggle(
        "is-active",
        current && a.getAttribute("href") === "#" + current,
      ),
    );
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 5. Formulaire : message de confirmation ---------- */
  const form = $("#contactForm");
  const successMsg = $("#formSuccess");
  if (form && successMsg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      successMsg.classList.remove("hidden");
      form.reset();
      setTimeout(() => successMsg.classList.add("hidden"), 6000);
    });
  }
})();
