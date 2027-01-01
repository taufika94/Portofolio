import * as THREE from "three";
import {
  about,
  certifications,
  contact,
  education,
  experience,
  footer,
  islands,
  posters,
  profile,
  projects,
  skills,
  whyCards,
} from "./data/content.js";
import { createGameState } from "./domain/gameState.js";
import { createWorld } from "./adapters/world.js";
import { createMascot } from "./adapters/mascot.js";
import { createAudio } from "./adapters/audio.js";

const dom = {
  loading: document.getElementById("loading"),
  loadingText: document.getElementById("loadingText"),
  loadingBar: document.getElementById("loadingBar"),
  canvas: document.getElementById("scene"),
  visitedCount: document.getElementById("visitedCount"),
  starCount: document.getElementById("starCount"),
  progressBar: document.getElementById("progressBar"),
  sceneHint: document.getElementById("sceneHint"),
  panel: document.getElementById("panel"),
  panelKicker: document.getElementById("panelKicker"),
  panelBody: document.getElementById("panelBody"),
  panelClose: document.getElementById("panelClose"),
  mapDialog: document.getElementById("mapDialog"),
  mapList: document.getElementById("mapList"),
  mapClose: document.getElementById("mapClose"),
  toastStack: document.getElementById("toastStack"),
  confettiLayer: document.getElementById("confettiLayer"),
  plainView: document.getElementById("plainView"),
  plainMain: document.getElementById("plainMain"),
  btnMapTop: document.getElementById("btnMapTop"),
  btnMapMobile: document.getElementById("btnMapMobile"),
  btnContactTop: document.getElementById("btnContactTop"),
  btnContactMobile: document.getElementById("btnContactMobile"),
  btnPlainTop: document.getElementById("btnPlainTop"),
  btnPlainMobile: document.getElementById("btnPlainMobile"),
  btnSoundTop: document.getElementById("btnSoundTop"),
  btnSoundMap: document.getElementById("btnSoundMap"),
  btnBackGameTop: document.getElementById("btnBackGameTop"),
  btnBackGameMobile: document.getElementById("btnBackGameMobile"),
  touchLeft: document.getElementById("touchLeft"),
  touchRight: document.getElementById("touchRight"),
  touchJump: document.getElementById("touchJump"),
  touchAction: document.getElementById("touchAction"),
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gameState = createGameState();
const audio = createAudio();

let plainRendered = false;
let worldRef = null;
let mascotRef = null;
let rendererRef = null;
let cameraRef = null;
let sceneRef = null;
let timerRef = null;
let animationCallback = null;
let nearSign = false;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function waitFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function setLoading(progress, text) {
  dom.loadingBar.style.width = `${progress}%`;
  if (text) dom.loadingText.textContent = text;
}

function showToast(message, duration = 2600) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  dom.toastStack.appendChild(toast);
  window.setTimeout(() => {
    toast.classList.add("is-out");
    window.setTimeout(() => toast.remove(), 320);
  }, duration);
}

function celebrate(colorList) {
  for (let i = 0; i < 24; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${12 + Math.random() * 76}%`;
    piece.style.background = colorList[i % colorList.length];
    piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 260}px`);
    piece.style.setProperty("--rot", `${Math.random() * 540 - 270}deg`);
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    dom.confettiLayer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1700);
  }
}

function updateHud(snapshot) {
  const localStars = snapshot.collectedCount;
  dom.visitedCount.textContent = String(snapshot.visitedCount);
  dom.starCount.textContent = String(localStars);
  dom.progressBar.style.width = `${Math.round((snapshot.visitedCount / snapshot.totalIslands) * 100)}%`;
  const soundOn = snapshot.audioEnabled;
  const soundLabel = soundOn ? "Suara: nyala" : "Suara: mati";
  for (const button of [dom.btnSoundTop, dom.btnSoundMap]) {
    if (!button) continue;
    button.textContent = soundLabel;
    button.setAttribute("aria-pressed", String(soundOn));
  }
}

gameState.subscribe(updateHud);

