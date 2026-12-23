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

// Contact form: build the message and open WhatsApp
const form = document.querySelector("#enquiry");
if (form) {
  // contact.html?looking=Rings opens with Rings already chosen
  const looking = new URLSearchParams(location.search).get("looking");
  const choice = [...form.looking.options].find((option) => option.value === looking);
  if (choice) choice.selected = true;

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
