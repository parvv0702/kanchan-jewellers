// ---------- Things the shop changes ----------
// WhatsApp number with country code and no spaces
const WHATSAPP_NUMBER = "917877341102";
// Gold rate for 10 grams, and the day it was posted
const GOLD_RATE = { date: "2026-12-22", 24: 123600, 22: 113700, 18: 95300 };

const $ = (selector, from = document) => from.querySelector(selector);
const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
const whatsapp = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
const rupees = (amount) => "₹" + Math.round(amount).toLocaleString("en-IN");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Phone menu ----------
const menuButton = $(".menu-button");
const menu = $("#menu");
const setMenu = (open) => {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.textContent = open ? "Close" : "Menu";
};
menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });

// ---------- WhatsApp button: choose what to ask ----------
const askButton = $(".ask-button");
const askPanel = $("#ask-panel");
const setAsk = (open) => {
  askPanel.hidden = !open;
  askButton.setAttribute("aria-expanded", open);
};
askButton.setAttribute("role", "button");
askButton.setAttribute("aria-controls", "ask-panel");
setAsk(false);
askButton.addEventListener("click", (event) => { event.preventDefault(); setAsk(askPanel.hidden); });
askButton.addEventListener("keydown", (event) => { if (event.key === " ") { event.preventDefault(); askButton.click(); } });
document.addEventListener("click", (event) => { if (!event.target.closest(".ask")) setAsk(false); });
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!askPanel.hidden) { setAsk(false); askButton.focus(); }
  if (menu.classList.contains("open")) { setMenu(false); menuButton.focus(); }
});

// ---------- Gold rate ----------
const sum = $("#sum");
if (sum) {
  const day = new Date(GOLD_RATE.date + "T00:00:00+05:30");
  const date = $("[data-rate-date]");
  date.dateTime = GOLD_RATE.date;
  date.textContent = day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  $$("[data-rate]").forEach((cell) => { cell.textContent = rupees(GOLD_RATE[cell.dataset.rate]); });
  const age = Math.floor((Date.now() - day) / 86400000);
  if (age > 1) $("[data-rate-age]").textContent = ` That was ${age} days ago, so please ask for today's.`;

  const work = () => {
    const grams = Math.min(1000, Math.max(0, Number(sum.grams.value) || 0));
    $("#worth").textContent = rupees((GOLD_RATE[sum.carat.value] / 10) * grams);
  };
  sum.addEventListener("input", work);
  sum.addEventListener("submit", (event) => event.preventDefault());
  work();
}

// ---------- Reels play in a window on this page ----------
const player = $(".player");
const frame = $(".player-frame");
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-reel], [data-video]");
  if (!link || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  const { reel, video } = link.dataset;
  const screen = document.createElement(video ? "video" : "iframe");
  if (video) {
    Object.assign(screen, { src: video, controls: true, autoplay: true, playsInline: true });
  } else {
    screen.src = `https://www.instagram.com/reel/${reel}/embed/`;
    screen.title = "Instagram reel: " + $("h3", link).textContent;
    screen.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    screen.allowFullscreen = true;
  }
  $(".player-link").hidden = Boolean(video);
  if (reel) $(".player-link").href = link.href;
  frame.replaceChildren(screen);
  player.showModal();
});
player.addEventListener("close", () => frame.replaceChildren());

// every window closes with its button or a click outside it
$$("dialog").forEach((box) => {
  $(".close", box).addEventListener("click", () => box.close());
  box.addEventListener("click", (event) => { if (event.target === box) box.close(); });
});