function profileHeroHtml() {
  return `
    <div class="hero-card">
      <div class="hero-photo">
        <img src="${profile.photo}" alt="Foto profil Taufika Retno Wulan" width="400" height="400" fetchpriority="high" />
        <span class="status-dot" title="${profile.status}"></span>
      </div>
      <div>
        <h2>${escapeHtml(profile.name)}</h2>
        <p>${escapeHtml(profile.role)}</p>
      </div>
    </div>
    <p>${escapeHtml(profile.heroText)}</p>
    <div class="pill-row">
      ${profile.tags.map((tag, index) => `<span class="pill ${index % 3 === 1 ? "pill-mint" : index % 3 === 2 ? "pill-yellow" : ""}">${escapeHtml(tag)}</span>`).join("")}
    </div>
  `;
}

function openPanel(kicker, title, bodyHtml) {
  dom.panelKicker.textContent = kicker;
  dom.panelBody.innerHTML = `<h2>${escapeHtml(title)}</h2>${bodyHtml}`;
  dom.panel.classList.add("is-open");
  dom.panel.setAttribute("aria-hidden", "false");
  document.body.classList.add("panel-open");
  dom.panelBody.scrollTop = 0;
  audio.play("open");
}

function closePanel() {
  dom.panel.classList.remove("is-open");
  dom.panel.setAttribute("aria-hidden", "true");
  document.body.classList.remove("panel-open");
}

function openIslandPanel() {
  const whyHtml = whyCards
    .map((card) => `<div class="why-item"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></div>`)
    .join("");
  const body = `
    ${profileHeroHtml()}
    <div class="action-row">
      <button class="btn btn-coral" type="button" id="panelContactBtn">Hubungi saya</button>
      <a class="btn btn-yellow" href="${profile.cv}" download>Download CV</a>
      <button class="btn btn-mint" type="button" id="panelPlainBtn">Seluruh portofolio</button>
    </div>
    <div class="info-box">
      <h3>Kenapa Saya?</h3>
      <div class="why-list">${whyHtml}</div>
    </div>
    <p>Kumpulkan 3 bintang di sekitar pulau. Klik papan pulau atau tekan tombol Aksi di dekatnya untuk membuka cerita ini lagi.</p>
  `;
  openPanel("Pulau Awal · Beranda", "Selamat datang di Pulau Awal", body);
  const contactBtn = document.getElementById("panelContactBtn");
  const plainBtn = document.getElementById("panelPlainBtn");
  contactBtn.addEventListener("click", openContactPanel);
  plainBtn.addEventListener("click", () => showPlainView());
  gameState.visit("awal");
}

function openContactPanel() {
  const body = `
    <p>Kantor Pos belum dibuka di tahap prototipe. Semua kanal kontak asli tetap bisa dipakai sekarang.</p>
    <div class="contact-list">
      <a class="contact-link" href="mailto:${contact.email}"><span>Email</span><span>${escapeHtml(contact.email)}</span></a>
      <a class="contact-link" href="tel:+6285867393603"><span>Telepon</span><span>${escapeHtml(contact.phone)}</span></a>
      <a class="contact-link" href="${contact.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span><span>${escapeHtml(contact.linkedinLabel)}</span></a>
      <a class="contact-link" href="${contact.github}" target="_blank" rel="noopener"><span>GitHub</span><span>${escapeHtml(contact.githubLabel)}</span></a>
    </div>
  `;
  openPanel("Kontak", "Hubungi Taufika", body);
  gameState.visit("awal");
}

function renderMapList() {
  dom.mapList.innerHTML = islands
    .map((island) => {
      const ready = island.status === "ready";
      return `
        <li>
          <button class="map-item" type="button" data-island="${island.id}" ${ready ? "" : "disabled"}>
            <span>${escapeHtml(island.name)}<span class="map-section">${escapeHtml(island.section)}</span></span>
            <span class="map-tag">${ready ? "Buka" : "Tahap berikutnya"}</span>
          </button>
        </li>
      `;
    })
    .join("");
}

