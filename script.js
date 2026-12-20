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
const dateInput = bookingForm.querySelector('input[name="date"]');
const today = new Date();
dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(bookingForm));
  const appointments = JSON.parse(localStorage.getItem("astercareAppointments") || "[]");
  const appointment = {
    id: "APT-" + Date.now().toString().slice(-6),
    ...data,
    status: "Pending",
    createdAt: new Date().toISOString()
  };
  appointments.unshift(appointment);
  localStorage.setItem("astercareAppointments", JSON.stringify(appointments));

  const patients = JSON.parse(localStorage.getItem("astercarePatients") || "[]");
  if (!patients.some((patient) => patient.email === data.email)) {
    patients.unshift({
      id: "PT-" + Date.now().toString().slice(-6),
      name: data.name,
      email: data.email,
      phone: data.phone,
      status: "Active",
      createdAt: new Date().toISOString()
    });
    localStorage.setItem("astercarePatients", JSON.stringify(patients));
  }

  toast.textContent = `Request received! Your reference is ${appointment.id}.`;
  toast.classList.add("show");
  bookingForm.reset();
  window.setTimeout(() => toast.classList.remove("show"), 4000);
});