// ---------- Customer reels: arrows ----------
const rail = $(".rail");
if (rail) {
  const arrows = $$("[data-rail]");
  const update = () => {
    arrows[0].disabled = rail.scrollLeft < 8;
    arrows[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  };
  arrows.forEach((arrow) => arrow.addEventListener("click", () => {
    rail.scrollBy({ left: Number(arrow.dataset.rail) * ($(".reel", rail).offsetWidth + 24), behavior: calm ? "auto" : "smooth" });
  }));
  rail.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(rail);
}

// ---------- Shop film: plays only while it is on screen ----------
const film = $("[data-loop]");
if (film) {
  const button = $(".film-button");
  let wanted = !calm;
  const label = () => { button.textContent = wanted ? "Pause video" : "Play video"; };
  button.addEventListener("click", () => { wanted = !wanted; wanted ? film.play().catch(() => {}) : film.pause(); label(); });
  new IntersectionObserver(([entry]) => { entry.isIntersecting && wanted ? film.play().catch(() => {}) : film.pause(); }, { threshold: 0.2 }).observe(film);
  label();
}

// ---------- Jewellery page ----------
const pieces = $$(".piece");
if (pieces.length) {
  const list = $(".pieces");
  const filters = $$("[data-filter]");
  const nameOf = (piece) => $("h2", piece).textContent;

  // one kind at a time
  const show = (kind) => {
    pieces.forEach((piece) => { piece.hidden = kind !== "all" && piece.dataset.type !== kind; });
    list.classList.toggle("filtered", kind !== "all");
    filters.forEach((button) => button.setAttribute("aria-pressed", button.dataset.filter === kind));
    const shown = pieces.filter((piece) => !piece.hidden).length;
    $("#count").textContent = `${shown} pieces shown`;
  };
  pieces.forEach((piece, i) => { piece.style.viewTransitionName = "piece-" + i; });
  filters.forEach((button) => button.addEventListener("click", () => {
    const kind = button.dataset.filter;
    const change = () => show(kind);
    document.startViewTransition && !calm ? document.startViewTransition(change) : change();
    history.replaceState(null, "", kind === "all" ? location.pathname : "#" + kind);
  }));
  const fromLink = () => { if (filters.some((button) => button.dataset.filter === location.hash.slice(1))) show(location.hash.slice(1)); };
  fromLink();
  addEventListener("hashchange", fromLink);

  // a closer look
  const viewer = $(".viewer");
  let open = 0;
  const view = (piece) => {
    open = pieces.indexOf(piece);
    const photo = $("img", piece);
    const large = $("img", viewer);
    large.src = photo.getAttribute("src");
    large.alt = photo.alt;
    $("h2", viewer).textContent = nameOf(piece);
    $(".button", viewer).href = whatsapp("Hello Kanchan Jewellers, I would like to know more about: " + nameOf(piece));
  };
  const step = (by) => {
    const shown = pieces.filter((piece) => !piece.hidden);
    view(shown[(shown.indexOf(pieces[open]) + by + shown.length) % shown.length]);
  };
  pieces.forEach((piece) => $(".look", piece).addEventListener("click", () => { view(piece); viewer.showModal(); }));
  $$("[data-step]").forEach((button) => button.addEventListener("click", () => step(Number(button.dataset.step))));
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  // the tray: pieces kept in this browser until they are sent
  const tray = $(".tray");
  const toggles = $$(".tray-toggle");
  const known = toggles.map((toggle) => toggle.dataset.piece);
  let kept = [];
  try { kept = JSON.parse(localStorage.getItem("tray") || "[]").filter((name) => known.includes(name)); } catch { kept = []; }
  const drawTray = () => {
    try { localStorage.setItem("tray", JSON.stringify(kept)); } catch { /* private browsing: the tray lasts for this visit */ }
    tray.hidden = kept.length === 0;
    document.body.classList.toggle("tray-open", kept.length > 0);
    $("[data-tray-count]").textContent = `${kept.length} in your tray:`;
    $("[data-tray-names]").textContent = kept.join(", ");
    $("[data-tray-send]").href = whatsapp("Hello Kanchan Jewellers, I would like to know more about these pieces:\n" + kept.map((name) => "- " + name).join("\n"));
    toggles.forEach((toggle) => {
      const on = kept.includes(toggle.dataset.piece);
      toggle.setAttribute("aria-pressed", on);
      toggle.textContent = on ? "In your tray" : "Add to tray";
    });
  };
  toggles.forEach((toggle) => toggle.addEventListener("click", () => {
    const name = toggle.dataset.piece;
    kept = kept.includes(name) ? kept.filter((other) => other !== name) : [...kept, name];
    drawTray();
  }));
  $(".tray-clear").addEventListener("click", () => { kept = []; drawTray(); });
  drawTray();
}

// ---------- Contact form: write the message, then open WhatsApp ----------
const form = $("#enquiry");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.open(whatsapp(`Hello, I am ${form.name.value}.\nLooking for: ${form.looking.value}\n${form.message.value}`), "_blank", "noopener");
    $("#form-note").textContent = "WhatsApp should now be open. Press send there to finish.";
  });
}