function openMap() {
  renderMapList();
  if (typeof dom.mapDialog.showModal === "function") {
    dom.mapDialog.showModal();
  } else {
    dom.mapDialog.setAttribute("open", "");
  }
}

function closeMap() {
  if (dom.mapDialog.open) dom.mapDialog.close();
  else dom.mapDialog.removeAttribute("open");
}

function toggleSound() {
  const next = !gameState.snapshot().audioEnabled;
  audio.setEnabled(next);
  gameState.setAudio(next);
  showToast(next ? "Suara dinyalakan." : "Suara dimatikan.", 1400);
  if (next) audio.play("hello");
}

function plainHeroHtml() {
  return `
    <section class="plain-hero">
      <div>
        <p class="loading-kicker">${escapeHtml(profile.role)}</p>
        <h1>${escapeHtml(profile.name)}</h1>
        <p>${escapeHtml(profile.heroText)}</p>
        <div class="plain-links" style="margin-top:14px">
          <a href="${profile.cv}" download>Download CV</a>
          <a href="#plain-projects">Lihat Project</a>
          <a href="mailto:${contact.email}">Hubungi Saya</a>
        </div>
        <div class="pill-row" style="margin-top:14px">
          ${profile.tags.map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
      <img class="plain-hero-img" src="${profile.photo}" alt="Foto profil Taufika Retno Wulan" width="400" height="400" fetchpriority="high" />
    </section>
  `;
}

function projectDetailHtml(project) {
  const d = project.detail;
  if (!d) return "";
  return `
    <div class="plain-detail">
      <h4>Latar Belakang</h4>
      <p>${escapeHtml(d.background)}</p>
      <h4>Tujuan dan Solusi</h4>
      <p>${escapeHtml(d.goal)}</p>
      <ul>${d.solutions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <h4>Teknologi</h4>
      <ul>${d.tech.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <h4>Hasil dan Dampak</h4>
      <ul>${d.results.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
    <div class="plain-grid">
      <div class="plain-card">
        <h3>Tech Stack</h3>
        <div class="pill-row">${d.stack.map((item) => `<span class="pill pill-mint">${escapeHtml(item)}</span>`).join("")}</div>
        <h3>Peran Saya</h3>
        <ul>${d.roles.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </div>
      <div class="plain-card">
        <h3>Project Stats</h3>
        <div class="plain-stats">
          ${d.stats.map((stat) => `<div class="plain-stat"><span>${escapeHtml(stat.label)}</span><strong>${escapeHtml(stat.value)}</strong></div>`).join("")}
        </div>
        <p>${escapeHtml(d.meta)}</p>
        <p>${escapeHtml(d.metaTag)} · ${escapeHtml(d.year)}</p>
      </div>
    </div>
    <div>
      <h4 style="font-family:var(--font-title);margin-bottom:8px">Screenshots</h4>
      <div class="plain-shots">
        ${d.screenshots.map((shot) => `<img src="${shot.src}" alt="${escapeHtml(shot.alt)}" loading="lazy" width="1400" height="900" />`).join("")}
      </div>
    </div>
  `;
}

