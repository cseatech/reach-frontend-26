// Subtle rising ember particles over the Ignis background
const canvas = document.getElementById("ember-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
const embers = [];
const EMBER_COLORS = ["#D8402C", "#F2A93C", "#F5C84C"];

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

function createEmber() {
  return {
    x: Math.random() * width,
    y: height + Math.random() * 60,
    radius: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.9 + 0.35,
    driftX: (Math.random() - 0.5) * 0.45,
    alpha: Math.random() * 0.65 + 0.2,
    color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
  };
}

function initEmbers() {
  embers.length = 0;
  for (let i = 0; i < 42; i++) {
    const ember = createEmber();
    ember.y = Math.random() * height;
    embers.push(ember);
  }
}

function animateEmbers() {
  ctx.clearRect(0, 0, width, height);
  for (const ember of embers) {
    ember.y -= ember.speedY;
    ember.x += ember.driftX;
    if (ember.y < -10) {
      Object.assign(ember, createEmber());
    }
    ctx.globalAlpha = ember.alpha;
    ctx.fillStyle = ember.color;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(animateEmbers);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  resizeCanvas();
  initEmbers();
  animateEmbers();
  window.addEventListener("resize", resizeCanvas);
}

// Event Category Filter
const filterTabs = document.querySelectorAll(".tab-btn");
const eventCards = document.querySelectorAll(".event-card");

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const filter = tab.dataset.filter;
    eventCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

// Live Countdown (14 days from load)
const targetTime = Date.now() + 14 * 24 * 60 * 60 * 1000;
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");

function updateCountdown() {
  const diff = Math.max(0, targetTime - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  cdDays.textContent = String(days).padStart(2, "0");
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMins.textContent = String(mins).padStart(2, "0");
  cdSecs.textContent = String(secs).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Auth Modal (abacus.org.in/auth inspired)
const authDialog = document.getElementById("auth-dialog");
const authTabs = document.querySelectorAll(".auth-tab");
const nameField = document.getElementById("name-field");
const authSubmit = document.getElementById("auth-submit");
const authFeedback = document.getElementById("auth-feedback");
const authForm = document.getElementById("auth-form");

function setAuthMode(mode) {
  const isRegister = mode === "register";
  authTabs.forEach((t) => t.classList.toggle("active", t.dataset.authTab === mode));
  nameField.hidden = !isRegister;
  authSubmit.textContent = isRegister ? "Create REACH Pass" : "Sign In";
  authFeedback.textContent = "";
}

document.querySelectorAll("[data-open-auth]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setAuthMode(btn.dataset.openAuth);
    authDialog.showModal();
  });
});

document.getElementById("close-auth").addEventListener("click", () => {
  authDialog.close();
});

authDialog.addEventListener("click", (e) => {
  if (e.target === authDialog) authDialog.close();
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => setAuthMode(tab.dataset.authTab));
});

authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("auth-email").value.trim();
  authFeedback.textContent = `Welcome to Ignis & Pyra! Confirmation sent to ${email}.`;
});
