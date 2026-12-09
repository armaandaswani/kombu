// Kombú public site. Serves "/" (para consumo próprio), "/revenda" (para revenda) and "/legal".
// Replaces public.js. The data layer is carried over unchanged in behaviour: content still comes
// from the admin through /api/public-state (flavour order, visibility, texts and images, partners,
// WhatsApp, announcement), and both forms still post to /api/lead.
(() => {
  "use strict";

  const page = document.body.dataset.page || "consumer";
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = motionPreference.matches;
  let motionPaused = false;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!reduceMotion) document.documentElement.classList.add("js-motion");
  motionPreference.addEventListener("change", (event) => {
    reduceMotion = event.matches;
    document.documentElement.classList.toggle("js-motion", !reduceMotion);
    window.dispatchEvent(new Event("kombu-motion"));
  });

  const ADMIN_EMAIL = "armaandaswani@icloud.com";
  const DEFAULT_WHATSAPP = "5592992097165";
  const OFFICIAL_MAP_URL = "https://www.google.com/maps/d/viewer?mid=1Zn4OECfeuJkhDkCj6noQKZDeLgOUbn8";

  // ------------------------------------------------------------ flavours
  // Base catalogue. The admin can override order, visibility, family, texts, ingredients and image
  // for each of these, and add new flavours of its own.
  const FLAVORS = [
    { slug: "maracuja", name: "Maracujá", imageKey: "maracuja", profile: "Frutados", ingredients: ["Maracujá"], angle: "Tropical, ácida e refrescante.", description: "Polpa de maracujá de verdade, com as sementes." },
    { slug: "frutas-vermelhas", name: "Frutas Vermelhas", imageKey: "frutasVermelhas", profile: "Frutados", ingredients: ["Morango", "blueberry", "cranberry"], angle: "Frutada, vibrante e equilibrada.", description: "Morango, blueberry e cranberry num perfil frutado e levemente ácido." },
    { slug: "hibisco-anis-estrelado", name: "Hibisco & Anis Estrelado", imageKey: "hibisco", profile: "Florais", ingredients: ["Hibisco", "anis estrelado"], angle: "Floral, acidulada e aromática.", description: "O hibisco traz a cor e a acidez. O anis estrelado, o perfume." },
    { slug: "flor-fada-azul-blueberry", name: "Flor Fada Azul & Blueberry", imageKey: "mirtilo", profile: "Florais", ingredients: ["Flor fada azul", "blueberry"], angle: "Floral e frutada.", description: "A cor vem da flor e da fruta. Nenhum corante." },
    { slug: "maca-canela", name: "Maçã & Canela", imageKey: "macaCanela", profile: "Especiados", ingredients: ["Maçã", "canela em pau"], angle: "Aconchegante, frutada e especiada.", description: "Maçã e canela em pau em uma combinação frutada e especiada." },
    { slug: "pera-alecrim", name: "Pêra & Alecrim", imageKey: "peraAlecrim", profile: "Herbais", ingredients: ["Pêra", "alecrim"], angle: "Delicada, herbal e aromática.", description: "O frescor da pêra com o aroma do alecrim." },
    { slug: "imunidade", name: "Imunidade", imageKey: "imunidade", profile: "Cítricos", ingredients: ["Limão", "gengibre", "cúrcuma"], angle: "Cítrica, picante e terrosa.", description: "Limão, gengibre e cúrcuma: cítrica, com a picância do gengibre." },
    { slug: "rosas-cardamomo", name: "Rosas & Cardamomo", imageKey: "rosasCardamomo", profile: "Florais", ingredients: ["Rosas", "cardamomo"], angle: "Floral e levemente especiada.", description: "Pétalas de rosa e o toque especiado do cardamomo." },
    { slug: "lavanda-limao", name: "Lavanda & Limão", imageKey: "lavandaLimao", profile: "Cítricos", ingredients: ["Lavanda", "limão"], angle: "Cítrica à frente, floral no fim.", description: "O limão abre. A lavanda fica." },
    { slug: "jasmim-manga", name: "Manga & Jasmim", imageKey: "jasmimManga", profile: "Frutados", ingredients: ["Manga", "jasmim"], angle: "Tropical, perfumada e floral.", description: "Manga madura com o perfume do jasmim." },
    { slug: "goiaba", name: "Goiaba", imageKey: "goiaba", profile: "Frutados", ingredients: ["Goiaba"], angle: "Tropical e naturalmente frutada.", description: "Goiaba de verdade, suave e refrescante." },
    { slug: "uva", name: "Uva", imageKey: "uva", profile: "Frutados", ingredients: ["Uva"], angle: "Frutada, encorpada e refrescante.", description: "Uva de verdade, encorpada e refrescante." },
  ];

  // Each bottle's label colour, tuned for a full-screen background (same values as the Instagram
  // posts, so the feed and the site read as one brand). "light" = cream type on a deep ground.
  const COLORS = {
    "uva": ["#4A2352", "light"], "goiaba": ["#D9535F", "light"], "maracuja": ["#EDB43E", "dark"],
    "rosas-cardamomo": ["#E3889E", "dark"], "pera-alecrim": ["#C2D371", "dark"], "hibisco-anis-estrelado": ["#D63E79", "light"],
    "lavanda-limao": ["#8277AE", "light"], "frutas-vermelhas": ["#7A1A2B", "light"], "imunidade": ["#CF6526", "light"],
    "flor-fada-azul-blueberry": ["#3A2147", "light"], "jasmim-manga": ["#F2C46E", "dark"], "maca-canela": ["#A9351F", "light"],
  };
  const MODES = {
    light: { fg: "#FFF7ED", fg2: "rgba(255,247,237,.8)", acc: "#F4D58D" },
    dark: { fg: "#1C2418", fg2: "rgba(28,36,24,.74)", acc: "#2D4B28" },
  };

  // The photos uploaded through the admin before this redesign are ~1.1 MB PNGs; twelve of them
  // would put 13 MB on a phone. The same photos ship here as ~140 KB WebP. A known upload is served
  // from the bundled copy; anything uploaded later is used as-is, so the admin stays in control.
  const KNOWN_UPLOADS = [
    "flavor/flor-fada-azul-blueberry/1783052090837-14.png", "flavor/frutas-vermelhas/1783052071258-12.png",
    "flavor/goiaba/1783052434858-6.png", "flavor/hibisco-anis-estrelado/1783052081529-10.png",
    "flavor/imunidade/1783052361703-13.png", "flavor/jasmim-manga/1783052410423-15.png",
    "flavor/lavanda-limao/1783052397710-11.png", "flavor/maca-canela/1783052100339-16.png",
    "flavor/maracuja/1783052064398-7.png", "flavor/pera-alecrim/1783052204845-9.png",
    "flavor/rosas-cardamomo/1783052376051-8.png", "flavor/uva/1783052460721-5.png",
    "image/frutasvermelhas/1783052001519-12.png", "image/herobottle/1783051786100-11.png",
    "image/hibisco/1783052039306-10.png", "image/imunidade/1783051813870-13.png",
    "image/macacanela/1783051823665-16.png", "image/maracuja/1783051805979-7.png",
    "image/mirtilo/1783052008038-14.png", "image/peraalecrim/1783051938726-9.png",
    "image/rosascardamomo/1783052015640-8.png",
  ];
  const bundled = (slug) => (COLORS[slug] ? `/assets/bottles/${slug}.webp` : "");

  // ------------------------------------------------------------ helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (value) => String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");

  const ICONS = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10l-1.2 15.2a2 2 0 0 1-2 1.8h-3.6a2 2 0 0 1-2-1.8z"/><path d="M7.5 9h9"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>',
  };

  // ------------------------------------------------------------ admin content
  let cloud = {};
  async function loadState() {
    try {
      const response = await fetch("/api/public-state", { credentials: "same-origin" });
      if (!response.ok) return;
      const payload = await response.json();
      if (payload.state) cloud = payload.state;
    } catch {
      cloud = {};
    }
  }
  const cms = () => cloud.cms || {};

  function whatsappNumber() {
    const digits = String(cms().whatsapp || "").replace(/\D/g, "");
    if (digits.length >= 12) return digits;
    if (digits.length >= 10) return `55${digits}`;
    return DEFAULT_WHATSAPP;
  }
  const whatsappUrl = (message) => `https://api.whatsapp.com/send?phone=${whatsappNumber()}&text=${encodeURIComponent(message)}`;

  function cmsImage(key) {
    return cms().images?.find((item) => item.key === key)?.url?.trim() || "";
  }
  function resolveBottle(slug, url) {
    const clean = String(url || "").trim();
    // The admin's own defaults point at 150px thumbnails in assets/menu-bottles/; on a full-screen
    // stage those would show blurred, so they count as "no custom image" too.
    const isDefault = !clean || clean.includes("menu-bottles/") || KNOWN_UPLOADS.some((path) => clean.endsWith(path));
    if (!isDefault) return clean;
    return bundled(slug) || clean;
  }

  function flavorOverrides() {
    const saved = Array.isArray(cms().flavors) ? cms().flavors : [];
    return new Map(saved.filter((item) => item && item.slug).map((item) => [item.slug, item]));
  }

  function mergedFlavors() {
    const overrides = flavorOverrides();
    const base = FLAVORS.map((flavor, index) => {
      const o = overrides.get(flavor.slug) || {};
      overrides.delete(flavor.slug);
      const ingredients = o.ingredients ? String(o.ingredients).split(",").map((s) => s.trim()).filter(Boolean) : flavor.ingredients;
      return {
        ...flavor,
        profile: o.profile || flavor.profile,
        order: Number.isFinite(Number(o.order)) ? Number(o.order) : index + 1,
        visible: o.visible !== false,
        angle: String(o.angle || "").trim() || flavor.angle,
        description: String(o.description || "").trim() || flavor.description,
        ingredients,
        image: resolveBottle(flavor.slug, o.imageUrl || cmsImage(flavor.imageKey)),
      };
    });
    // Flavours created in the admin that are not in the base catalogue.
    const custom = [...overrides.values()].map((o, index) => ({
      slug: o.slug,
      name: o.name || o.slug,
      profile: o.profile || "Frutados",
      order: Number.isFinite(Number(o.order)) ? Number(o.order) : FLAVORS.length + index + 1,
      visible: o.visible !== false,
      angle: o.angle || "",
      description: o.description || o.angle || "",
      ingredients: String(o.ingredients || "").split(",").map((s) => s.trim()).filter(Boolean),
      image: String(o.imageUrl || "").trim(),
      color: o.color,
    }));
    return [...base, ...custom]
      .map((flavor) => ({ ...flavor,
        ingredients: flavor.ingredients.filter((item) => !/ch[áa]\s+(verde|fermentado)/i.test(item)),
        description: /ch[áa]\s+verde/i.test(flavor.description) ? FLAVORS.find((item) => item.slug === flavor.slug)?.description || "Frutas, flores e especiarias em uma combinação natural." : flavor.description,
      }))
      .filter((flavor) => flavor.visible && flavor.image)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  }

  function palette(flavor) {
    const [bg, mode] = COLORS[flavor.slug] || [flavor.color || "#2D4B28", "light"];
    return { bg, ...MODES[mode] };
  }

  // ------------------------------------------------------------ partners
  // Partner flavour lists are typed by hand in the admin ("Maçã c/Canela", "Mirtilo c/Flor
  // Borboleta Azul"...). Mapped back onto the canonical names; unplaceable text is shown as typed.
  function tokens(value) {
    return String(value || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/\bc\//g, " ").replace(/[^a-z0-9]+/g, " ").split(" ")
      .filter((w) => w.length > 2 && !["com", "e", "de", "da", "do"].includes(w));
  }
  function canonicalFlavorName(value) {
    const typed = tokens(value);
    if (!typed.length) return String(value || "").trim();
    let best = null;
    let bestScore = 0;
    FLAVORS.forEach((flavor) => {
      const known = tokens(flavor.name);
      const score = known.filter((w) => typed.includes(w)).length / known.length;
      if (score > bestScore) { bestScore = score; best = flavor.name; }
    });
    return bestScore >= 0.5 ? best : String(value || "").trim();
  }

  // Solar Café Regional is an active partner, but the owner's last choice of where to send people
  // (2026-10-24). It is listed after everyone else rather than hidden.
  const LISTED_LAST = [/solar\s*caf/i];

  function partners() {
    const list = (cloud.partners || []).map((p, index) => ({
      index,
      name: p.name || "",
      neighborhood: p.neighborhood || "",
      address: p.address || "",
      city: p.city || "Manaus",
      hours: p.hours || "",
      whatsapp: String(p.whatsapp || "").replace(/\D/g, ""),
      instagram: String(p.instagram || "").trim(),
      flavors: [...new Set(String(p.flavors || "").split(",").map((s) => canonicalFlavorName(s.trim())).filter(Boolean))],
    })).filter((p) => p.name);
    const rank = (p) => (LISTED_LAST.some((re) => re.test(p.name)) ? 1 : 0);
    return list.sort((a, b) => rank(a) - rank(b) || a.index - b.index);
  }

  const instagramUrl = (handle) => `https://www.instagram.com/${encodeURIComponent(handle.replace(/^@/, ""))}/`;
  const routeUrl = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address || p.neighborhood, p.city].filter(Boolean).join(", "))}`;

  // ------------------------------------------------------------ announcement
  function renderAnnouncement() {
    const text = String(cms().announcement || "").trim();
    if (!text) return;
    const bar = document.createElement("div");
    bar.className = "announce";
    bar.textContent = text;
    document.body.prepend(bar);
  }

  // ------------------------------------------------------------ hero (consumer)
  function initHero(flavors) {
    const stage = $("#heroStage");
    if (!stage || !flavors.length) return;
    const holder = $(".hero-bottle", stage);
    const dots = $(".hero-dots", stage.parentElement) || $(".hero-dots");
    const nowName = $("#heroNow");
    const sub = $("#heroSub");
    const lead = $("#heroLead");
    if (sub) sub.textContent = "Kombucha Artesanal da Amazônia";
    if (lead) lead.textContent = "Feita em Manaus, com frutas, flores e especiarias";

    holder.innerHTML = flavors.map((f, i) => `<img src="${esc(f.image)}" alt="Garrafa Kombú ${esc(f.name)}" width="533" height="1600" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join("");
    dots.innerHTML = flavors.map((f, i) => `<button type="button" aria-label="Ver ${esc(f.name)}" aria-pressed="${i === 0}" data-i="${i}"></button>`).join("");
    const imgs = $$("img", holder);
    let current = -1;
    let timer = null;
    let pausedUntil = 0;

    function show(i) {
      if (i === current) return;
      current = (i + flavors.length) % flavors.length;
      imgs.forEach((img, n) => img.classList.toggle("is-on", n === current));
      $$("button", dots).forEach((b, n) => b.setAttribute("aria-pressed", String(n === current)));
      stage.style.setProperty("--glow", palette(flavors[current]).bg);
      if (nowName) nowName.textContent = flavors[current].name;
    }
    show(0);
    initHeroDepth(stage);
    // The visitor can browse the flavours here too: dots, arrows, a tap on the bottle, or a swipe.
    // Any of them pauses the rotation for a while so it doesn't move on under the visitor's finger.
    const pick = (i) => { show(i); pausedUntil = Date.now() + 9000; };
    // A pointer resting on the bottles holds the rotation, so it never changes under the cursor.
    stage.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") pausedUntil = Infinity; });
    stage.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") pausedUntil = Date.now() + 1500; });
    dots.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-i]");
      if (button) pick(Number(button.dataset.i));
    });
    $(".hero-arrow.prev", stage)?.addEventListener("click", () => pick(current - 1));
    $(".hero-arrow.next", stage)?.addEventListener("click", () => pick(current + 1));
    holder.addEventListener("click", () => pick(current + 1));
    let touchX = null;
    holder.addEventListener("touchstart", (event) => { touchX = event.touches[0].clientX; }, { passive: true });
    holder.addEventListener("touchend", (event) => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) pick(current + (dx < 0 ? 1 : -1));
    });
    const pause = $(".hero-pause", stage);
    pause?.addEventListener("click", () => {
      motionPaused = !motionPaused;
      document.documentElement.classList.toggle("motion-paused", motionPaused);
      pause.setAttribute("aria-pressed", String(motionPaused));
      pause.setAttribute("aria-label", motionPaused ? "Retomar animações" : "Pausar animações");
      pause.textContent = motionPaused ? "Retomar" : "Pausar";
      window.dispatchEvent(new Event("kombu-motion"));
    });
    if (reduceMotion) { if (pause) pause.hidden = true; return; }
    const tick = () => { if (Date.now() > pausedUntil && !document.hidden && !motionPaused && !reduceMotion) show(current + 1); };
    const visible = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(tick, 2700);
    });
    visible.observe(stage);

    if (finePointer) {
      stage.addEventListener("pointermove", (event) => {
        const r = stage.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - 0.5;
        const y = (event.clientY - r.top) / r.height - 0.5;
        if (motionPaused || reduceMotion) return;
        stage.style.setProperty("--pointer-x", `${x * 8}deg`);
        stage.style.setProperty("--pointer-y", `${-y * 5}deg`);
      });
      const resetPointer = () => {
        stage.style.setProperty("--pointer-x", "0deg");
        stage.style.setProperty("--pointer-y", "0deg");
      };
      stage.addEventListener("pointerleave", resetPointer);
      window.addEventListener("kombu-motion", resetPointer);
    }
    initBubbles(stage);
  }

  // Scroll Craft's independent depth planes, scoped to the existing photography.
  // Event-driven rather than a permanent animation loop; controls and copy stay anchored.
  function initHeroDepth(stage) {
    if (reduceMotion) return;
    const hero = stage.closest(".hero");
    let queued = false;
    const update = () => {
      queued = false;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const p = Math.max(0, Math.min(1, -rect.top / rect.height));
      const travel = motionPaused || reduceMotion ? 0 : p * (innerWidth <= 760 ? 20 : 70);
      stage.style.setProperty("--hero-depth", `${travel.toFixed(2)}px`);
    };
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("kombu-motion", schedule);
    update();
  }

  // Natural carbonation is one of the things that sets Kombú apart, so the hero shows it: small
  // bubbles rising behind the bottle. Paused off-screen, in background tabs and for reduced motion.
  function initBubbles(stage) {
    const canvas = $(".bubbles", stage);
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, running = false, raf = 0, visible = false;
    const bubbles = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return {
        x: w * (0.18 + Math.random() * 0.64),
        y: initial ? Math.random() * h : h + 10,
        r: 1.6 + Math.random() * 5.2,
        v: 0.25 + Math.random() * 0.7,
        p: Math.random() * Math.PI * 2,
        a: 0.18 + Math.random() * 0.32,
      };
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const b of bubbles) {
        b.y -= b.v; b.p += 0.025;
        const x = b.x + Math.sin(b.p) * 6;
        if (b.y < -12) Object.assign(b, spawn(false));
        ctx.beginPath();
        ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,247,237,${b.a})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${b.a * 0.9})`;
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !document.hidden && !motionPaused && !reduceMotion) { running = true; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    for (let i = 0; i < 30; i++) bubbles.push(spawn(true));
    window.addEventListener("resize", size, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(stage);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    window.addEventListener("kombu-motion", () => motionPaused || reduceMotion ? stop() : start());
  }

  // ------------------------------------------------------------ marquee
  function initMarquee(flavors) {
    const track = $(".marquee-track");
    if (!track) return;
    const words = [...new Set(flavors.flatMap((f) => f.ingredients.map((i) => i.toLowerCase())))].filter((w) => w !== "chá fermentado");
    const run = words.map((w) => `<span>${esc(w)}</span>`).join("");
    track.innerHTML = run + run; // twice, so the -50% loop joins cleanly
  }

  // ------------------------------------------------------------ flavour walk
  function initWalk(flavors) {
    const walk = $(".walk");
    if (!walk || !flavors.length) return;
    const stage = $(".walk-stage", walk);
    const steps = $(".walk-steps", walk);
    const bottle = $(".walk-bottle", walk);
    const rail = $(".walk-rail", walk);
    const srList = $("#flavorList");
    steps.innerHTML = flavors.map((f, i) => `<div class="walk-step" id="sabor-${esc(f.slug)}" data-i="${i}" aria-hidden="true"></div>`).join("");
    // Same files as the hero, so they are usually cached by the time the visitor gets here.
    bottle.innerHTML = flavors.map((f) => `<img src="${esc(f.image)}" alt="" width="533" height="1600" decoding="async">`).join("");
    rail.innerHTML = flavors.map((f, i) => `<button type="button" style="--sw:${palette(f).bg}" aria-label="Ver sabor ${esc(f.name)}" title="${esc(f.name)}" aria-controls="flavorStage" data-i="${i}"></button>`).join("");
    stage.id = "flavorStage";
    rail.setAttribute("aria-label", "Escolher sabor");
    $$("img", bottle).forEach((img) => { img.draggable = false; });
    if (srList) srList.innerHTML = flavors.map((f) => `<li>${esc(f.name)}: ${esc(f.angle)} ${esc(f.ingredients.join(", "))}.</li>`).join("");
    const imgs = $$("img", bottle);
    const stepEls = $$(".walk-step", steps);
    let current = -1;
    let copyAnimations = [];
    const copyLines = $$(".walk-name, .walk-angle, .walk-desc, .walk-ing", stage);

    function show(i) {
      if (i === current || i < 0 || i >= flavors.length) return;
      const direction = current < 0 || i > current ? 1 : -1;
      const animate = current >= 0 && !reduceMotion && !motionPaused;
      current = i;
      const f = flavors[i];
      const c = palette(f);
      // A light/dark ink change cuts the ground with it, so white copy never
      // waits over the previous yellow scene while a background fade catches up.
      stage.classList.toggle("walk-cut", stage.style.getPropertyValue("--sfg") !== c.fg);
      stage.style.setProperty("--c", c.bg);
      stage.style.setProperty("--sfg", c.fg);
      stage.style.setProperty("--sfg2", c.fg2);
      stage.style.setProperty("--acc", c.acc);
      stage.style.setProperty("--p", (i + 1) / flavors.length);
      stage.style.setProperty("--walk-direction", direction);
      $(".walk-count", stage).textContent = `${String(i + 1).padStart(2, "0")} / ${String(flavors.length).padStart(2, "0")}`;
      $(".walk-family", stage).textContent = f.profile;
      $(".walk-name", stage).textContent = f.name;
      $(".walk-angle", stage).textContent = f.angle;
      $(".walk-desc", stage).textContent = f.description;
      $(".walk-ing", stage).innerHTML = f.ingredients.map((x) => `<li>${esc(x)}</li>`).join("");
      imgs.forEach((img, n) => img.classList.toggle("is-on", n === i));
      $$("button", rail).forEach((b, n) => b.setAttribute("aria-current", String(n === i)));
      copyAnimations.forEach((animation) => animation.cancel());
      copyAnimations = animate ? copyLines.map((el, n) => el.animate([
        { opacity: .65, transform: `translateY(${direction * 10}px)` },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 300, delay: n * 25, easing: "cubic-bezier(.22,1,.36,1)" })) : [];
    }
    show(0);

    // Cache all marker geometry on layout changes. A scroll frame reads only the scene rect,
    // then writes selection/depth, avoiding twelve layout reads interleaved with style writes.
    let metrics = [];
    const measure = () => {
      const top = walk.getBoundingClientRect().top;
      metrics = stepEls.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top - top, height: r.height };
      });
    };
    let queued = false;
    function sync() {
      queued = false;
      const box = walk.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const mid = window.innerHeight / 2 - box.top;
      for (let n = 0; n < metrics.length; n++) {
        const r = metrics[n];
        if (r.top <= mid && r.top + r.height > mid) {
          const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
          const depth = reduceMotion || motionPaused ? 0 : (p - .5) * (innerWidth <= 900 ? 12 : 32);
          stage.style.setProperty("--walk-depth", `${depth.toFixed(2)}px`);
          show(n);
          return;
        }
      }
    }
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    const layout = () => { measure(); onScroll(); };
    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("kombu-motion", () => {
      if (motionPaused || reduceMotion) copyAnimations.forEach((animation) => animation.cancel());
      stage.style.setProperty("--walk-depth", "0px");
      onScroll();
    });
    new ResizeObserver(layout).observe(walk);
    measure();
    sync();

    rail.addEventListener("click", (event) => {
      const b = event.target.closest("button[data-i]");
      if (b) goToStep(Number(b.dataset.i));
    });
    function goToStep(i) {
      i = Math.max(0, Math.min(flavors.length - 1, i));
      const el = stepEls[i];
      if (!el) return;
      const start = walk.getBoundingClientRect().top + window.scrollY;
      const centered = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 + 2;
      const top = Math.max(start, Math.min(start + walk.offsetHeight - window.innerHeight, centered));
      // Move the scroll position immediately: animating past all intervening
      // steps made a dot selection cycle through flavours before settling.
      const previous = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top, behavior: "auto" });
      document.documentElement.style.scrollBehavior = previous;
      show(i);
    }
    rail.addEventListener("keydown", (event) => {
      const button = event.target.closest("button[data-i]");
      if (!button) return;
      const i = Number(button.dataset.i);
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: flavors.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = Math.max(0, Math.min(flavors.length - 1, next));
      goToStep(target);
      rail.querySelector(`button[data-i="${target}"]`).focus({ preventScroll: true });
    });
    // Horizontal touch swipes browse flavours; vertical gestures retain normal
    // page scrolling. Desktop visitors can drag the bottle in either direction.
    let gesture = null;
    stage.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest("a, button, input, select, textarea")) return;
      if (event.pointerType === "mouse" && !event.target.closest(".walk-bottle")) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      stage.setPointerCapture(event.pointerId);
      bottle.classList.add("is-dragging");
    });
    stage.addEventListener("pointerup", (event) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = null;
      bottle.classList.remove("is-dragging");
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) goToStep(current + (dx < 0 ? 1 : -1));
    });
    const cancelGesture = () => { gesture = null; bottle.classList.remove("is-dragging"); };
    stage.addEventListener("pointercancel", cancelGesture);
    stage.addEventListener("lostpointercapture", cancelGesture);
    // Old links like /#sabor-maracuja still land on that flavour.
    const fromHash = () => {
      if (!location.hash.startsWith("#sabor-")) return;
      const i = flavors.findIndex((f) => `#sabor-${f.slug}` === location.hash);
      if (i >= 0) setTimeout(() => goToStep(i), 60);
    };
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  // ------------------------------------------------------------ partners (consumer)
  function initPartners() {
    const grid = $("#partnerGrid");
    if (!grid) return;
    const filters = $("#partnerFilters");
    const list = partners();
    let bairro = "todos";
    const names = $("#buyPartners");
    if (names) names.innerHTML = list.map((p) => `<li>${esc(p.name)}</li>`).join("");

    if (!list.length) {
      grid.innerHTML = `<div class="partner-empty"><h3>Os pontos de venda estão no mapa.</h3><p class="lead" style="margin:12px auto 22px">Abra o mapa oficial para ver onde encontrar Kombú gelada.</p><a class="btn btn-dark" href="${esc(cms().officialMapUrl || OFFICIAL_MAP_URL)}" target="_blank" rel="noreferrer">${ICONS.pin}Abrir mapa</a></div>`;
      return;
    }
    const bairros = [...new Set(list.map((p) => p.neighborhood).filter(Boolean))];
    if (filters && bairros.length > 1) {
      filters.innerHTML = ["todos", ...bairros].map((b) => `<button class="chip" type="button" data-b="${esc(b)}" aria-pressed="${b === "todos"}">${b === "todos" ? "Todos os bairros" : esc(b)}</button>`).join("");
      filters.addEventListener("click", (event) => {
        const chip = event.target.closest("[data-b]");
        if (!chip) return;
        bairro = chip.dataset.b;
        $$("[data-b]", filters).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        draw();
      });
    }
    function draw() {
      const shown = list.filter((p) => bairro === "todos" || p.neighborhood === bairro);
      grid.innerHTML = shown.map((p, i) => `
        <article class="partner" data-reveal style="--i:${i % 3}">
          <span class="kind">${esc(p.neighborhood || p.city)}</span>
          <h3>${esc(p.name)}</h3>
          <dl>
            ${p.address ? `<div>${ICONS.pin}<dd>${esc(p.address)}</dd></div>` : ""}
            ${p.hours ? `<div>${ICONS.clock}<dd>${esc(p.hours)}</dd></div>` : ""}
            ${p.flavors.length ? `<div class="flv">${ICONS.glass}<dd><details><summary>Sabores disponíveis</summary><p>${esc(p.flavors.join(", "))}</p></details></dd></div>` : ""}
            ${p.instagram ? `<div>${ICONS.ig}<dd><a href="${esc(instagramUrl(p.instagram))}" target="_blank" rel="noreferrer">${esc(p.instagram.startsWith("@") ? p.instagram : "@" + p.instagram)}</a></dd></div>` : ""}
          </dl>
          <div class="actions">
            <a class="btn btn-dark" href="${esc(routeUrl(p))}" target="_blank" rel="noreferrer">${ICONS.route}Ver rota</a>
            ${p.whatsapp ? `<a class="btn btn-ghost" href="https://api.whatsapp.com/send?phone=${esc(p.whatsapp)}" target="_blank" rel="noreferrer">${ICONS.chat}WhatsApp</a>` : ""}
          </div>
        </article>`).join("");
      observeReveals(grid);
    }
    draw();
  }

  // ------------------------------------------------------------ revenda
  function initRevenda(flavors) {
    const fan = $("#fan");
    if (fan) {
      const pick = ["goiaba", "maracuja", "uva", "pera-alecrim", "hibisco-anis-estrelado"]
        .map((slug) => flavors.find((f) => f.slug === slug)).filter(Boolean);
      const chosen = pick.length >= 3 ? pick : flavors.slice(0, 5);
      fan.innerHTML = chosen.map((f) => `<img src="${esc(f.image)}" alt="Garrafa Kombú ${esc(f.name)}" width="533" height="1600" decoding="async">`).join("");
    }
    const proof = $("#proofNames");
    if (proof) {
      const names = partners().map((p) => p.name);
      if (names.length) proof.innerHTML = names.map((n) => `<b>${esc(n)}</b>`).join("");
      else proof.closest(".proof")?.remove();
    }
    const count = $("#flavorCount");
    if (count) count.textContent = String(flavors.length);
  }

  // Referral codes are captured for the current browsing session. The backend
  // treats them as unverified labels; payment pricing must use an approved code table.
  const REFERRAL_KEY = "kombuReferral";
  function referralCode(value) {
    const code = String(value || "").trim().toUpperCase();
    return /^[A-Z0-9_-]{1,40}$/.test(code) ? code : "";
  }
  function initReferrals() {
    const query = new URLSearchParams(location.search);
    const supplied = query.get("cupom") || query.get("ref");
    let code = referralCode(supplied);
    try {
      if (supplied !== null) sessionStorage.setItem(REFERRAL_KEY, code);
      else code = referralCode(sessionStorage.getItem(REFERRAL_KEY));
    } catch { /* The form still works when storage is disabled. */ }
    $$("input[name='couponCode']").forEach((input) => {
      input.value = code;
      input.addEventListener("change", () => {
        input.value = referralCode(input.value);
        try { sessionStorage.setItem(REFERRAL_KEY, input.value); } catch { /* optional */ }
      });
    });
  }

  function initResellerCatalog(flavors) {
    const container = $("#resellerFlavors");
    if (!container) return;
    const filter = $("#resellerFlavorFamily");
    const render = () => {
      const family = filter?.value || "Todas";
      const visible = flavors.filter((flavor) => family === "Todas" || flavor.profile === family);
      container.innerHTML = visible.map((flavor) => `<article class="trade-flavor"><figure><img src="${esc(flavor.image)}" alt="Garrafa de Kombú ${esc(flavor.name)}" loading="lazy" width="320" height="480"></figure><div><h3>${esc(flavor.name)}</h3><p>${esc(flavor.ingredients.join(" · "))}</p></div></article>`).join("") || '<p class="trade-empty">Nenhum sabor nesta seleção. Veja as outras famílias.</p>';
      const count = $("#resellerFlavorCount");
      if (count) count.textContent = `${visible.length} ${visible.length === 1 ? "sabor" : "sabores"}`;
    };
    filter?.addEventListener("change", render);
    render();
  }

  // ------------------------------------------------------------ forms → /api/lead
  function normalizeLead(data, type) {
    return {
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      status: "novo",
      source: type === "parceria" ? "site-parcerias" : type === "criador" ? "site-criadores" : page === "revenda" ? "site-revenda" : page === "tasting" ? "site-kits" : "site-publico",
      name: data.nome || "",
      business: data.negocio || "",
      businessType: data.tipo || "",
      location: data.bairro || "",
      whatsapp: data.whatsapp || "",
      instagram: data.instagram || "",
      profileType: data.perfilTipo || "",
      email: data.email || "",
      audiences: Array.isArray(data.publicos) ? data.publicos : data.publicos ? [data.publicos] : [],
      discoverySource: data.origem || "",
      discoveryOther: data.origem === "Outro" ? data.origemOutro || "" : "",
      message: type === "criador" ? [
        data.perfilTipo ? `Tipo de perfil: ${data.perfilTipo}` : "",
        data.email ? `E-mail: ${data.email}` : "",
        data.plataforma ? `Rede principal: ${data.plataforma}` : "",
        data.seguidores !== undefined && data.seguidores !== "" ? `Seguidores ou inscritos: ${data.seguidores}` : "",
        data.perfilUrl ? `Link do perfil: ${data.perfilUrl}` : "",
        data.outrasRedes ? `Outras redes: ${data.outrasRedes}` : "",
        data.tema ? `Assuntos centrais: ${data.tema}` : "",
        data.formato ? `Formato principal: ${data.formato}` : "",
        data.publico ? `Público: ${data.publico}` : "",
        data.parcerias ? `Parcerias anteriores: ${data.parcerias}` : "",
        data.presencial ? `Ações presenciais: ${data.presencial}` : "",
        data.mensagem ? `Proposta de parceria: ${data.mensagem}` : "",
      ].filter(Boolean).join("\n\n") : data.mensagem || "",
      couponCode: referralCode(data.couponCode),
      emailTo: ADMIN_EMAIL,
      createdAt: new Date().toISOString(),
    };
  }

  function serializeLeadForm(form) {
    const data = {};
    for (const [key, value] of new FormData(form).entries()) {
      if (typeof value !== "string") continue;
      if (key === "publicos") (data.publicos ||= []).push(value);
      else data[key] = value;
    }
    return data;
  }

  function initDiscoveryField(form) {
    const origin = $('[name="origem"]', form);
    const container = $('[data-origin-other]', form);
    const input = $('[name="origemOutro"]', form);
    if (!origin || !container || !input) return () => {};
    const sync = () => {
      const other = origin.value === "Outro";
      container.hidden = !other;
      input.required = other;
      input.disabled = !other;
      if (!other) { input.value = ""; input.setCustomValidity(""); }
    };
    origin.addEventListener("change", sync);
    sync();
    return sync;
  }

  function initForm(form, type, success) {
    if (!form) return;
    const status = $(".form-status", form);
    const syncDiscovery = initDiscoveryField(form);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (form.dataset.busy === "1" || !form.reportValidity()) return;
      form.dataset.busy = "1";
      const button = $('button[type="submit"]', form);
      const label = button.innerHTML;
      button.disabled = true;
      button.textContent = "Enviando…";
      status.hidden = true;
      const data = serializeLeadForm(form);
      if (form.dataset.prefix) data.mensagem = `${form.dataset.prefix} ${data.mensagem || ""}`.trim();
      try {
        const response = await fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lead: normalizeLead(data, type) }),
        });
        const payload = await response.json().catch(() => ({}));
        // Persistence is the acknowledgement. Notification delivery may fail
        // after the CRM save; prompting another submission would duplicate it.
        if (payload.persisted !== true) throw new Error("not saved");
        status.dataset.state = "ok";
        status.textContent = success;
        form.reset();
        syncDiscovery();
        initReferrals();
      } catch {
        status.dataset.state = "error";
        status.textContent = "Não foi possível enviar agora. Seus dados continuam aqui; tente de novo em instantes ou chame no WhatsApp.";
      } finally {
        status.hidden = false;
        form.dataset.busy = "0";
        button.disabled = false;
        button.innerHTML = label;
      }
    });
  }

  // ------------------------------------------------------------ chrome & motion
  function initHeader() {
    const header = $(".site-header");
    if (!header) return;
    // Light pages declare their initial header style in the markup. Preserve
    // it when scrolling instead of resetting it based on a page-name list.
    const solidAtTop = header.classList.contains("is-solid");
    const toggle = $(".menu-btn", header);
    const nav = $(".nav", header);
    if (nav && toggle) {
      nav.id ||= "primary-navigation";
      toggle.setAttribute("aria-controls", nav.id);
    }
    let previousOverflow = "";
    function setMenu(open, returnFocus = false) {
      const wasOpen = header.classList.contains("menu-open");
      if (open && !wasOpen) previousOverflow = document.body.style.overflow;
      header.classList.toggle("menu-open", open);
      toggle?.setAttribute("aria-expanded", String(open));
      if (open) {
        header.classList.remove("is-hidden");
        document.body.style.overflow = "hidden";
      } else if (wasOpen) {
        document.body.style.overflow = previousOverflow;
        if (returnFocus) toggle?.focus({ preventScroll: true });
      }
    }
    toggle?.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
    $$(".nav a", header).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (!header.classList.contains("menu-open")) return;
      if (event.key === "Escape") { event.preventDefault(); setMenu(false, true); return; }
      if (event.key !== "Tab") return;
      const controls = $$("a[href], button:not([disabled])", header).filter(el => el.getClientRects().length);
      const firstControl = controls[0], lastControl = controls.at(-1);
      if (event.shiftKey && (document.activeElement === firstControl || !header.contains(document.activeElement))) {
        event.preventDefault(); lastControl?.focus();
      } else if (!event.shiftKey && (document.activeElement === lastControl || !header.contains(document.activeElement))) {
        event.preventDefault(); firstControl?.focus();
      }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", (event) => { if (event.matches) setMenu(false); });
    header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
    const first = document.querySelector("main > section, main > header");
    let lastY = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      const pastHero = first ? y > first.offsetHeight - 90 : y > 60;
      header.classList.toggle("is-solid", pastHero || solidAtTop);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (goingDown && y > 320 && !header.classList.contains("menu-open")) header.classList.add("is-hidden");
      if (goingUp || y < 120) header.classList.remove("is-hidden");
      lastY = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  let revealObserver = null;
  function observeReveals(root = document) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      $$("[data-reveal]", root).forEach((el) => el.classList.add("is-in"));
      return;
    }
    revealObserver ||= new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); revealObserver.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]:not(.is-in)", root).forEach((el) => revealObserver.observe(el));
  }

  function initMagnetic() {
    if (reduceMotion || !finePointer) return;
    document.addEventListener("pointermove", (event) => {
      const button = event.target.closest?.("[data-magnetic]");
      $$("[data-magnetic].is-pulled").forEach((b) => { if (b !== button) { b.style.transform = ""; b.classList.remove("is-pulled"); } });
      if (!button) return;
      const r = button.getBoundingClientRect();
      const dx = event.clientX - (r.left + r.width / 2);
      const dy = event.clientY - (r.top + r.height / 2);
      button.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
      button.classList.add("is-pulled");
    }, { passive: true });
  }

  function initLinks() {
    $$("[data-whatsapp]").forEach((a) => {
      a.href = whatsappUrl(a.dataset.whatsapp);
      a.target = "_blank";
      a.rel = "noreferrer";
    });
    $$("[data-map]").forEach((a) => { a.href = cms().officialMapUrl || OFFICIAL_MAP_URL; });
    $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  }

  function legacyLegalLinks() {
    // The privacy and terms texts used to live on the home page. Checked on load and on hash
    // changes, since following /#termos from the home page itself does not reload it.
    const check = () => {
      if (page === "consumer" && (location.hash === "#privacidade" || location.hash === "#termos")) {
        location.replace(`/legal${location.hash}`);
      }
    };
    check();
    window.addEventListener("hashchange", check);
  }

  // ------------------------------------------------------------ direct orders
  // Ordering direct used to sit near the end of the page and was easy to miss (owner, 24/10). On
  // smaller screens a button follows the visitor; it steps aside over the hero, where the same
  // action is already on screen, over the flavour stage, which has its own "Pedir este sabor", and
  // over the order form and footer, where it would cover fields.
  function initOrdering() {
    const fab = $(".order-fab");
    if (fab && "IntersectionObserver" in window) {
      const covering = new Set();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? covering.add(e.target) : covering.delete(e.target)));
        fab.classList.toggle("is-away", covering.size > 0);
      });
      $$(".hero, .walk-stage, #comprar, #criadores, .site-footer").forEach((el) => io.observe(el));
      fab.hidden = false;
    }
    // "Pedir este sabor" starts the order with the flavour that is on screen.
    $$(".walk-order").forEach((link) => link.addEventListener("click", () => {
      const name = $(".walk-name")?.textContent.trim();
      if (name) link.href = `/experimente?kit=kit-5&sabor=${encodeURIComponent(name)}#consultar`;
    }));
  }

  // The dedicated /entrada page precedes the home; the header keeps both paths available.
  function initChooser() {
    const save = value => { try { localStorage.setItem("kombuAudience", value); sessionStorage.setItem("kombuEntryAudience", value); } catch { /* private mode */ } };
    if (page === "revenda") save("revenda");
    $$('.nav a[href="/revenda"]').forEach(a => a.addEventListener("click", () => save("revenda")));
    $$('.site-header .logo[href="/"], .nav-consumer').forEach(a => a.addEventListener("click", () => save("consumo")));
  }

  // ------------------------------------------------------------ boot
  async function boot() {
    // Pré-contato (assets/precontato.js): grava o lead no CRM sem segurar o
    // WhatsApp. keepalive deixa a requisição terminar com a aba indo embora.
    window.KombuLead = {
      send(data, type) {
        return fetch("/api/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lead: normalizeLead(data, type) }),
          keepalive: true,
        }).catch(() => {});
      },
    };
    legacyLegalLinks();
    initChooser();
    initReferrals();
    if (page === "consumer") initOrdering();
    initHeader();
    observeReveals();
    initMagnetic();
    await loadState();
    renderAnnouncement();
    initLinks();
    const flavors = mergedFlavors();
    window.KombuFlavors = flavors;
    window.dispatchEvent(new Event("kombu-flavors"));
    if (page === "consumer") {
      initHero(flavors);
      initMarquee(flavors);
      initWalk(flavors);
      initPartners();
      initForm($("#orderForm"), "contato", "Recebemos seu pedido. A Kombú vai chamar você no WhatsApp para combinar sabores e entrega.");
    }
    if (page === "revenda") {
      initRevenda(flavors);
      initResellerCatalog(flavors);
      initForm($("#resellerForm"), "revenda", "Recebemos seus dados. A Kombú vai retornar pelo contato informado com sabores, valores e condições.");
    }
    initForm($("#partnerForm"), "parceria", "Recebemos sua proposta. Vamos conhecer seu trabalho e retornar pelo WhatsApp para conversar sobre a parceria.");
    initForm($("#creatorForm"), "criador", "Cadastro recebido. Vamos avaliar seu perfil e, se houver afinidade, entrar em contato pelo WhatsApp para conversar sobre a parceria.");
    observeReveals();
  }
  boot();
})();
