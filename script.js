// Subtle rising ember particles over the Ignis background
const canvas = document.getElementById("ember-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
const embers = [];
const mouseEmbers = [];
const EMBER_COLORS = ["#D8402C", "#F2A93C", "#F5C84C", "#FFF3D6"];

let lastMouseX = null;
let lastMouseY = null;

function spawnMouseFire(x, y, vx, vy) {
  const count = 4;
  for (let i = 0; i < count; i++) {
    const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * 1.4;
    const speed = Math.random() * 1.8 + 0.6;
    mouseEmbers.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed * 0.5 + (Math.random() - 0.5) * 0.8,
      vy: Math.sin(angle) * speed * 0.5 - Math.random() * 1.2,
      radius: Math.random() * 3.5 + 1.5,
      life: 1,
      decay: Math.random() * 0.022 + 0.018,
      spin: (Math.random() - 0.5) * 0.12,
      color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
    });
  }
}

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

  // Swirling fire trail on mouse movement
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = mouseEmbers.length - 1; i >= 0; i--) {
    const p = mouseEmbers[i];
    // Curl velocity slightly for a fire-vortex swirl
    const cos = Math.cos(p.spin);
    const sin = Math.sin(p.spin);
    const nvx = p.vx * cos - p.vy * sin;
    const nvy = p.vx * sin + p.vy * cos - 0.04;
    p.vx = nvx;
    p.vy = nvy;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    if (p.life <= 0) {
      mouseEmbers.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.life * 0.85;
    ctx.shadowBlur = 14;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  requestAnimationFrame(animateEmbers);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  resizeCanvas();
  initEmbers();
  animateEmbers();
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("mousemove", (e) => {
    const vx = lastMouseX === null ? 0 : e.clientX - lastMouseX;
    const vy = lastMouseY === null ? 0 : e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    spawnMouseFire(e.clientX, e.clientY, vx, vy);
  });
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

// GridMotion for Sponsors
const gmRoot = document.getElementById("sponsors-grid-motion");
const gmPlane = document.getElementById("sponsors-plane");
if (gmRoot && gmPlane) {
  const SPONSORS = [
    { name: "E2W", src: "/sponsors/E2W.jpeg" },
    { name: "Globe Ecologistics", src: "/sponsors/Globe%20Ecologistics.jpeg" },
    { name: "Food Park", src: "/sponsors/Food%20Park.png" },
    { name: "Apollo", src: "/sponsors/Apollo.jpg" },
    { name: "Gurunath", src: "/sponsors/Gurunath.jpeg" },
    { name: "Rajams", src: "/sponsors/Rajams.jpeg" },
  ];
  const ROWS = 4;
  const STEP = 226;
  const PERIOD = SPONSORS.length * STEP;
  const offsets = Array.from({ length: ROWS }, (_, r) => r * 80);
  const rowEls = [];

  for (let r = 0; r < ROWS; r++) {
    const row = document.createElement("div");
    row.className = "grid-motion__row";
    row.style.top = `${r * 146 + 10}px`;
    for (let k = 0; k < SPONSORS.length * 2; k++) {
      const sp = SPONSORS[(r + k) % SPONSORS.length];
      const tile = document.createElement("div");
      tile.className = "grid-motion__tile";
      tile.innerHTML = `<img src="${sp.src}" alt="${sp.name}" draggable="false" /><span>${sp.name}</span>`;
      row.appendChild(tile);
    }
    gmPlane.appendChild(row);
    rowEls.push(row);
  }

  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  gmRoot.addEventListener("pointermove", (e) => {
    const rect = gmRoot.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
    pointerActive = true;
  });
  gmRoot.addEventListener("pointerleave", () => {
    pointerActive = false;
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let last = performance.now();
    const animateGM = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      rowEls.forEach((row, r) => {
        const dir = r % 2 === 0 ? -1 : 1;
        offsets[r] = ((offsets[r] + 28 * dir * dt) % PERIOD + PERIOD) % PERIOD;
        row.style.transform = `translate3d(${(-PERIOD + offsets[r]).toFixed(1)}px, 0, 0)`;
        if (pointerActive) {
          Array.from(row.children).forEach((tile) => {
            const tr = tile.getBoundingClientRect();
            const gr = gmRoot.getBoundingClientRect();
            const dx = tr.left + tr.width / 2 - gr.left - pointerX;
            const dy = tr.top + tr.height / 2 - gr.top - pointerY;
            const spot = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
            tile.style.setProperty("--spot", spot.toFixed(2));
          });
        }
      });
      requestAnimationFrame(animateGM);
    };
    requestAnimationFrame(animateGM);
  }
}

// BounceCards spring-physics for Developers
const bounceRoot = document.getElementById("developers-bounce");
if (bounceRoot) {
  const cards = Array.from(bounceRoot.querySelectorAll(".bounce-cards__card"));
  const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75];
  const middle = (cards.length - 1) / 2;
  const spread = 85;
  const rotation = 10;
  const pushDistance = 140;
  const hoverScale = 1.08;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const slots = cards.map((_, i) => ({
    x: (i - middle) * spread,
    y: 0,
    rotate: rotation * PATTERN[i % PATTERN.length],
  }));

  const bodies = slots.map((slot) => ({
    x: slot.x,
    y: slot.y,
    rotate: slot.rotate,
    scale: reduce ? 1 : 0,
    vx: 0,
    vy: 0,
    vr: 0,
    vs: 0,
  }));

  let hovered = -1;
  let raf = 0;
  let last = performance.now();

  const step = (val, vel, target, k, d, dt) => {
    const next = vel + ((target - val) * k - vel * d) * dt;
    return [val + next * dt, next];
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
    last = now;
    let moving = 0;

    cards.forEach((el, i) => {
      const card = bodies[i];
      const slot = slots[i];
      let tx = slot.x;
      let ty = slot.y;
      let tr = slot.rotate;
      let ts = 1;

      if (hovered >= 0) {
        if (i === hovered) {
          ty = slot.y - 10;
          tr = 0;
          ts = hoverScale;
        } else {
          tx = slot.x + Math.sign(i - hovered) * pushDistance;
        }
      }

      [card.x, card.vx] = step(card.x, card.vx, tx, 210, 21, dt);
      [card.y, card.vy] = step(card.y, card.vy, ty, 210, 21, dt);
      [card.rotate, card.vr] = step(card.rotate, card.vr, tr, 210, 21, dt);
      [card.scale, card.vs] = reduce ? [ts, 0] : step(card.scale, card.vs, ts, 170, 12.8, dt);

      moving += Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.vs) * 50 + Math.abs(tx - card.x) + Math.abs(ts - card.scale) * 50;
      el.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(2)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
      el.style.zIndex = i === hovered ? String(cards.length + 1) : String(i + 1);
      el.toggleAttribute("data-active", i === hovered);
    });

    if (moving > 0.05) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  cards.forEach((el, i) => {
    el.addEventListener("pointerenter", () => {
      hovered = i;
      wake();
    });
  });
  bounceRoot.addEventListener("pointerleave", () => {
    hovered = -1;
    wake();
  });
  wake();
}

// LightTunnel WebGL2 Background
const ltCanvas = document.getElementById("light-tunnel-canvas");
if (ltCanvas) {
  const gl = ltCanvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (gl) {
    const VERTEX = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;
    const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uScale;
uniform float uTime;
uniform float uDrift;
uniform vec2 uSteer;
uniform vec3 uSurge;
out vec4 outColor;
const float TAU = 6.2831853;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
vec2 bendAt(float depth) {
  float reach = 1.0 - exp(-max(depth, 0.0) * 0.55);
  vec2 wobble = vec2(sin(uDrift * 0.37 + depth * 0.31), cos(uDrift * 0.29 + depth * 0.23)) * 0.18;
  return (wobble + uSteer) * reach;
}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uScale;
  float depth = -log(max(length(p), 1e-5));
  vec2 q = p;
  for (int i = 0; i < 4; i++) { q = p - bendAt(depth); depth = -log(max(length(q), 1e-5)); }
  float r = length(q);
  float px = r * uScale;
  float turn = atan(q.y, q.x) / TAU;
  float s = turn - 0.045 * sin(depth * 1.2 + uDrift * 0.5);
  float cell = floor(s * 56.0);
  float lines = 0.0;
  vec3 glow = vec3(0.0);
  for (int k = -2; k <= 2; k++) {
    float i = cell + float(k);
    float id = mod(i, 56.0);
    float h1 = hash(id);
    float h2 = hash(id + 17.0);
    float h4 = hash(id + 73.0);
    float center = (i + 0.5 + (h1 - 0.5) * 0.55) / 56.0;
    float d = abs(s - center) * TAU * px;
    lines += smoothstep(1.8, 0.3, d);
    float x = depth * 0.4 - uTime * 8.0 * (0.55 + h2 * 0.6) + h4 * 7.0;
    float lead = (fract(x) - 0.5) / 0.4 * -1.0;
    float lit = step(hash(id * 3.7 + floor(x) * 13.1), 0.5);
    float pulse = exp(-abs(lead) * 4.5) * lit;
    float ring = uSurge.y * exp(-pow((depth - uSurge.x) / 0.22, 2.0));
    pulse = max(pulse, ring);
    float stroke = smoothstep(2.4, 0.4, d);
    glow += mix(vec3(0.847, 0.251, 0.173), vec3(0.961, 0.784, 0.298), h2) * pulse * stroke * 1.6;
  }
  float fade = smoothstep(0.0, 0.5, r * 0.25) * smoothstep(2.0, 1.1, r * 0.25);
  vec3 light = (vec3(0.949, 0.663, 0.235) * lines * 0.14 + glow) * fade;
  vec3 mapped = 1.0 - exp(-light * 1.4);
  outColor = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
}`;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.bindAttribLocation(prog, 0, "aPosition");
    gl.linkProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uResolution");
    const uScale = gl.getUniformLocation(prog, "uScale");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uDrift = gl.getUniformLocation(prog, "uDrift");
    const uSteer = gl.getUniformLocation(prog, "uSteer");
    const uSurge = gl.getUniformLocation(prog, "uSurge");

    const resizeLT = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ltCanvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      ltCanvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    };
    resizeLT();
    window.addEventListener("resize", resizeLT);

    const pointer = { x: 0, y: 0 };
    const steer = { x: 0, y: 0 };
    let surgeAge = 10;
    window.addEventListener("pointermove", (e) => {
      const scale = Math.min(window.innerWidth, window.innerHeight) * 0.5;
      pointer.x = ((e.clientX - window.innerWidth / 2) / Math.max(1, scale)) * 0.25;
      pointer.y = ((window.innerHeight / 2 - e.clientY) / Math.max(1, scale)) * 0.25;
    }, { passive: true });
    window.addEventListener("pointerdown", () => { surgeAge = 0; }, { passive: true });

    let time = 0;
    let drift = 0;
    let last = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderLT = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) {
        time += dt * 0.1;
        drift += dt * 0.3;
        surgeAge += dt;
        steer.x += (pointer.x - steer.x) * (1 - Math.exp(-dt / 0.6));
        steer.y += (pointer.y - steer.y) * (1 - Math.exp(-dt / 0.6));
      }
      const surgeDepth = -0.6 + surgeAge * 2.6;
      const surgeLevel = surgeAge < 2.4 ? Math.min(1, surgeAge / 0.12) * Math.exp(-surgeAge * 1.1) : 0;
      gl.viewport(0, 0, ltCanvas.width, ltCanvas.height);
      gl.useProgram(prog);
      gl.uniform2f(uRes, ltCanvas.width, ltCanvas.height);
      gl.uniform1f(uScale, Math.min(ltCanvas.width, ltCanvas.height) * 0.5);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uDrift, drift);
      gl.uniform2f(uSteer, steer.x, steer.y);
      gl.uniform3f(uSurge, surgeDepth, surgeLevel, 0.22);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(renderLT);
    };
    requestAnimationFrame(renderLT);
  }
}

// PaperCrumple-style interactive hold/drag/spring for About cards
document.querySelectorAll(".about-bg-card").forEach((card) => {
  let held = false;
  let startX = 0;
  let startY = 0;
  let dx = 0;
  let dy = 0;
  let crumple = 0;
  let raf = 0;

  const updateCard = () => {
    raf = 0;
    const targetCrumple = held ? 1 : 0;
    crumple += (targetCrumple - crumple) * 0.18;
    if (!held) {
      dx *= 0.82;
      dy *= 0.82;
    }
    const scale = 1 - crumple * 0.16;
    const rotX = Math.max(-18, Math.min(18, dy * 0.12)) + crumple * 7;
    const rotY = Math.max(-18, Math.min(18, -dx * 0.12)) - crumple * 5;
    const skew = crumple * 4;
    card.style.transform = `perspective(900px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) skew(${skew.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    if (held || crumple > 0.005 || Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
      raf = requestAnimationFrame(updateCard);
    } else {
      card.style.transform = "";
    }
  };

  card.addEventListener("pointerdown", (e) => {
    held = true;
    startX = e.clientX - dx;
    startY = e.clientY - dy;
    card.dataset.held = "true";
    card.setPointerCapture(e.pointerId);
    if (!raf) raf = requestAnimationFrame(updateCard);
  });

  card.addEventListener("pointermove", (e) => {
    if (!held) return;
    dx = Math.max(-90, Math.min(90, e.clientX - startX));
    dy = Math.max(-60, Math.min(60, e.clientY - startY));
  });

  const release = () => {
    if (!held) return;
    held = false;
    card.dataset.held = "false";
    if (!raf) raf = requestAnimationFrame(updateCard);
  };

  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
});
