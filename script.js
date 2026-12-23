// The shop's WhatsApp number with country code and no spaces
const WHATSAPP_NUMBER = "917877341102";

document.documentElement.classList.add("js");

// Phone menu
const menuButton = document.querySelector(".menu-button");
const menu = document.querySelector("#menu");
menuButton.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});

// Collections: show one type of jewellery at a time
const filterButtons = document.querySelectorAll("[data-filter]");
const pieces = document.querySelectorAll("[data-type]");

function showPieces(type) {
  let shown = 0;
  pieces.forEach((piece) => {
    piece.hidden = type !== "all" && piece.dataset.type !== type;
    if (!piece.hidden) shown++;
  });
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === type);
  });
  document.querySelector("#count").textContent = shown + " pieces shown";
}

if (filterButtons.length > 0) {
  pieces.forEach((piece, index) => { piece.style.viewTransitionName = "piece-" + index; });
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const change = () => showPieces(button.dataset.filter);
      // pieces glide to their new places where the browser supports it
      document.startViewTransition ? document.startViewTransition(change) : change();
    });
  });
  // collections.html#gold opens with the gold pieces showing
  const fromLink = location.hash.slice(1);
  if (document.querySelector(`[data-filter="${CSS.escape(fromLink)}"]`)) showPieces(fromLink);
}

// Contact form: build the message and open WhatsApp
const form = document.querySelector("#enquiry");
if (form) {
  // contact.html?looking=Rings opens with Rings already chosen
  const link = new URLSearchParams(location.search);
  const looking = link.get("looking");
  const choice = [...form.looking.options].find((option) => option.value === looking);
  if (choice) choice.selected = true;
  if (link.get("piece")) form.message.value = "I would like to know more about: " + link.get("piece");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.querySelector("#form-note");
    const text = `Hello, I am ${form.name.value}.\nLooking for: ${form.looking.value}\n${form.message.value}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    note.textContent = "WhatsApp should now be open. Press send there to finish.";
  });
}

// ---------- Glass ----------
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Light follows the pointer across each piece of glass
document.querySelectorAll(".glass").forEach((pane) => {
  pane.addEventListener("pointermove", (event) => {
    const box = pane.getBoundingClientRect();
    pane.style.setProperty("--x", event.clientX - box.left + "px");
    pane.style.setProperty("--y", event.clientY - box.top + "px");
  });
});

// Bending edge. A small picture is drawn for each pane: red says how far to
// push the background sideways, green how far up or down. Only the rim pushes.
function bendMap(width, height, radius, rim) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width / 2);
  canvas.height = Math.ceil(height / 2);
  const context = canvas.getContext("2d");
  const image = context.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    const px = ((i / 4) % canvas.width) * 2 - width / 2;
    const py = Math.floor(i / 4 / canvas.width) * 2 - height / 2;
    // distance from this point to the edge of a rounded rectangle
    const qx = Math.abs(px) - width / 2 + radius;
    const qy = Math.abs(py) - height / 2 + radius;
    const cornerX = Math.max(qx, 0);
    const cornerY = Math.max(qy, 0);
    const corner = Math.hypot(cornerX, cornerY);
    const inside = radius - corner - Math.min(Math.max(qx, qy), 0);
    const push = Math.max(0, 1 - Math.max(inside, 0) / rim) ** 2;
    let dx = corner ? cornerX / corner : qx > qy ? 1 : 0;
    let dy = corner ? cornerY / corner : qx > qy ? 0 : 1;
    image.data[i] = 128 - Math.sign(px) * dx * push * 127;
    image.data[i + 1] = 128 - Math.sign(py) * dy * push * 127;
    image.data[i + 2] = 128;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

// Only Chromium browsers can use an SVG filter on the background.
// Safari and Firefox keep the frosted glass from styles.css.
if (navigator.userAgentData && innerWidth > 760) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  document.body.append(svg);

  document.querySelectorAll(".glass").forEach((pane, index) => {
    const bend = () => {
      const width = pane.offsetWidth;
      const height = pane.offsetHeight;
      if (!width || !height) return;
      const radius = Math.min(parseFloat(getComputedStyle(pane).borderRadius), height / 2);
      const map = bendMap(width, height, radius, Math.min(34, height / 2));
      let filter = svg.querySelector("#bend-" + index);
      if (!filter) {
        filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filter.id = "bend-" + index;
        svg.append(filter);
      }
      filter.setAttribute("filterUnits", "userSpaceOnUse");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      filter.setAttribute("x", 0);
      filter.setAttribute("y", 0);
      filter.setAttribute("width", width);
      filter.setAttribute("height", height);
      filter.innerHTML = `<feImage href="${map}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="soft"/>
        <feDisplacementMap in="soft" in2="map" scale="90" xChannelSelector="R" yChannelSelector="G"/>`;
      pane.style.backdropFilter = `url(#bend-${index}) saturate(1.5)`;
    };
    new ResizeObserver(bend).observe(pane);
  });
}

// ---------- First screen video ----------
const film = document.querySelector(".hero-film");
if (film) {
  const filmButton = document.querySelector(".film-button");
  filmButton.hidden = false;
  const label = () => { filmButton.textContent = film.paused ? "Play video" : "Pause video"; };
  film.addEventListener("play", label);
  film.addEventListener("pause", label);
  filmButton.addEventListener("click", () => (film.paused ? film.play() : film.pause()));
  if (calm) { film.autoplay = false; film.pause(); }
  label();
}

// ---------- Jeweller's glass ----------
const loupePhoto = document.querySelector(".loupe-photo");
if (loupePhoto) {
  const loupe = loupePhoto.querySelector(".loupe");
  const photo = loupePhoto.querySelector("img");
  const zoom = 1.9;
  let held = false;

  const place = (x, y) => {
    const { width, height } = photo.getBoundingClientRect();
    // the photo is cropped to fit its frame, so crop the enlarged copy the same way
    const scale = Math.max(width / 720, height / 900);
    const cutX = (720 * scale - width) / 2;
    const cutY = (900 * scale - height) / 2;
    const half = loupe.offsetWidth / 2;
    loupe.style.transform = `translate(${x}px, ${y}px)`;
    loupe.style.backgroundSize = `${720 * scale * zoom}px ${900 * scale * zoom}px`;
    loupe.style.backgroundPosition = `${half - (x + cutX) * zoom}px ${half - (y + cutY) * zoom}px`;
  };
  const follow = (event) => {
    held = true;
    const box = photo.getBoundingClientRect();
    place(event.clientX - box.left, event.clientY - box.top);
  };
  // until someone moves it, the glass travels across the earrings with the scroll
  const travel = () => {
    if (held) return;
    const box = photo.getBoundingClientRect();
    const seen = (innerHeight - box.top) / (innerHeight + box.height);
    // rest on the left earring, then glide to the right one
    const step = calm ? 0 : Math.min(1, Math.max(0, (seen - 0.62) / 0.16));
    const glide = step * step * (3 - 2 * step);
    place(box.width * (0.27 + 0.46 * glide), box.height * (0.58 - 0.21 * glide));
  };
  loupePhoto.addEventListener("pointermove", follow);
  loupePhoto.addEventListener("pointerdown", follow);
  loupePhoto.addEventListener("pointerleave", () => { held = false; });
  addEventListener("scroll", travel, { passive: true });
  addEventListener("resize", travel);
  photo.complete ? travel() : photo.addEventListener("load", travel);
}
