// The shop's WhatsApp number with country code and no spaces, e.g. 91 then ten digits
const WHATSAPP_NUMBER = "";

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
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => showPieces(button.dataset.filter));
  });
  // collections.html#gold opens with the gold pieces showing
  const fromLink = location.hash.slice(1);
  if (document.querySelector(`[data-filter="${CSS.escape(fromLink)}"]`)) showPieces(fromLink);
}

// Contact form: build the message and open WhatsApp
const form = document.querySelector("#enquiry");
if (form) {
  const piece = new URLSearchParams(location.search).get("piece");
  if (piece) form.message.value = "I would like to know more about: " + piece;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.querySelector("#form-note");
    if (WHATSAPP_NUMBER === "") {
      note.textContent = "The shop's WhatsApp number has not been added yet.";
      return;
    }
    const text = `Hello, I am ${form.name.value}.\nLooking for: ${form.looking.value}\n${form.message.value}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    note.textContent = "WhatsApp should now be open. Press send there to finish.";
  });
}