function renderPlainView() {
  if (plainRendered) return;
  plainRendered = true;

  const whyHtml = whyCards
    .map((card) => `<article class="plain-card"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></article>`)
    .join("");

  const aboutSpecs = about.specs
    .map((spec) => `
      <article class="plain-card">
        <h3>${escapeHtml(spec.title)}</h3>
        <p>${escapeHtml(spec.text)}</p>
        ${spec.stack ? `<div class="pill-row">${spec.stack.map((item) => `<span class="pill pill-mint">${escapeHtml(item)}</span>`).join("")}</div>` : ""}
      </article>
    `)
    .join("");

  const projectsHtml = projects
    .map((project) => `
      <article class="plain-project">
        <img src="${project.image}" alt="${escapeHtml(project.shortTitle)}" loading="lazy" width="1400" height="900" />
        <div class="plain-project-body">
          <p class="loading-kicker">${escapeHtml(project.badge)}</p>
          <h3>${escapeHtml(project.title)}</h3>
          <p class="project-tag" style="font-size:0.8rem;font-weight:800;color:var(--purple-soft)">${escapeHtml(project.tag)}</p>
          <p>${escapeHtml(project.description)}</p>
          ${project.detail ? projectDetailHtml(project) : ""}
          <div class="plain-links">
            ${project.links
              .map((link) =>
                link.url === "#"
                  ? `<span class="pill pill-coral">Figma Prototype: link belum tersedia di data lama</span>`
                  : `<a href="${link.url}" target="_blank" rel="noopener">${escapeHtml(link.label)}</a>`,
              )
              .join("")}
          </div>
        </div>
      </article>
    `)
    .join("");

  const experienceHtml = experience
    .map((item) => `
      <article class="plain-card">
        <h3>${escapeHtml(item.company)}</h3>
        <p><strong>${escapeHtml(item.role)}</strong></p>
        <p>${escapeHtml(item.date)}</p>
        <ul>${item.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>
    `)
    .join("");

  const certHtml = certifications
    .map((item) => `<article class="plain-card"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`)
    .join("");

  const postersHtml = posters
    .map((poster) => `
      <article class="plain-poster">
        <img src="${poster.image}" alt="${escapeHtml(poster.title)}" loading="lazy" width="990" height="1400" />
        <div>
          <h3>${escapeHtml(poster.title)}</h3>
          <p>${escapeHtml(poster.meta)}</p>
        </div>
      </article>
    `)
    .join("");

  const skillsHtml = skills
    .map((group) => `
      <article class="plain-card">
        <h3>${escapeHtml(group.group)}</h3>
        <div class="pill-row">${group.items.map((item) => `<span class="pill pill-yellow">${escapeHtml(item)}</span>`).join("")}</div>
      </article>
    `)
    .join("");

  const educationHtml = education
    .map((item) => `
      <article class="plain-card">
        <h3>${escapeHtml(item.school)}</h3>
        <p>${escapeHtml(item.major)}</p>
        <p>${escapeHtml(item.date)}</p>
        <p><strong>${escapeHtml(item.note)}</strong></p>
      </article>
    `)
    .join("");

  dom.plainMain.innerHTML = `
    ${plainHeroHtml()}
    <section class="plain-section" aria-labelledby="plain-why">
      <h2 id="plain-why">Kenapa Saya?</h2>
      <div class="plain-grid">${whyHtml}</div>
    </section>
    <section class="plain-section" aria-labelledby="plain-about">
      <h2 id="plain-about">Tentang Saya</h2>
      <article class="plain-card">
        <h3>${escapeHtml(about.tagline)}</h3>
        ${about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </article>
      <div class="plain-grid">${aboutSpecs}</div>
    </section>
    <section class="plain-section" id="plain-projects" aria-labelledby="plain-projects-title">
      <h2 id="plain-projects-title">Featured Projects</h2>
      ${projectsHtml}
    </section>
    <section class="plain-section" aria-labelledby="plain-exp">
      <h2 id="plain-exp">Experience</h2>
      <div class="plain-grid">${experienceHtml}</div>
    </section>
    <section class="plain-section" aria-labelledby="plain-cert">
      <h2 id="plain-cert">Certifications</h2>
      <div class="plain-grid">${certHtml}</div>
    </section>
    <section class="plain-section" aria-labelledby="plain-poster">
      <h2 id="plain-poster">Posters &amp; Design</h2>
      <div class="plain-posters">${postersHtml}</div>
    </section>
    <section class="plain-section" aria-labelledby="plain-skills">
      <h2 id="plain-skills">Expertise</h2>
      <div class="plain-grid">${skillsHtml}</div>
    </section>
    <section class="plain-section" aria-labelledby="plain-edu">
      <h2 id="plain-edu">Education</h2>
      <div class="plain-grid">${educationHtml}</div>
    </section>
    <footer class="plain-footer">
      <p>${escapeHtml(footer.copyright)}</p>
      <div class="plain-links">
        <a href="${profile.cv}" download>Download CV</a>
        <a href="mailto:${contact.email}">Email</a>
        <a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
        <a href="${contact.github}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </footer>
  `;
}

