const KEYS = {
  appointments: "astercareAppointments",
  patients: "astercarePatients",
  doctors: "astercareDoctors",
  services: "astercareServices",
  settings: "astercareAdminSettings",
  session: "astercareAdminSession"
};

const seedDoctors = [
  { id: "DOC-001", name: "Dr. Michael Chen", speciality: "Cardiology", availability: "Mon-Fri", status: "Active" },
  { id: "DOC-002", name: "Dr. Sarah Williams", speciality: "Neurology", availability: "Mon-Sat", status: "Active" },
  { id: "DOC-003", name: "Dr. James Patel", speciality: "Orthopaedics", availability: "Tue-Sat", status: "Active" }
];

const seedServices = [
  { id: "SRV-001", name: "Cardiology", description: "Heart health and cardiovascular care", status: "Active" },
  { id: "SRV-002", name: "Neurology", description: "Neurological diagnosis and treatment", status: "Active" },
  { id: "SRV-003", name: "Orthopaedics", description: "Bone, joint, and movement care", status: "Active" },
  { id: "SRV-004", name: "Women's Health", description: "Personalized care for every stage", status: "Active" }
];

function get(key, fallback = []) {
  const value = localStorage.getItem(key);
  return value === null ? fallback : JSON.parse(value);
}

function set(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeds() {
  if (!localStorage.getItem(KEYS.doctors)) set(KEYS.doctors, seedDoctors);
  if (!localStorage.getItem(KEYS.services)) set(KEYS.services, seedServices);
  if (!localStorage.getItem(KEYS.appointments)) set(KEYS.appointments, []);
  if (!localStorage.getItem(KEYS.patients)) set(KEYS.patients, []);
  if (!localStorage.getItem(KEYS.settings)) set(KEYS.settings, { username: "admin", password: "admin123" });
}

ensureSeeds();

const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

function showDashboard() {
  loginScreen.hidden = true;
  dashboard.hidden = false;
  renderAll();
}

if (sessionStorage.getItem(KEYS.session) === "authenticated") showDashboard();

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const settings = get(KEYS.settings);
  if (username === settings.username && password === settings.password) {
    sessionStorage.setItem(KEYS.session, "authenticated");
    showDashboard();
  } else {
    loginError.textContent = "Incorrect username or password.";
  }
});

document.getElementById("logout").addEventListener("click", () => {
  sessionStorage.removeItem(KEYS.session);
  dashboard.hidden = true;
  loginScreen.hidden = false;
  loginError.textContent = "";
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.openView));
});

