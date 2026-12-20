const menuButton = document.getElementById("menuButton");
const nav = document.getElementById("nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const bookingForm = document.getElementById("bookingForm");
const toast = document.getElementById("toast");

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  toast.classList.add("show");
  bookingForm.reset();
  window.setTimeout(() => toast.classList.remove("show"), 4000);
});