function showPlainView(reasonText) {
  renderPlainView();
  dom.plainView.hidden = false;
  closePanel();
  if (rendererRef) rendererRef.setAnimationLoop(null);
  if (reasonText) showToast(reasonText, 3200);
}

function hidePlainView() {
  dom.plainView.hidden = true;
  if (rendererRef && animationCallback) {
    rendererRef.setAnimationLoop(animationCallback);
  }
}

function attachUiEvents() {
  dom.panelClose.addEventListener("click", closePanel);
  dom.btnMapTop.addEventListener("click", openMap);
  dom.btnMapMobile.addEventListener("click", openMap);
  dom.mapClose.addEventListener("click", closeMap);
  dom.btnContactTop.addEventListener("click", openContactPanel);
  dom.btnContactMobile.addEventListener("click", openContactPanel);
  dom.btnSoundTop.addEventListener("click", toggleSound);
  dom.btnSoundMap.addEventListener("click", toggleSound);
  for (const button of [dom.btnPlainTop, dom.btnPlainMobile]) {
    button.addEventListener("click", () => showPlainView());
  }
  dom.btnBackGameTop.addEventListener("click", hidePlainView);
  dom.btnBackGameMobile.addEventListener("click", hidePlainView);
  dom.mapList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-island]");
    if (!button || button.disabled) return;
    closeMap();
    openIslandPanel();
  });
  dom.mapDialog.addEventListener("click", (event) => {
    if (event.target === dom.mapDialog) closeMap();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dom.panel.classList.contains("is-open") && !dom.mapDialog.open) {
      closePanel();
    }
  });
}

function setupTouchControls() {
  const bindHold = (element, onDown, onUp) => {
    const down = (event) => {
      event.preventDefault();
      element.classList.add("is-pressed");
      onDown();
    };
    const up = () => {
      element.classList.remove("is-pressed");
      onUp();
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("pointerleave", up);
  };
  const touch = { left: false, right: false };
  bindHold(dom.touchLeft, () => { touch.left = true; }, () => { touch.left = false; });
  bindHold(dom.touchRight, () => { touch.right = true; }, () => { touch.right = false; });
  dom.touchJump.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (mascotRef) {
      mascotRef.jump();
      audio.play("jump");
    }
  });
  dom.touchAction.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    handleAction();
  });
  return touch;
}

function handleAction() {
  if (!mascotRef) return;
  if (nearSign) {
    openIslandPanel();
  } else {
    mascotRef.react();
    mascotRef.wave();
    audio.play("hello");
    showToast("Tufi melambai! Senang bertemu.", 1600);
  }
}