function switchView(view) {
  document.querySelectorAll(".view").forEach((section) => section.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  document.getElementById(`${view}View`).classList.add("active");
  document.getElementById("viewTitle").textContent = view[0].toUpperCase() + view.slice(1);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function statusClass(status) {
  return String(status).toLowerCase();
}

function renderAll() {
  renderOverview();
  renderAppointments();
  renderPatients();
  renderDoctors();
  renderServices();
  const settings = get(KEYS.settings);
  document.getElementById("adminUsername").value = settings.username;
  document.getElementById("adminPassword").value = "";
}

function renderOverview() {
  const appointments = get(KEYS.appointments);
  const patients = get(KEYS.patients);
  const doctors = get(KEYS.doctors);
  const services = get(KEYS.services);
  document.getElementById("appointmentCount").textContent = appointments.length;
  document.getElementById("pendingCount").textContent = `${appointments.filter((item) => item.status === "Pending").length} pending`;
  document.getElementById("patientCount").textContent = patients.length;
  document.getElementById("doctorCount").textContent = doctors.length;
  document.getElementById("serviceCount").textContent = services.length;
  document.getElementById("todayDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  document.getElementById("recentAppointments").innerHTML = appointments.slice(0, 5).map((item) => `
    <tr>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${escapeHtml(item.speciality)}</td>
      <td>${escapeHtml(item.date || "Not set")}</td>
      <td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
    </tr>
  `).join("") || `<tr><td colspan="4">No appointments yet</td></tr>`;

  document.getElementById("activityList").innerHTML = appointments.slice(0, 5).map((item) => `
    <div class="activity-item"><span class="activity-time">${escapeHtml(item.time || "Today")}</span><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.speciality)} appointment</small></div></div>
  `).join("") || `<p style="color:#73858d;font-size:12px">No activity scheduled.</p>`;
}

function renderAppointments() {
  const search = (document.getElementById("appointmentSearch")?.value || "").toLowerCase();
  const status = document.getElementById("statusFilter")?.value || "";
  let appointments = get(KEYS.appointments);
  if (search) appointments = appointments.filter((item) => `${item.name} ${item.speciality} ${item.email} ${item.id}`.toLowerCase().includes(search));
  if (status) appointments = appointments.filter((item) => item.status === status);
  document.getElementById("appointmentsTable").innerHTML = appointments.map((item) => `
    <tr>
      <td>${escapeHtml(item.id)}</td>
      <td><strong>${escapeHtml(item.name)}</strong><br><small>${escapeHtml(item.email || "")}</small></td>
      <td>${escapeHtml(item.speciality)}</td>
      <td>${escapeHtml(item.date || "Not set")}<br><small>${escapeHtml(item.time || "")}</small></td>
      <td><select class="appointment-status" data-id="${escapeHtml(item.id)}">
        ${["Pending", "Confirmed", "Completed", "Cancelled"].map((option) => `<option ${item.status === option ? "selected" : ""}>${option}</option>`).join("")}
      </select></td>
      <td><div class="table-actions"><button title="Delete appointment" data-delete-appointment="${escapeHtml(item.id)}">×</button></div></td>
    </tr>
  `).join("") || `<tr><td colspan="6">No appointments found</td></tr>`;
}

function renderPatients() {
  const search = (document.getElementById("patientSearch")?.value || "").toLowerCase();
  let patients = get(KEYS.patients);
  if (search) patients = patients.filter((item) => `${item.name} ${item.email} ${item.phone} ${item.id}`.toLowerCase().includes(search));
  document.getElementById("patientsTable").innerHTML = patients.map((item) => `
    <tr>
      <td>${escapeHtml(item.id)}</td>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${escapeHtml(item.email)}</td>
      <td>${escapeHtml(item.phone)}</td>
      <td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
      <td><div class="table-actions"><button title="Edit patient" data-edit-patient="${escapeHtml(item.id)}">✎</button><button title="Delete patient" data-delete-patient="${escapeHtml(item.id)}">×</button></div></td>
    </tr>
  `).join("") || `<tr><td colspan="6">No patients found</td></tr>`;
}

function renderDoctors() {
  document.getElementById("doctorAdminGrid").innerHTML = get(KEYS.doctors).map((doctor) => `
    <article class="doctor-card">
      <div class="doctor-avatar">${escapeHtml(initials(doctor.name))}</div>
      <h3>${escapeHtml(doctor.name)}</h3>
      <p>${escapeHtml(doctor.speciality)} · ${escapeHtml(doctor.availability)}</p>
      <div class="card-actions"><button data-edit-doctor="${escapeHtml(doctor.id)}">Edit</button><button data-delete-doctor="${escapeHtml(doctor.id)}">Delete</button></div>
    </article>
  `).join("");
}

function renderServices() {
  document.getElementById("serviceAdminGrid").innerHTML = get(KEYS.services).map((service) => `
    <article class="service-card">
      <h3>${escapeHtml(service.name)}</h3>
      <p>${escapeHtml(service.description)}</p>
      <div class="card-actions"><button data-edit-service="${escapeHtml(service.id)}">Edit</button><button data-delete-service="${escapeHtml(service.id)}">Delete</button></div>
    </article>
  `).join("");
}

function initials(name) {
  return name.replace(/^Dr\.\s*/, "").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

document.getElementById("refreshData").addEventListener("click", () => {
  renderAll();
  showToast("Dashboard refreshed");
});

document.getElementById("appointmentSearch").addEventListener("input", renderAppointments);
document.getElementById("statusFilter").addEventListener("change", renderAppointments);
document.getElementById("patientSearch").addEventListener("input", renderPatients);

document.addEventListener("change", (event) => {
  if (event.target.matches(".appointment-status")) {
    const appointments = get(KEYS.appointments);
    const item = appointments.find((appointment) => appointment.id === event.target.dataset.id);
    if (item) {
      item.status = event.target.value;
      set(KEYS.appointments, appointments);
      renderAll();
      showToast("Appointment status updated");
    }
  }
});

document.addEventListener("click", (event) => {
  const target = event.target;
  const deleteAppointment = target.dataset.deleteAppointment;
  const deletePatient = target.dataset.deletePatient;
  const editPatient = target.dataset.editPatient;
  const editDoctor = target.dataset.editDoctor;
  const deleteDoctor = target.dataset.deleteDoctor;
  const editService = target.dataset.editService;
  const deleteService = target.dataset.deleteService;

  if (deleteAppointment && confirm("Delete this appointment?")) removeRecord(KEYS.appointments, "id", deleteAppointment);
  if (deletePatient && confirm("Delete this patient?")) removeRecord(KEYS.patients, "id", deletePatient);
  if (editPatient) openPatientDialog(editPatient);
  if (editDoctor) openDoctorDialog(editDoctor);
  if (deleteDoctor && confirm("Delete this doctor?")) removeRecord(KEYS.doctors, "id", deleteDoctor);
  if (editService) openServiceDialog(editService);
  if (deleteService && confirm("Delete this service?")) removeRecord(KEYS.services, "id", deleteService);
});

function removeRecord(key, field, value) {
  set(key, get(key).filter((item) => item[field] !== value));
  renderAll();
  showToast("Record deleted");
}

const dialog = document.getElementById("recordDialog");
const dialogFields = document.getElementById("dialogFields");
const dialogTitle = document.getElementById("dialogTitle");
let dialogContext = null;

function openDialog(title, fields, context) {
  dialogTitle.textContent = title;
  dialogContext = context;
  dialogFields.innerHTML = fields.map((field) => `
    <label>${escapeHtml(field.label)}
      ${field.options
        ? `<select name="${field.name}" ${field.required ? "required" : ""}>${field.options.map((option) => `<option ${field.value === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select>`
        : `<input name="${field.name}" type="${field.type || "text"}" value="${escapeHtml(field.value || "")}" ${field.required ? "required" : ""} placeholder="${escapeHtml(field.placeholder || "")}">`}
    </label>
  `).join("");
  dialog.showModal();
}

document.getElementById("addAppointment").addEventListener("click", () => openAppointmentDialog());
document.getElementById("addPatient").addEventListener("click", () => openPatientDialog());
document.getElementById("addDoctor").addEventListener("click", () => openDoctorDialog());
document.getElementById("addService").addEventListener("click", () => openServiceDialog());

function openAppointmentDialog(id) {
  const item = id ? get(KEYS.appointments).find((record) => record.id === id) : null;
  openDialog(item ? "Edit appointment" : "New appointment", [
    { label: "Patient name", name: "name", value: item?.name, required: true },
    { label: "Email", name: "email", type: "email", value: item?.email, required: true },
    { label: "Phone", name: "phone", type: "tel", value: item?.phone, required: true },
    { label: "Speciality", name: "speciality", value: item?.speciality, options: get(KEYS.services).map((service) => service.name), required: true },
    { label: "Date", name: "date", type: "date", value: item?.date, required: true },
    { label: "Time", name: "time", value: item?.time, options: ["09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM", "04:30 PM"], required: true },
    { label: "Status", name: "status", value: item?.status || "Pending", options: ["Pending", "Confirmed", "Completed", "Cancelled"], required: true }
  ], { type: "appointments", id });
}

function openPatientDialog(id) {
  const item = id ? get(KEYS.patients).find((record) => record.id === id) : null;
  openDialog(item ? "Edit patient" : "Add patient", [
    { label: "Full name", name: "name", value: item?.name, required: true },
    { label: "Email", name: "email", type: "email", value: item?.email, required: true },
    { label: "Phone", name: "phone", type: "tel", value: item?.phone, required: true },
    { label: "Status", name: "status", value: item?.status || "Active", options: ["Active", "Inactive"], required: true }
  ], { type: "patients", id });
}

function openDoctorDialog(id) {
  const item = id ? get(KEYS.doctors).find((record) => record.id === id) : null;
  openDialog(item ? "Edit doctor" : "Add doctor", [
    { label: "Doctor name", name: "name", value: item?.name, required: true },
    { label: "Speciality", name: "speciality", value: item?.speciality, required: true },
    { label: "Availability", name: "availability", value: item?.availability, required: true },
    { label: "Status", name: "status", value: item?.status || "Active", options: ["Active", "Inactive"], required: true }
  ], { type: "doctors", id });
}

function openServiceDialog(id) {
  const item = id ? get(KEYS.services).find((record) => record.id === id) : null;
  openDialog(item ? "Edit service" : "Add service", [
    { label: "Service name", name: "name", value: item?.name, required: true },
    { label: "Description", name: "description", value: item?.description, required: true },
    { label: "Status", name: "status", value: item?.status || "Active", options: ["Active", "Inactive"], required: true }
  ], { type: "services", id });
}

document.getElementById("recordForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!dialogContext) return;
  const data = Object.fromEntries(new FormData(event.target));
  const key = KEYS[dialogContext.type];
  const records = get(key);
  if (dialogContext.id) {
    const index = records.findIndex((item) => item.id === dialogContext.id);
    if (index >= 0) records[index] = { ...records[index], ...data };
  } else {
    const prefix = dialogContext.type === "appointments" ? "APT" : dialogContext.type === "patients" ? "PT" : dialogContext.type === "doctors" ? "DOC" : "SRV";
    records.unshift({ id: `${prefix}-${Date.now().toString().slice(-6)}`, ...data, createdAt: new Date().toISOString() });
  }
  set(key, records);
  dialog.close();
  renderAll();
  showToast("Record saved");
});

document.getElementById("settingsForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("adminUsername").value.trim();
  const password = document.getElementById("adminPassword").value;
  if (!username) return;
  const current = get(KEYS.settings);
  set(KEYS.settings, { username, password: password || current.password });
  showToast("Admin settings saved");
});

document.getElementById("clearData").addEventListener("click", () => {
  if (!confirm("Clear all appointments and patient records? This cannot be undone.")) return;
  set(KEYS.appointments, []);
  set(KEYS.patients, []);
  renderAll();
  showToast("Hospital records cleared");
});

document.getElementById("mobileMenu").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(".sidebar").classList.remove("open"));
});

window.addEventListener("storage", (event) => {
  if (Object.values(KEYS).includes(event.key)) renderAll();
});

function showToast(message) {
  const toast = document.getElementById("adminToast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3000);
}
