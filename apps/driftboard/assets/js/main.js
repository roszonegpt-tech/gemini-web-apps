// Driftboard landing page — all content is data-driven below.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Content ---------- */
  const AGENTS = {
    Claude: { bg: "#fbe3d8", fg: "#b5481f" },
    Codex: { bg: "#e2ecfb", fg: "#2a5db0" },
    Gemini: { bg: "#e4f4ea", fg: "#2b7a50" },
    Ollama: { bg: "#efe7fb", fg: "#6a3fb0" },
  };

  const CARDS = [
    { x: 30, y: 30, proj: "landing-page", agent: "Claude", model: "sonnet",
      msg: "Make the hero feel calmer and add a pricing toggle.",
      log: ["Reading index.html…", "Editing style.css (+42 −8)", "Adding billing toggle…", "Running visual check…"] },
    { x: 330, y: 70, proj: "api-server", agent: "Codex", model: "gpt-5",
      msg: "Add rate limiting to the /upload route.",
      log: ["Scanning routes/…", "Installing limiter…", "Writing tests (6)…", "All tests passing ✓"] },
    { x: 80, y: 290, proj: "mobile-app", agent: "Gemini", model: "2.5 pro",
      msg: "Translate onboarding screens to Spanish.",
      log: ["Found 14 strings…", "Translating…", "Updating locale files…"] },
    { x: 400, y: 300, proj: "changelog", agent: "Ollama", model: "llama 3 · local",
      msg: "Summarize this week's commits for the release notes.",
      log: ["git log --since=7d", "Grouping 23 commits…", "Drafting notes…"] },
  ];

  const FEATURES = [
    ["Canvas", "An endless, zoomable board where every agent, note and terminal gets its own spot."],
    ["Agents", "Run several AI agents at once — each on its own task, all visible at a glance."],
    ["Projects", "Link any local folder. Agents work right in your files, not in a copy."],
    ["Cards", "Pin notes, prompts, previews and checklists beside the work they belong to."],
    ["Flows", "Chain agents together: one writes, one reviews, one ships."],
    ["Plugins", "Extend the workspace with themes, tools and integrations you choose."],
    ["Local-first", "Your files and chats stay on your machine. Prompts go straight to your provider."],
  ];

  const NAMES = ["Priya", "Marco", "Jun", "Ada", "Tomás", "Lea", "Kwame", "Sofia", "Noah", "Iris"];
  const COLORS = ["#e2643a", "#2a5db0", "#3b9b6d", "#6a3fb0", "#c49a1c", "#b5481f"];
  const REVIEWS = [
    "Finally stopped alt-tabbing between six terminals. Seeing every agent at once changed how I work.",
    "The canvas idea sounds gimmicky until you try it. Now I can't go back to tabs.",
    "I use Claude for the backend and Gemini for copy in the same project. Driftboard just makes that easy.",
    "Love that everything stays in my own folder. No weird sync, no lock-in.",
    "I'm not a developer and I shipped my first site with it. The cards make it feel approachable.",
    "Flows are a sleeper feature — one agent writes, another reviews. Huge time saver.",
    "Calm is the right word. It's the first AI tool that doesn't feel like a slot machine.",
    "Running local models next to cloud ones on the same board is exactly what I wanted.",
    "The dev actually listens. I asked for a feature on a Tuesday, it shipped Friday.",
  ];

  const FAQ = [
    ["Is Driftboard free?", "Yes. The free plan includes every canvas and every supported AI, with up to 3 agents running at once and 2 linked project folders. Pro removes the limits."],
    ["Which AI account do I need?", "Any one you already have — Claude, ChatGPT/Codex, Gemini, Copilot and more. You can also run free local models with Ollama or LM Studio."],
    ["Does it work on Mac, Windows and Linux?", "Yes. macOS 13+ (Apple silicon or Intel), Windows 10+ and most modern Linux distributions."],
    ["Where do my files and chats live?", "On your computer, in a folder you pick. Nothing passes through our servers — prompts go directly from your machine to your AI provider."],
    ["Can I use projects I already have?", "Absolutely. Link any existing folder and a terminal sits right next to your agents."],
  ];

  /* ---------- Helpers ---------- */
  const toast = (text) => {
    const t = $("#toast"); t.textContent = text; t.classList.add("show");
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2400);
  };
  const avatar = (name, i) => `<span class="avatar" style="background:${COLORS[i % COLORS.length]}">${name[0]}</span>`;
  const review = (text, i, clamp) => `
    <div class="mini-review">
      <div class="stars">★★★★★</div>
      <p class="text${clamp ? " clamp" : ""}">${text}</p>
      ${clamp && text.length > 110 ? '<button class="more">Read more</button>' : ""}
      <div class="who">${avatar(NAMES[i % NAMES.length], i)}${NAMES[i % NAMES.length]} · Driftboard user</div>
    </div>`;

  /* ---------- Render static sections ---------- */
  $("#features").innerHTML = FEATURES.map(([t, d], i) =>
    `<div class="feature reveal"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${t}</h3><p>${d}</p></div>`).join("");

  const strip = REVIEWS.slice(0, 6).map((r, i) => review(r, i, false)).join("");
  $("#marquee").innerHTML = strip + strip;

  $("#wall").innerHTML = REVIEWS.map((r, i) => review(r, i + 3, true)).join("");
  $("#wall").addEventListener("click", (e) => {
    if (!e.target.matches(".more")) return;
    const p = e.target.previousElementSibling;
    const open = p.classList.toggle("clamp");
    e.target.textContent = open ? "Read more" : "Show less";
  });

  $("#faqList").innerHTML = FAQ.map(([q, a]) =>
    `<div class="faq-item"><button class="faq-q" aria-expanded="false">${q}</button><div class="faq-a"><p>${a}</p></div></div>`).join("");
  $$(".faq-q").forEach((btn) => btn.addEventListener("click", () => {
    const item = btn.parentElement, ans = btn.nextElementSibling;
    const open = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    ans.style.maxHeight = open ? ans.scrollHeight + "px" : 0;
  }));

  /* ---------- Interactive canvas ---------- */
  const canvas = $("#canvas"), inner = $("#canvasInner");
  let pan = { x: 0, y: 0 };
  const applyPan = () => {
    inner.style.transform = `translate(${pan.x}px, ${pan.y}px)`;
    canvas.style.backgroundPosition = `${pan.x}px ${pan.y}px`;
  };

  CARDS.forEach((c) => {
    const a = AGENTS[c.agent];
    const el = document.createElement("div");
    el.className = "agent-card";
    el.style.left = c.x + "px"; el.style.top = c.y + "px";
    el.innerHTML = `
      <header><span class="proj">${c.proj}</span><span class="tag" style="background:${a.bg};color:${a.fg}">${c.agent}</span></header>
      <div class="msg">${c.msg}</div>
      <div class="log"></div>
      <footer><span class="status">Working · 00:00</span><span>${c.model}</span></footer>`;
    inner.appendChild(el);

    // Simulated agent progress, loops forever
    const logEl = $(".log", el), statusEl = $(".status", el);
    let step = 0, secs = Math.floor(Math.random() * 20);
    const tick = () => {
      if (step < c.log.length) {
        logEl.innerHTML = c.log.slice(Math.max(0, step - 1), step + 1).map((l) => "› " + l).join("<br>");
        step++; secs += 3 + Math.floor(Math.random() * 9);
        statusEl.className = "status";
        statusEl.textContent = `Working · ${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
        setTimeout(tick, 1400 + Math.random() * 1200);
      } else {
        statusEl.className = "status done";
        statusEl.textContent = `Done in ${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
        setTimeout(() => { step = 0; secs = 0; tick(); }, 5000);
      }
    };
    setTimeout(tick, 600 + Math.random() * 1500);
  });

  // Pointer handling: drag a card, or pan the board
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    const card = e.target.closest(".agent-card");
    canvas.setPointerCapture(e.pointerId);
    if (card) {
      inner.appendChild(card); // bring to front
      card.classList.add("dragging");
      drag = { card, sx: e.clientX, sy: e.clientY, ox: card.offsetLeft, oy: card.offsetTop };
    } else {
      canvas.classList.add("panning");
      drag = { pan: true, sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y };
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.pan) { pan = { x: drag.ox + dx, y: drag.oy + dy }; applyPan(); }
    else { drag.card.style.left = drag.ox + dx + "px"; drag.card.style.top = drag.oy + dy + "px"; }
  });
  const end = () => {
    if (drag?.card) drag.card.classList.remove("dragging");
    canvas.classList.remove("panning");
    drag = null;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  /* ---------- Pricing toggle ---------- */
  $$("[data-billing]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-billing]").forEach((x) => x.classList.toggle("active", x === b));
    const yearly = b.dataset.billing === "yearly";
    $("#proPrice").textContent = yearly ? "$77" : "$8";
    $("#proPer").textContent = yearly ? "/ year" : "/ month";
  }));

  /* ---------- OS detection & download buttons ---------- */
  const ua = navigator.userAgent;
  const os = /Mac|iPhone|iPad/.test(ua) ? "macOS" : /Win/.test(ua) ? "Windows" : /Linux|Android/.test(ua) ? "Linux" : null;
  if (os) $("#osName").textContent = os;
  $$("[data-dl], [data-os]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    toast(`Demo only — the ${a.dataset.os || os || "desktop"} download isn't real.`);
  }));

  /* ---------- Chrome: promo, nav, burger, reveal, year ---------- */
  $("#promoClose").addEventListener("click", () => $("#promo").classList.add("hidden"));
  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });
  $("#burger").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  $$("#navLinks a").forEach((a) => a.addEventListener("click", () => $("#navLinks").classList.remove("open")));

  $$(".section h2, .section .lead, .step, .plan, .chips").forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  $("#year").textContent = new Date().getFullYear();
})();