async function init() {
  attachUiEvents();
  const touch = setupTouchControls();

  let webglOk = true;
  try {
    const testCanvas = document.createElement("canvas");
    webglOk = Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
  } catch {
    webglOk = false;
  }

  if (!webglOk) {
    setLoading(100, "WebGL tidak tersedia.");
    dom.loading.classList.add("is-hidden");
    dom.canvas.style.display = "none";
    showPlainView("WebGL tidak tersedia. Portofolio dibuka dalam Mode biasa.");
    return;
  }

  try {
    setLoading(24, "Menuangkan warna langit...");
    await waitFrame();
    await waitFrame();

    const renderer = new THREE.WebGLRenderer({
      canvas: dom.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    const isSmallScreen = window.innerWidth < 860;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    rendererRef = renderer;

    setLoading(48, "Menata pulau melayang...");
    await waitFrame();

    const scene = new THREE.Scene();
    sceneRef = scene;
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    cameraRef = camera;

    const world = createWorld(scene);
    worldRef = world;

    setLoading(72, "Membangunkan Tufi...");
    await waitFrame();

    const mascot = createMascot();
    mascotRef = mascot;
    mascot.group.position.set(0, 0, 0.8);
    mascot.group.rotation.y = 0.15;
    scene.add(mascot.group);

    timerRef = new THREE.Timer();
    timerRef.connect(document);

    const keys = new Set();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const swipeMotion = { x: 0, z: 0, time: 0 };
    let zoom = 1;
    let pointerStart = null;
    let dragged = false;

    const accentColors = ["#ffd45c", "#ff7a6b", "#8ee3b5", "#8fd3ff", "#fff9ec"];

    function collectStarItem(item) {
      if (gameState.hasStar(item.id)) return;
      const added = gameState.collectStar(item.id);
      if (!added) return;
      item.collect();
      audio.play("star");
      const count = gameState.snapshot().collectedCount;
      showToast(`Bintang terkumpul! ${count}/3 di Pulau Awal.`);
      if (count >= 3) {
        window.setTimeout(() => {
          celebrate(accentColors);
          showToast("Tiga bintang Pulau Awal lengkap!", 3000);
        }, 320);
      }
    }

    function findCollectable(object) {
      let current = object;
      while (current) {
        const found = world.collectables.find((item) => item.hitObject === current);
        if (found) return found;
        current = current.parent;
      }
      return null;
    }

    function isDescendantOf(object, ancestor) {
      let current = object;
      while (current) {
        if (current === ancestor) return true;
        current = current.parent;
      }
      return false;
    }

    function handleCanvasTap(clientX, clientY) {
      const rect = dom.canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = [...world.pickables, mascot.group];
      const hits = raycaster.intersectObjects(targets, true);
      if (!hits.length) return;
      const hit = hits[0].object;
      const star = findCollectable(hit);
      if (star) {
        collectStarItem(star);
        return;
      }
      if (isDescendantOf(hit, world.sign)) {
        openIslandPanel();
        return;
      }
      if (isDescendantOf(hit, mascot.group)) {
        mascot.react();
        mascot.wave();
        audio.play("hello");
        showToast("Tufi melambai! Senang bertemu.", 1600);
      }
    }

    dom.canvas.addEventListener("pointerdown", (event) => {
      pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
      dragged = false;
      dom.canvas.setPointerCapture?.(event.pointerId);
    });

    dom.canvas.addEventListener("pointermove", (event) => {
      if (!pointerStart) return;
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      if (Math.hypot(dx, dy) > 10) dragged = true;
    });

    dom.canvas.addEventListener("pointerup", (event) => {
      if (!pointerStart) return;
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      pointerStart = null;
      if (dragged && Math.hypot(dx, dy) > 26) {
        swipeMotion.x = dx / 90;
        swipeMotion.z = dy / 90;
        swipeMotion.time = 0.32;
        return;
      }
      handleCanvasTap(event.clientX, event.clientY);
    });

    dom.canvas.addEventListener("pointercancel", () => {
      pointerStart = null;
    });

    dom.canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        zoom = Math.min(1.35, Math.max(0.78, zoom + event.deltaY * 0.0006));
      },
      { passive: false },
    );

    const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyE"]);

    window.addEventListener("keydown", (event) => {
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;
      if (!dom.plainView.hidden) {
        if (event.key === "Escape") hidePlainView();
        return;
      }
      if (movementKeys.has(event.code)) event.preventDefault();
      if (event.repeat) return;
      keys.add(event.code);
      if (event.code === "Space") {
        mascot.jump();
        audio.play("jump");
      }
      if (event.code === "KeyE") handleAction();
    });

    window.addEventListener("keyup", (event) => {
      keys.delete(event.code);
    });

    window.addEventListener("blur", () => keys.clear());

    window.addEventListener("resize", () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 860 ? 1.5 : 2));
      renderer.setSize(width, height, false);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        renderer.setAnimationLoop(null);
      } else if (dom.plainView.hidden) {
        renderer.setAnimationLoop(animate);
      }
    });

    const clockTarget = new THREE.Vector3();
    const cameraDesired = new THREE.Vector3();
    const cameraLook = new THREE.Vector3();

    function lerpAngle(current, target, factor) {
      let diff = target - current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return current + diff * factor;
    }

    function animate() {
      timerRef.update();
      const delta = Math.min(timerRef.getDelta(), 0.05);
      const elapsed = timerRef.getElapsed();

      let moveX = 0;
      let moveZ = 0;
      if (keys.has("KeyA") || keys.has("ArrowLeft") || touch.left) moveX -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight") || touch.right) moveX += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp")) moveZ -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) moveZ += 1;

      if (swipeMotion.time > 0) {
        const strength = swipeMotion.time / 0.32;
        moveX += swipeMotion.x * strength;
        moveZ += swipeMotion.z * strength;
        swipeMotion.time = Math.max(0, swipeMotion.time - delta);
      }

      const length = Math.hypot(moveX, moveZ);
      const walking = length > 0.05;
      if (walking) {
        const nx = moveX / Math.max(1, length);
        const nz = moveZ / Math.max(1, length);
        const speed = 3.4;
        const nextX = mascot.group.position.x + nx * speed * delta;
        const nextZ = mascot.group.position.z + nz * speed * delta;
        const radial = Math.hypot(nextX, nextZ);
        if (radial > world.playRadius) {
          const clamp = world.playRadius / radial;
          mascot.group.position.x = nextX * clamp;
          mascot.group.position.z = nextZ * clamp;
        } else {
          mascot.group.position.x = nextX;
          mascot.group.position.z = nextZ;
        }
        const targetAngle = Math.atan2(nx, nz);
        mascot.group.rotation.y = lerpAngle(mascot.group.rotation.y, targetAngle, 1 - Math.exp(-12 * delta));
      }
      mascot.setWalking(walking);

      const distanceToSign = Math.hypot(
        mascot.group.position.x - world.signPosition.x,
        mascot.group.position.z - world.signPosition.z,
      );
      nearSign = distanceToSign < 2.2;

      if (dom.sceneHint) {
        if (nearSign) {
          dom.sceneHint.textContent = "Dekat papan pulau: tekan E, Aksi, atau klik papan untuk membuka Pulau Awal.";
        } else {
          dom.sceneHint.textContent = "WASD atau panah untuk jalan, Spasi untuk lompat, klik Tufi untuk menyapa.";
        }
      }

      world.update(delta, elapsed);
      mascot.update(delta, elapsed);

      const aspect = window.innerWidth / window.innerHeight;
      const baseDistance = aspect < 0.75 ? 18 : aspect < 1.1 ? 16 : aspect < 1.5 ? 14.5 : 13.2;
      const distance = baseDistance * zoom;
      clockTarget.set(mascot.group.position.x * 0.5, 0.95, mascot.group.position.z * 0.5);
      cameraDesired.set(clockTarget.x, clockTarget.y + distance * 0.52, clockTarget.z + distance);
      const smooth = reducedMotion ? 1 : 1 - Math.exp(-5 * delta);
      camera.position.lerp(cameraDesired, smooth);
      cameraLook.lerp(clockTarget, smooth);
      camera.lookAt(cameraLook);

      renderer.render(scene, camera);
    }

    animationCallback = animate;
    camera.position.set(0, 8.2, 14.5);
    cameraLook.set(0, 0.95, 0);
    camera.lookAt(cameraLook);

    setLoading(92, "Menebar bintang...");
    await waitFrame();
    await waitFrame();

    renderer.setAnimationLoop(animate);
    setLoading(100, "Petualangan siap!");
    await waitFrame();
    await waitFrame();

    dom.loading.classList.add("is-hidden");
    mascot.wave();
    audio.play("hello");

    window.setTimeout(() => {
      if (!dom.plainView.hidden || dom.panel.classList.contains("is-open")) return;
      if (window.innerWidth >= 861) {
        openIslandPanel();
      } else {
        showToast("Ketuk papan pulau atau tombol Aksi untuk membuka Pulau Awal.", 3200);
      }
    }, 550);
  } catch (error) {
    console.error("Gagal memulai dunia 3D:", error);
    dom.loading.classList.add("is-hidden");
    dom.canvas.style.display = "none";
    showPlainView("Dunia 3D gagal dimuat. Portofolio dibuka dalam Mode biasa.");
  }
}

init();
