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
  routes,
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
  starTotal: document.getElementById("starTotal"),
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
  btnPrevIsland: document.getElementById("btnPrevIsland"),
  btnNextIsland: document.getElementById("btnNextIsland"),
  islandNavLabel: document.getElementById("islandNavLabel"),
  lightbox: document.getElementById("lightbox"),
  lightboxImage: document.getElementById("lightboxImage"),
  lightboxCaption: document.getElementById("lightboxCaption"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxPrev: document.getElementById("lightboxPrev"),
  lightboxNext: document.getElementById("lightboxNext"),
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
let nearSignIndex = -1;
let nearRouteObject = null;
let plainIconObserver = null;
let gameApi = null;
let activeIslandIndex = 0;
let travel = null;
let lightboxItems = [];
let lightboxIndex = 0;
let plainInteractionsReady = false;
let timelineTicking = false;

const PROJECT_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "web", label: "Web" },
  { id: "ml", label: "Machine Learning" },
  { id: "uiux", label: "UI/UX" },
  { id: "mobile", label: "Mobile" },
];

const PROJECT_CATEGORY_BY_BADGE = {
  "Featured Project": "web",
  "Machine Learning": "ml",
  "UI/UX Design": "uiux",
  "Mobile App": "mobile",
};

const HIGHLIGHTS = [
  { value: "3.68", label: "IPK", note: "dari 4.00", icon: "cap", tone: "mint" },
  { value: "171", label: "Test pass", note: "Black Box Innagroup", icon: "chart", tone: "sky" },
  { value: "45+", label: "Fitur", note: "Website Innagroup", icon: "layers", tone: "yellow" },
  { value: "1,04%", label: "RMSE turun", note: "Rekomendasi film", icon: "trend", tone: "coral" },
  { value: "2,82%", label: "MAE turun", note: "Rekomendasi film", icon: "trend", tone: "cream" },
];

const idCardSwing = {
  card: null,
  swing: null,
  angle: 0,
  velocity: 0,
  dragging: false,
  moved: false,
  pointerId: null,
  startX: 0,
  startAngle: 0,
  lastX: 0,
  lastTime: 0,
  direction: 1,
  raf: 0,
  lastFrame: 0,
  suppressClickUntil: 0,
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const ICON_PATHS = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  chart: '<path d="M4 4v16h16"/><rect x="7" y="12" width="3" height="5" rx="1"/><rect x="12" y="8" width="3" height="9" rx="1"/><rect x="17" y="5" width="3" height="12" rx="1"/>',
  people: '<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="7" r="3.2"/><path d="M22 19v-1a4 4 0 0 0-3-3.87"/><path d="M16 4.13a3.2 3.2 0 0 1 0 6.2"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v5"/>',
  download: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 19h16"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  code: '<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13 5-2 14"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H13a1.5 1.5 0 0 1 0-3h3.5A4.5 4.5 0 0 0 21 9.5C21 5.9 17 3 12 3Z"/><circle cx="7.5" cy="10" r=".9" fill="currentColor"/><circle cx="10" cy="6.8" r=".9" fill="currentColor"/><circle cx="14.5" cy="6.8" r=".9" fill="currentColor"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 4l-1 1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1-1"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',
  arrow: '<path d="M7 17 17 7"/><path d="M9 7h8v8"/>',
  spark: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="m18.5 15 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"/>',
  trend: '<path d="m3 7 6 6 4-4 7 7"/><path d="M20 10v6h-6"/>',
};

function icon(name, inline = false) {
  const paths = ICON_PATHS[name];
  if (!paths) return "";
  return `<span class="plain-icon${inline ? " plain-icon--inline" : ""}" data-icon="${name}" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg></span>`;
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
  dom.visitedCount.textContent = String(snapshot.visitedCount);
  dom.starCount.textContent = String(snapshot.collectedCount);
  if (dom.starTotal) dom.starTotal.textContent = String(snapshot.totalStars);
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

function contactBodyHtml() {
  return `
    <p>Kantor Pos selalu buka. Kirim pesan atau lihat karya saya lewat kanal berikut.</p>
    <div class="contact-list">
      <a class="contact-link" href="mailto:${contact.email}"><span>Email</span><span>${escapeHtml(contact.email)}</span></a>
      <a class="contact-link" href="tel:+6285867393603"><span>Telepon</span><span>${escapeHtml(contact.phone)}</span></a>
      <a class="contact-link" href="${contact.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span><span>${escapeHtml(contact.linkedinLabel)}</span></a>
      <a class="contact-link" href="${contact.github}" target="_blank" rel="noopener"><span>GitHub</span><span>${escapeHtml(contact.githubLabel)}</span></a>
    </div>
    <div class="action-row">
      <a class="btn btn-yellow" href="${profile.cv}" download>Download CV</a>
      <button class="btn btn-mint" type="button" data-open-plain>Seluruh portofolio</button>
    </div>
  `;
}

function islandPanelContent(island, index) {
  if (island.id === "awal") {
    const whyHtml = whyCards
      .map((card) => `<div class="why-item"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></div>`)
      .join("");
    return {
      title: "Selamat datang di Sarang Utama",
      body: `
        ${profileHeroHtml()}
        <div class="action-row">
          <button class="btn btn-coral" type="button" data-open-contact>Hubungi saya</button>
          <a class="btn btn-yellow" href="${profile.cv}" download>Download CV</a>
          <button class="btn btn-mint" type="button" data-open-plain>Seluruh portofolio</button>
        </div>
        <div class="info-box">
          <h3>Kenapa Saya?</h3>
          <div class="why-list">${whyHtml}</div>
        </div>
        <p>Jelajahi 9 pulau lewat jembatan, bunga portal, awan lompat, kereta madu, atau peta. Kumpulkan bintang di setiap pulau.</p>
      `,
    };
  }

  if (island.id === "rumah") {
    const specs = about.specs
      .map((spec) => `
        <article class="why-item">
          <h3>${escapeHtml(spec.title)}</h3>
          <p>${escapeHtml(spec.text)}</p>
          ${spec.stack ? `<div class="pill-row">${spec.stack.map((item) => `<span class="pill pill-mint">${escapeHtml(item)}</span>`).join("")}</div>` : ""}
        </article>
      `)
      .join("");
    return {
      title: about.tagline,
      body: `
        ${profileHeroHtml()}
        <div class="info-box">
          ${about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        </div>
        <div class="panel-stack">${specs}</div>
      `,
    };
  }

  if (island.id === "bengkel") {
    const groups = skills
      .map((group) => `
        <article class="why-item">
          <h3>${escapeHtml(group.group)}</h3>
          <div class="pill-row">${group.items.map((item) => `<span class="pill pill-yellow">${escapeHtml(item)}</span>`).join("")}</div>
        </article>
      `)
      .join("");
    const why = whyCards
      .slice(0, 2)
      .map((card) => `<div class="why-item"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></div>`)
      .join("");
    return {
      title: "Perangkat dan Keahlian",
      body: `
        <div class="panel-stack">${groups}</div>
        <div class="info-box"><h3>Kenapa lengkap?</h3><div class="why-list">${why}</div></div>
      `,
    };
  }

  if (island.id === "galeri") {
    const list = projects.map(projectCardMarkup).join("");
    return { title: "Pulau Proyek", body: `<div class="panel-stack">${list}</div>` };
  }

  if (island.id === "jalur") {
    const list = experience
      .map((item) => `
        <article class="why-item">
          <h3>${escapeHtml(item.company)}</h3>
          <p><strong>${escapeHtml(item.role)}</strong></p>
          <p>${escapeHtml(item.date)}</p>
          <ul class="panel-bullets">${item.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
        </article>
      `)
      .join("");
    return { title: "Rel Perjalanan", body: `<div class="panel-stack">${list}</div>` };
  }

  if (island.id === "prestasi") {
    const list = certifications
      .map((item) => `<article class="why-item"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`)
      .join("");
    const why = whyCards
      .filter((card) => card.icon === "cap" || card.icon === "chart")
      .map((card) => `<div class="why-item"><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></div>`)
      .join("");
    return {
      title: "Menara Prestasi",
      body: `<div class="panel-stack">${list}</div><div class="info-box"><h3>Bukti kerja</h3><div class="why-list">${why}</div></div>`,
    };
  }

  if (island.id === "poster") {
    const list = posters
      .map((poster) => `
        <button class="panel-poster" type="button" data-lightbox-src="${poster.image}" data-lightbox-caption="${escapeHtml(`${poster.title} · ${poster.meta}`)}">
          <img src="${poster.image}" alt="${escapeHtml(poster.title)}" loading="lazy" width="990" height="1400" />
          <span><strong>${escapeHtml(poster.title)}</strong><small>${escapeHtml(poster.meta)}</small></span>
        </button>
      `)
      .join("");
    return {
      title: "Galeri Angin",
      body: `<p>Ketuk poster untuk membuka pratinjau ukuran besar.</p><div class="panel-poster-grid">${list}</div>`,
    };
  }

  if (island.id === "akademia") {
    const list = education
      .map((item) => `
        <article class="why-item">
          <h3>${escapeHtml(item.school)}</h3>
          <p>${escapeHtml(item.major)}</p>
          <p>${escapeHtml(item.date)}</p>
          <p><strong>${escapeHtml(item.note)}</strong></p>
        </article>
      `)
      .join("");
    return { title: "Kampus Awan", body: `<div class="panel-stack">${list}</div>` };
  }

  return { title: "Kantor Pos Lebah", body: contactBodyHtml() };
}

function projectCardMarkup(project) {
  return `
    <article class="panel-project">
      <button class="panel-project-media" type="button" data-lightbox-src="${project.image}" data-lightbox-caption="${escapeHtml(project.title)}" aria-label="Perbesar gambar ${escapeHtml(project.shortTitle)}">
        <img src="${project.image}" alt="${escapeHtml(project.shortTitle)}" loading="lazy" width="1400" height="900" />
      </button>
      <div class="panel-project-body">
        <p class="panel-project-tag">${escapeHtml(project.badge)} · ${escapeHtml(project.tag)}</p>
        <h3>${escapeHtml(project.title)}</h3>
        <p>${escapeHtml(project.description)}</p>
        ${project.detail ? `<details class="panel-details"><summary>Lihat detail proyek</summary>${projectDetailHtml(project)}</details>` : ""}
        <div class="pill-row">
          ${project.links
            .map((link) =>
              link.url === "#"
                ? `<span class="pill pill-coral">Figma Prototype: link belum tersedia di data lama</span>`
                : `<a class="pill pill-mint panel-link" href="${link.url}" target="_blank" rel="noopener">${escapeHtml(link.label)}</a>`,
            )
            .join("")}
        </div>
      </div>
    </article>
  `;
}

function openProjectPanel(projectId) {
  const project = projects.find((item) => item.id === projectId);
  if (!project) return;
  openPanel("Pulau Proyek · Proyek & Karya", project.title, `<div class="panel-stack">${projectCardMarkup(project)}</div>`);
}

function openExperiencePanel(experienceIndex) {
  const item = experience[experienceIndex];
  if (!item) return;
  openPanel(
    "Rel Perjalanan · Pengalaman",
    item.company,
    `<div class="panel-stack"><article class="why-item"><h3>${escapeHtml(item.role)}</h3><p>${escapeHtml(item.date)}</p><ul class="panel-bullets">${item.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul></article></div>`,
  );
}

function openRouteChooser(routeList) {
  const buttons = routeList
    .map(
      (route) =>
        `<button class="btn btn-yellow route-choice" type="button" data-route-id="${route.id}">${escapeHtml(route.label)} ke ${escapeHtml(route.destinationLabel)}</button>`,
    )
    .join("");
  openPanel(
    "Kebun Keahlian · Portal Bunga",
    "Pilih Tujuan Portal",
    `<p>Bunga sudah mekar. Pilih jalan yang ingin dibuka.</p><div class="action-row route-choices">${buttons}</div>`,
  );
}

function openIslandPanel(index = activeIslandIndex) {
  const idx = Math.max(0, Math.min(islands.length - 1, Number.isInteger(index) ? index : activeIslandIndex));
  const island = islands[idx];
  const content = islandPanelContent(island, idx);
  openPanel(`${island.name} · ${island.section}`, content.title, content.body);
  gameState.visit(island.id);
}

function openContactPanel() {
  openPanel("Kantor Pos Lebah · Kontak", "Hubungi Taufika", contactBodyHtml());
}

function renderMapList() {
  dom.mapList.innerHTML = islands
    .map((island, index) => {
      const current = index === activeIslandIndex;
      const visited = gameState.hasVisited(island.id);
      const tag = current ? "Sekarang" : visited ? "Kunjungi" : "Lompat";
      return `
        <li>
          <button class="map-item${current ? " is-current" : ""}" type="button" data-island-index="${index}" ${current ? 'aria-current="true"' : ""}>
            <span>${index + 1}. ${escapeHtml(island.name)}<span class="map-section">${escapeHtml(island.section)}</span></span>
            <span class="map-tag">${tag}</span>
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

let lightboxTrigger = null;

function updateLightbox() {
  const item = lightboxItems[lightboxIndex];
  if (!item) return;
  const caption = item.dataset.lightboxCaption || "";
  dom.lightboxImage.src = item.dataset.lightboxSrc || "";
  dom.lightboxImage.alt = caption;
  dom.lightboxCaption.textContent = caption;
  const multiple = lightboxItems.length > 1;
  dom.lightboxPrev.hidden = !multiple;
  dom.lightboxNext.hidden = !multiple;
}

function openLightboxFrom(trigger) {
  const scope = !dom.plainView.hidden ? dom.plainView : dom.panelBody;
  const items = [...scope.querySelectorAll("[data-lightbox-src]")].filter((item) => item.getClientRects().length > 0);
  const index = items.indexOf(trigger);
  if (index < 0) return;
  lightboxItems = items;
  lightboxIndex = index;
  lightboxTrigger = trigger;
  updateLightbox();
  dom.lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  dom.lightboxClose.focus();
}

function openPosterLightbox(index) {
  const safeIndex = Math.max(0, Math.min(posters.length - 1, Number(index) || 0));
  lightboxItems = posters.map((poster) => ({
    dataset: {
      lightboxSrc: poster.image,
      lightboxCaption: `${poster.title} · ${poster.meta}`,
    },
  }));
  lightboxIndex = safeIndex;
  lightboxTrigger = null;
  updateLightbox();
  dom.lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  dom.lightboxClose.focus();
}

function closeLightbox() {
  if (dom.lightbox.hidden) return;
  dom.lightbox.hidden = true;
  document.body.classList.remove("lightbox-open");
  if (lightboxTrigger instanceof HTMLElement) lightboxTrigger.focus();
  lightboxTrigger = null;
}

function stepLightbox(direction) {
  if (!lightboxItems.length) return;
  lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
  updateLightbox();
}

function toggleSound() {
  const next = !gameState.snapshot().audioEnabled;
  audio.setEnabled(next);
  gameState.setAudio(next);
  showToast(next ? "Suara dinyalakan." : "Suara dimatikan.", 1400);
  if (next) audio.play("hello");
}

function sectionHead(id, kicker, title) {
  return `
    <header class="plain-section-head">
      <p class="plain-kicker">${escapeHtml(kicker)}</p>
      <h2 id="${id}">${escapeHtml(title)}</h2>
    </header>
  `;
}

function plainHeroHtml() {
  return `
    <section class="plain-hero" id="plain-hero" aria-labelledby="plain-hero-title">
      <div class="plain-hero-copy">
        <p class="plain-kicker">${escapeHtml(profile.role)}</p>
        <h1 id="plain-hero-title">${escapeHtml(profile.name)}</h1>
        <p class="plain-hero-lead">${escapeHtml(profile.heroText)}</p>
        <div class="plain-links plain-hero-cta">
          <a class="plain-cta-primary" href="${profile.cv}" download>${icon("download", true)}Download CV</a>
          <a href="#plain-projects">${icon("folder", true)}Lihat Project</a>
        </div>
        <ul class="plain-contact-list">
          <li><a href="mailto:${contact.email}">${icon("mail", true)}${escapeHtml(contact.email)}</a></li>
          <li><a href="tel:+6285867393603">${icon("phone", true)}${escapeHtml(contact.phone)}</a></li>
          <li><a href="${contact.linkedin}" target="_blank" rel="noopener">${icon("link", true)}${escapeHtml(contact.linkedinLabel)}</a></li>
          <li><a href="${contact.github}" target="_blank" rel="noopener">${icon("code", true)}${escapeHtml(contact.githubLabel)}</a></li>
        </ul>
        <div class="pill-row plain-hero-tags">
          ${profile.tags.map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
      <div class="plain-hero-side">
        <div class="plain-lanyard">
          <div class="plain-lanyard-swing">
            <span class="plain-lanyard-strap" aria-hidden="true"></span>
            <span class="plain-lanyard-clip" aria-hidden="true"></span>
            <button class="plain-id-card" type="button" aria-label="Kartu identitas ${escapeHtml(profile.name)}. Klik untuk mengayun, atau tarik kartunya.">
              <span class="plain-id-top">
                <span class="plain-id-brand" aria-hidden="true">T</span>
                <span class="plain-id-label">Kartu Anggota</span>
              </span>
              <img class="plain-id-photo" src="${profile.photo}" alt="Foto profil ${escapeHtml(profile.name)}" width="400" height="400" fetchpriority="high" draggable="false" />
              <span class="plain-id-name">${escapeHtml(profile.name)}</span>
              <span class="plain-id-role">${escapeHtml(profile.role)}</span>
              <span class="plain-id-status"><span aria-hidden="true"></span>${escapeHtml(profile.status)}</span>
              <span class="plain-id-stripes" aria-hidden="true"></span>
            </button>
          </div>
        </div>
        <p class="plain-lanyard-hint">Klik kartu untuk mengayun, tarik untuk menariknya.</p>
      </div>
    </section>
  `;
}

function plainHighlightsHtml() {
  return `
    <section class="plain-highlights" aria-label="Angka sorotan">
      ${HIGHLIGHTS.map((item) => `
        <article class="plain-highlight tone-${item.tone}">
          <div class="plain-highlight-top">${icon(item.icon)}<span>${escapeHtml(item.note)}</span></div>
          <strong>${escapeHtml(item.value)}</strong>
          <p>${escapeHtml(item.label)}</p>
        </article>
      `).join("")}
    </section>
  `;
}

function projectCardHtml(project) {
  const category = PROJECT_CATEGORY_BY_BADGE[project.badge] || "web";
  const linksHtml = project.links
    .map((link) =>
      link.url === "#"
        ? `<span class="pill pill-coral">Figma Prototype: link belum tersedia di data lama</span>`
        : `<a href="${link.url}" target="_blank" rel="noopener">${icon("arrow", true)}${escapeHtml(link.label)}</a>`,
    )
    .join("");
  const detailHtml = project.detail ? projectDetailHtml(project) : `<p>${escapeHtml(project.description)}</p>`;
  return `
    <div class="project-card-wrap" data-project-category="${category}" data-project-id="${project.id}">
      <div class="project-flip">
        <article class="plain-project project-front">
          <button class="plain-project-media" type="button" data-lightbox-src="${project.image}" data-lightbox-caption="${escapeHtml(project.title)}" aria-label="Perbesar gambar ${escapeHtml(project.shortTitle)}">
            <img src="${project.image}" alt="${escapeHtml(project.shortTitle)}" loading="lazy" width="1400" height="900" />
          </button>
          <div class="plain-project-body">
            <div class="plain-project-meta">
              <span class="project-badge">${escapeHtml(project.badge)}</span>
              <span class="project-tag">${escapeHtml(project.tag)}</span>
            </div>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.description)}</p>
            <div class="plain-links">${linksHtml}</div>
            <button class="project-flip-btn" type="button" data-flip-project aria-expanded="false">
              ${icon("layers", true)}<span>Lihat detail proyek</span>
            </button>
          </div>
        </article>
        <article class="plain-project project-back" aria-hidden="true" inert>
          <div class="plain-project-body project-back-body">
            <div class="plain-project-meta">
              <span class="project-badge">${escapeHtml(project.badge)}</span>
              <span class="project-tag">${escapeHtml(project.tag)}</span>
            </div>
            <h3>${escapeHtml(project.title)}</h3>
            ${detailHtml}
            <div class="plain-links">${linksHtml}</div>
            <button class="project-flip-btn" type="button" data-flip-project aria-expanded="true">
              ${icon("layers", true)}<span>Kembali ke depan</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  `;
}

function skillMarqueeHtml() {
  const items = skills.flatMap((group) => group.items);
  const groupHtml = items.map((item) => `<span class="skill-marquee-pill">${escapeHtml(item)}</span>`).join("");
  return `
    <div class="skill-marquee" aria-label="Marquee keahlian">
      <div class="skill-marquee-track">
        <div class="skill-marquee-group">${groupHtml}</div>
        <div class="skill-marquee-group" aria-hidden="true">${groupHtml}</div>
      </div>
    </div>
  `;
}

function setProjectFlip(card, flipped, focus = false) {
  const flip = card.querySelector(".project-flip");
  const front = card.querySelector(".project-front");
  const back = card.querySelector(".project-back");
  if (!flip || !front || !back) return;
  flip.classList.toggle("is-flipped", flipped);
  front.inert = flipped;
  back.inert = !flipped;
  front.setAttribute("aria-hidden", String(flipped));
  back.setAttribute("aria-hidden", String(!flipped));
  for (const button of card.querySelectorAll("[data-flip-project]")) {
    button.setAttribute("aria-expanded", String(flipped));
  }
  if (focus) {
    const target = (flipped ? back : front).querySelector("[data-flip-project]");
    target?.focus({ preventScroll: true });
  }
}

function applyProjectFilter(filter) {
  const cards = [...dom.plainMain.querySelectorAll(".project-card-wrap")];
  let visible = 0;
  for (const button of dom.plainMain.querySelectorAll("[data-project-filter]")) {
    const active = button.dataset.projectFilter === filter;
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("is-active", active);
  }
  for (const card of cards) {
    const match = filter === "all" || card.dataset.projectCategory === filter;
    card.hidden = !match;
    if (match) {
      visible += 1;
    } else {
      setProjectFlip(card, false);
    }
  }
  const status = document.getElementById("projectFilterStatus");
  if (status) {
    status.textContent = filter === "all"
      ? `Menampilkan semua ${visible} proyek`
      : `Menampilkan ${visible} dari ${cards.length} proyek`;
  }
}

function updatePlainTimeline() {
  if (dom.plainView.hidden) return;
  const timeline = dom.plainMain.querySelector(".plain-timeline");
  const progress = document.getElementById("plainTimelineProgress");
  if (!timeline) return;
  const viewRect = dom.plainView.getBoundingClientRect();
  const rect = timeline.getBoundingClientRect();
  const trigger = viewRect.top + dom.plainView.clientHeight * 0.72;
  const ratio = Math.min(1, Math.max(0, (trigger - rect.top) / Math.max(rect.height, 1)));
  if (progress) progress.style.height = `${(ratio * 100).toFixed(2)}%`;
  for (const item of timeline.querySelectorAll("[data-timeline-item]")) {
    item.classList.toggle("is-active", item.getBoundingClientRect().top < trigger);
  }
}

function scheduleTimelineUpdate() {
  if (timelineTicking) return;
  timelineTicking = true;
  requestAnimationFrame(() => {
    timelineTicking = false;
    updatePlainTimeline();
  });
}

function updateIdCardTransform() {
  if (!idCardSwing.swing) return;
  idCardSwing.swing.style.setProperty("--swing-angle", `${idCardSwing.angle.toFixed(2)}deg`);
}

function resetPlainIdCard() {
  cancelAnimationFrame(idCardSwing.raf);
  idCardSwing.raf = 0;
  idCardSwing.angle = 0;
  idCardSwing.velocity = 0;
  idCardSwing.dragging = false;
  idCardSwing.moved = false;
  idCardSwing.pointerId = null;
  idCardSwing.swing?.classList.remove("is-dragging");
  updateIdCardTransform();
}

function startIdCardPhysics() {
  if (reducedMotion || idCardSwing.raf || idCardSwing.dragging) return;
  idCardSwing.lastFrame = performance.now();
  const step = (now) => {
    idCardSwing.raf = 0;
    if (dom.plainView.hidden || idCardSwing.dragging || reducedMotion) return;
    const dt = Math.min(0.032, Math.max(0.001, (now - idCardSwing.lastFrame) / 1000));
    idCardSwing.lastFrame = now;
    const stiffness = 34;
    const damping = 2.1;
    idCardSwing.velocity += (-stiffness * idCardSwing.angle - damping * idCardSwing.velocity) * dt;
    idCardSwing.angle += idCardSwing.velocity * dt;
    if (Math.abs(idCardSwing.angle) < 0.12 && Math.abs(idCardSwing.velocity) < 1.2) {
      idCardSwing.angle = 0;
      idCardSwing.velocity = 0;
      updateIdCardTransform();
      return;
    }
    updateIdCardTransform();
    idCardSwing.raf = requestAnimationFrame(step);
  };
  idCardSwing.raf = requestAnimationFrame(step);
}

function initPlainInteractions() {
  if (plainInteractionsReady) return;
  plainInteractionsReady = true;

  const card = dom.plainMain.querySelector(".plain-id-card");
  const swing = dom.plainMain.querySelector(".plain-lanyard-swing");
  if (card && swing) {
    idCardSwing.card = card;
    idCardSwing.swing = swing;
    const clampAngle = (value) => Math.max(-62, Math.min(62, value));
    card.addEventListener("click", (event) => {
      if (reducedMotion) return;
      if (performance.now() < idCardSwing.suppressClickUntil) {
        event.preventDefault();
        return;
      }
      idCardSwing.direction *= -1;
      idCardSwing.velocity += idCardSwing.direction * 170;
      startIdCardPhysics();
    });
    card.addEventListener("pointerdown", (event) => {
      if (reducedMotion || (event.pointerType === "mouse" && event.button !== 0)) return;
      cancelAnimationFrame(idCardSwing.raf);
      idCardSwing.raf = 0;
      idCardSwing.dragging = true;
      idCardSwing.moved = false;
      idCardSwing.pointerId = event.pointerId;
      idCardSwing.startX = event.clientX;
      idCardSwing.startAngle = idCardSwing.angle;
      idCardSwing.lastX = event.clientX;
      idCardSwing.lastTime = performance.now();
      idCardSwing.velocity = 0;
      try {
        card.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can fail for synthetic events.
      }
      swing.classList.add("is-dragging");
    });
    card.addEventListener("pointermove", (event) => {
      if (!idCardSwing.dragging || event.pointerId !== idCardSwing.pointerId) return;
      const dx = event.clientX - idCardSwing.startX;
      if (Math.abs(dx) > 5) idCardSwing.moved = true;
      const now = performance.now();
      const dt = Math.max(0.008, (now - idCardSwing.lastTime) / 1000);
      const instant = ((event.clientX - idCardSwing.lastX) / dt) * 0.22;
      idCardSwing.lastX = event.clientX;
      idCardSwing.lastTime = now;
      idCardSwing.angle = clampAngle(idCardSwing.startAngle + dx * 0.22);
      idCardSwing.velocity = clampAngle(instant) * 0.9;
      updateIdCardTransform();
    });
    const endDrag = (event) => {
      if (!idCardSwing.dragging) return;
      if (event.pointerId !== undefined && event.pointerId !== idCardSwing.pointerId) return;
      idCardSwing.dragging = false;
      idCardSwing.pointerId = null;
      swing.classList.remove("is-dragging");
      try {
        card.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer capture may already be released.
      }
      if (idCardSwing.moved) {
        idCardSwing.suppressClickUntil = performance.now() + 350;
        if (Math.abs(idCardSwing.velocity) < 20) idCardSwing.velocity = idCardSwing.angle >= 0 ? 60 : -60;
        startIdCardPhysics();
      } else if (event.type === "pointercancel") {
        idCardSwing.angle = 0;
        updateIdCardTransform();
      } else {
        idCardSwing.angle = idCardSwing.startAngle;
        updateIdCardTransform();
      }
    };
    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);
    card.addEventListener("lostpointercapture", (event) => {
      if (idCardSwing.dragging) endDrag(event);
    });
  }

  dom.plainMain.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-project-filter]");
    if (filterButton) {
      applyProjectFilter(filterButton.dataset.projectFilter || "all");
      return;
    }
    const flipButton = event.target.closest("[data-flip-project]");
    if (flipButton) {
      const wrap = flipButton.closest(".project-card-wrap");
      if (wrap) setProjectFlip(wrap, !wrap.querySelector(".project-flip")?.classList.contains("is-flipped"), true);
    }
  });

  dom.plainView.addEventListener("scroll", scheduleTimelineUpdate, { passive: true });
  window.addEventListener("resize", scheduleTimelineUpdate);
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
    <div class="plain-shots-block">
      <h4 class="plain-shots-title">Screenshots</h4>
      <div class="plain-shots">
        ${d.screenshots.map((shot) => `
          <button class="plain-shot" type="button" data-lightbox-src="${shot.src}" data-lightbox-caption="${escapeHtml(shot.alt)}" aria-label="Perbesar ${escapeHtml(shot.alt)}">
            <img src="${shot.src}" alt="${escapeHtml(shot.alt)}" loading="lazy" width="1400" height="900" />
          </button>
        `).join("")}
      </div>
    </div>
  `;
}

function renderPlainView() {
  if (plainRendered) return;
  plainRendered = true;
  dom.plainView.classList.add("js-plain-icons");

  const whyHtml = whyCards
    .map((card) => `<article class="plain-card"><div class="plain-card-head">${icon(card.icon)}<h3>${escapeHtml(card.title)}</h3></div><p>${escapeHtml(card.text)}</p></article>`)
    .join("");

  const aboutIcons = ["code", "briefcase", "link"];
  const aboutSpecs = about.specs
    .map((spec, index) => `
      <article class="plain-card">
        <div class="plain-card-head">${icon(aboutIcons[index] || "spark")}<h3>${escapeHtml(spec.title)}</h3></div>
        <p>${escapeHtml(spec.text)}</p>
        ${spec.stack ? `<div class="pill-row">${spec.stack.map((item) => `<span class="pill pill-mint">${escapeHtml(item)}</span>`).join("")}</div>` : ""}
      </article>
    `)
    .join("");

  const projectsHtml = projects.map(projectCardHtml).join("");
  const projectFilterHtml = `
    <div class="project-filter-bar">
      <div class="project-filter" role="group" aria-label="Filter proyek">
        ${PROJECT_FILTERS.map((filter) => `
          <button class="project-filter-btn${filter.id === "all" ? " is-active" : ""}" type="button" data-project-filter="${filter.id}" aria-pressed="${filter.id === "all"}">${escapeHtml(filter.label)}</button>
        `).join("")}
      </div>
      <p class="project-filter-status" id="projectFilterStatus" aria-live="polite">Menampilkan semua ${projects.length} proyek</p>
    </div>
  `;

  const experienceHtml = experience
    .map((item) => `
      <article class="plain-card plain-timeline-item" data-timeline-item>
        <span class="plain-timeline-dot" aria-hidden="true"></span>
        <div class="plain-card-head">${icon("briefcase")}<h3>${escapeHtml(item.company)}</h3></div>
        <p class="plain-timeline-date">${escapeHtml(item.date)}</p>
        <p><strong>${escapeHtml(item.role)}</strong></p>
        <ul>${item.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>
    `)
    .join("");

  const certHtml = certifications
    .map((item) => `<article class="plain-card"><div class="plain-card-head">${icon("cap")}<h3>${escapeHtml(item.title)}</h3></div><p>${escapeHtml(item.text)}</p></article>`)
    .join("");

  const postersHtml = posters
    .map((poster) => `
      <button class="plain-poster" type="button" data-lightbox-src="${poster.image}" data-lightbox-caption="${escapeHtml(`${poster.title} · ${poster.meta}`)}" aria-label="Perbesar poster ${escapeHtml(poster.title)}">
        <img src="${poster.image}" alt="${escapeHtml(poster.title)}" loading="lazy" width="990" height="1400" />
        <div>
          <h3>${escapeHtml(poster.title)}</h3>
          <p>${escapeHtml(poster.meta)}</p>
        </div>
      </button>
    `)
    .join("");

  const skillIcons = ["phone", "code", "palette", "heart"];
  const skillsHtml = skills
    .map((group, index) => `
      <article class="plain-card">
        <div class="plain-card-head">${icon(skillIcons[index] || "spark")}<h3>${escapeHtml(group.group)}</h3></div>
        <div class="pill-row">${group.items.map((item) => `<span class="pill pill-yellow">${escapeHtml(item)}</span>`).join("")}</div>
      </article>
    `)
    .join("");

  const educationIcons = ["book", "cap"];
  const educationHtml = education
    .map((item, index) => `
      <article class="plain-card">
        <div class="plain-card-head">${icon(educationIcons[index] || "cap")}<h3>${escapeHtml(item.school)}</h3></div>
        <p>${escapeHtml(item.major)}</p>
        <p>${escapeHtml(item.date)}</p>
        <p><strong>${escapeHtml(item.note)}</strong></p>
      </article>
    `)
    .join("");

  dom.plainMain.innerHTML = `
    ${plainHeroHtml()}
    ${plainHighlightsHtml()}
    <section class="plain-section" id="plain-why" aria-labelledby="plain-why-title">
      ${sectionHead("plain-why-title", "Ringkasan", "Kenapa Saya?")}
      <div class="plain-grid cols-2 plain-bento-why">${whyHtml}</div>
    </section>
    <section class="plain-section" id="plain-about" aria-labelledby="plain-about-title">
      ${sectionHead("plain-about-title", "Profil", "Tentang Saya")}
      <div class="plain-about-bento">
        <article class="plain-card plain-about-card">
          <h3>${escapeHtml(about.tagline)}</h3>
          ${about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        </article>
        <div class="plain-about-aside">
          <p class="plain-aside-kicker">Aksi cepat</p>
          <div class="plain-links plain-about-cta">
            <a href="#plain-projects">${icon("folder", true)}Lihat Project</a>
            <a href="mailto:${contact.email}">${icon("mail", true)}Hubungi Saya</a>
          </div>
        </div>
      </div>
      <div class="plain-grid cols-3 plain-bento-specs">${aboutSpecs}</div>
    </section>
    <section class="plain-section" id="plain-projects" aria-labelledby="plain-projects-title">
      ${sectionHead("plain-projects-title", "Karya terpilih", "Featured Projects")}
      ${projectFilterHtml}
      <div class="plain-projects">${projectsHtml}</div>
    </section>
    <section class="plain-section" id="plain-exp" aria-labelledby="plain-exp-title">
      ${sectionHead("plain-exp-title", "Perjalanan", "Experience")}
      <div class="plain-timeline">
        <div class="plain-timeline-rail" aria-hidden="true"><span class="plain-timeline-progress" id="plainTimelineProgress"></span></div>
        <div class="plain-timeline-list">${experienceHtml}</div>
      </div>
    </section>
    <section class="plain-section" id="plain-cert" aria-labelledby="plain-cert-title">
      ${sectionHead("plain-cert-title", "Pengakuan", "Certifications")}
      <div class="plain-grid cols-2 plain-bento-cert">${certHtml}</div>
    </section>
    <section class="plain-section" id="plain-poster" aria-labelledby="plain-poster-title">
      ${sectionHead("plain-poster-title", "Desain visual", "Posters & Design")}
      <div class="plain-posters">${postersHtml}</div>
    </section>
    <section class="plain-section" id="plain-skills" aria-labelledby="plain-skills-title">
      ${sectionHead("plain-skills-title", "Keahlian", "Expertise")}
      ${skillMarqueeHtml()}
      <div class="plain-grid cols-4 plain-bento-skills">${skillsHtml}</div>
    </section>
    <section class="plain-section" id="plain-edu" aria-labelledby="plain-edu-title">
      ${sectionHead("plain-edu-title", "Pendidikan", "Education")}
      <div class="plain-grid cols-2 plain-bento-edu">${educationHtml}</div>
    </section>
    <footer class="plain-footer" id="plain-contact">
      <div class="plain-footer-copy">
        <p class="plain-kicker">Kontak</p>
        <h2>Mari terhubung</h2>
        <p>${escapeHtml(footer.copyright)}</p>
      </div>
      <div class="plain-links">
        <a class="plain-cta-primary" href="mailto:${contact.email}">${icon("mail", true)}Email</a>
        <a href="${profile.cv}" download>${icon("download", true)}Download CV</a>
        <a href="${contact.linkedin}" target="_blank" rel="noopener">${icon("link", true)}LinkedIn</a>
        <a href="${contact.github}" target="_blank" rel="noopener">${icon("code", true)}GitHub</a>
      </div>
    </footer>
  `;
}

function primePlainIcons() {
  const icons = [...dom.plainView.querySelectorAll(".plain-icon")];
  if (!icons.length) return;
  if (plainIconObserver) plainIconObserver.disconnect();
  icons.forEach((el, index) => {
    el.classList.remove("is-inview", "is-tapped");
    el.style.setProperty("--icon-delay", `${(index % 4) * 70}ms`);
  });
  if (reducedMotion || !("IntersectionObserver" in window)) {
    icons.forEach((el) => el.classList.add("is-inview"));
    return;
  }
  plainIconObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-inview");
      plainIconObserver.unobserve(entry.target);
    }
  }, { root: dom.plainView, threshold: 0.2 });
  icons.forEach((el) => plainIconObserver.observe(el));
}

function showPlainView(reasonText) {
  renderPlainView();
  dom.plainView.hidden = false;
  closePanel();
  if (rendererRef) rendererRef.setAnimationLoop(null);
  initPlainInteractions();
  resetPlainIdCard();
  primePlainIcons();
  updatePlainTimeline();
  if (reasonText) showToast(reasonText, 3200);
}

function hidePlainView() {
  dom.plainView.hidden = true;
  resetPlainIdCard();
  if (rendererRef && animationCallback) {
    rendererRef.setAnimationLoop(animationCallback);
  }
}

function handleLightboxTrigger(target) {
  const trigger = target.closest("[data-lightbox-src]");
  if (!trigger) return false;
  openLightboxFrom(trigger);
  return true;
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
  dom.btnPrevIsland.addEventListener("click", () => gameApi?.stepIsland(-1));
  dom.btnNextIsland.addEventListener("click", () => gameApi?.stepIsland(1));
  dom.panelBody.addEventListener("click", (event) => {
    if (handleLightboxTrigger(event.target)) return;
    if (event.target.closest("[data-open-contact]")) {
      openContactPanel();
      return;
    }
    const routeButton = event.target.closest("[data-route-id]");
    if (routeButton) {
      gameApi?.travelRoute(routeButton.dataset.routeId);
      return;
    }
    if (event.target.closest("[data-open-plain]")) showPlainView();
  });
  dom.plainView.addEventListener("pointerdown", (event) => {
    const trigger = event.target.closest(".plain-card, .plain-highlight, .plain-links a, .plain-contact-list a, .plain-top a, .plain-top button, .project-flip-btn, .project-filter-btn");
    if (!trigger) return;
    const iconEl = trigger.querySelector(".plain-icon");
    if (!iconEl) return;
    iconEl.classList.remove("is-tapped");
    void iconEl.offsetWidth;
    iconEl.classList.add("is-tapped");
    window.setTimeout(() => iconEl.classList.remove("is-tapped"), 750);
  });
  dom.plainView.addEventListener("click", (event) => {
    handleLightboxTrigger(event.target);
  });
  dom.mapList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-island-index]");
    if (!button || button.disabled) return;
    const index = Number(button.dataset.islandIndex);
    closeMap();
    gameApi?.travelTo(index, { openPanel: true });
  });
  dom.mapDialog.addEventListener("click", (event) => {
    if (event.target === dom.mapDialog) closeMap();
  });
  dom.lightboxClose.addEventListener("click", closeLightbox);
  dom.lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  dom.lightboxNext.addEventListener("click", () => stepLightbox(1));
  dom.lightbox.addEventListener("click", (event) => {
    if (event.target === dom.lightbox) closeLightbox();
  });
  let lightboxTouchX = null;
  dom.lightbox.addEventListener("touchstart", (event) => {
    lightboxTouchX = event.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  dom.lightbox.addEventListener("touchend", (event) => {
    if (lightboxTouchX === null) return;
    const deltaX = lightboxTouchX - (event.changedTouches[0]?.clientX ?? lightboxTouchX);
    lightboxTouchX = null;
    if (Math.abs(deltaX) > 50) stepLightbox(deltaX > 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (!dom.lightbox.hidden) {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") stepLightbox(-1);
      else if (event.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if (event.key === "Escape" && dom.panel.classList.contains("is-open") && !dom.mapDialog.open) {
      closePanel();
    }
  });
}

function setupTouchControls() {
  const bindHold = (element, onDown, onUp) => {
    const down = (event) => {
      event.preventDefault();
      gameApi?.skipTravel();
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
    if (gameApi?.skipTravel()) return;
    if (mascotRef) {
      mascotRef.jump();
      audio.play("jump");
    }
  });
  dom.touchAction.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (gameApi?.skipTravel()) return;
    handleAction();
  });
  return touch;
}

function handleAction() {
  if (!mascotRef) return;
  if (nearRouteObject) {
    gameApi?.travelRoute?.(nearRouteObject.route.id);
    return;
  }
  if (nearSignIndex >= 0) {
    openIslandPanel(nearSignIndex);
  } else {
    mascotRef.react();
    mascotRef.wave();
    audio.play("hello");
    showToast("Tufi melambai! Senang bertemu.", 1600);
  }
}

function initCursor() {
  if (reducedMotion) return;

  const TRAIL_DISTANCE = 14;
  const POLLEN_COLORS = ["#ffd45c", "#8ee3b5", "#8fd3ff", "#ff7a6b", "#ffe9a8"];
  const TEXT_SELECTOR = [
    "p", "li", "h1", "h2", "h3", "h4", "h5", "h6", "span", "strong", "small", "b", "i", "em",
    "label", "blockquote", "pre", "code", "dd", "dt", "figcaption", "address", "cite", "q", "time",
  ].join(", ");
  const FORM_SELECTOR = "input, textarea, select, option, label, [contenteditable='true']";
  const INTERACTIVE_SELECTOR = "button, a[href], summary, [role='button'], [role='link']";

  const trailLayer = document.createElement("div");
  trailLayer.className = "cursor-fx-layer";
  trailLayer.setAttribute("aria-hidden", "true");
  const pollenLayer = document.createElement("div");
  pollenLayer.className = "pollen-layer";
  pollenLayer.setAttribute("aria-hidden", "true");
  const bee = document.createElement("div");
  bee.className = "bee-cursor";
  bee.setAttribute("aria-hidden", "true");
  bee.innerHTML = `
    <div class="bee-facing">
      <div class="bee-spin">
        <svg viewBox="0 0 64 64" width="48" height="48" focusable="false">
          <g class="bee-wing bee-wing-back">
            <ellipse cx="27" cy="18" rx="11" ry="7" transform="rotate(-28 27 18)" fill="#d9f1ff" stroke="#332b5c" stroke-width="2.5" />
          </g>
          <g class="bee-wing bee-wing-front">
            <ellipse cx="38" cy="16" rx="10" ry="6.5" transform="rotate(-12 38 16)" fill="#ffffff" stroke="#332b5c" stroke-width="2.5" />
          </g>
          <path d="M51 31c3-3 5-5 7-8M50 28c1-3 2-5 2-7" stroke="#332b5c" stroke-width="2.2" fill="none" stroke-linecap="round" />
          <path class="bee-stinger" d="M15 36l-8 2 8 4z" fill="#332b5c" />
          <ellipse cx="33" cy="37" rx="18" ry="12" fill="#ffd45c" stroke="#332b5c" stroke-width="3" />
          <path d="M25 26c-2 7-2 15 0 22M34 25c-2 8-2 16 0 24" stroke="#332b5c" stroke-width="4.5" fill="none" stroke-linecap="round" />
          <circle cx="48" cy="34" r="9" fill="#ffd45c" stroke="#332b5c" stroke-width="3" />
          <circle cx="52" cy="32" r="2.2" fill="#332b5c" />
          <circle cx="54" cy="38" r="2.5" fill="#ff7a6b" opacity="0.75" />
        </svg>
      </div>
    </div>
  `;
  document.body.append(trailLayer, pollenLayer, bee);

  const state = {
    x: -100,
    y: -100,
    angle: 0,
    visible: false,
    lastTrailX: -100,
    lastTrailY: -100,
  };

  function hideBee() {
    if (!state.visible && !document.documentElement.classList.contains("bee-cursor-on")) return;
    state.visible = false;
    document.documentElement.classList.remove("bee-cursor-on");
    bee.classList.remove("is-visible", "is-over-button");
  }

  function spawnHoney(x, y) {
    const dot = document.createElement("span");
    dot.className = "honey-dot";
    const size = 5 + Math.random() * 3;
    dot.style.left = `${x + (Math.random() - 0.5) * 5}px`;
    dot.style.top = `${y + (Math.random() - 0.5) * 5}px`;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.addEventListener("animationend", () => dot.remove(), { once: true });
    trailLayer.appendChild(dot);
    while (trailLayer.childElementCount > 26) trailLayer.firstElementChild?.remove();
  }

  function spawnPollen(x, y) {
    while (pollenLayer.childElementCount > 40) pollenLayer.firstElementChild?.remove();
    const count = 8;
    for (let index = 0; index < count; index += 1) {
      const spark = document.createElement("span");
      spark.className = `pollen-spark${index % 3 === 0 ? " is-star" : ""}`;
      const angle = (Math.PI * 2 * index) / count + Math.random() * 0.5;
      const distance = 26 + Math.random() * 34;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * distance + 8}px`);
      spark.style.setProperty("--rot", `${Math.round(Math.random() * 160 - 80)}deg`);
      spark.style.setProperty("--size", `${5 + Math.random() * 5}px`);
      spark.style.setProperty("--color", POLLEN_COLORS[index % POLLEN_COLORS.length]);
      spark.addEventListener("animationend", () => spark.remove(), { once: true });
      pollenLayer.appendChild(spark);
    }
  }

  function updatePointer(event) {
    if (event.pointerType !== "mouse") return;
    const target = event.target instanceof Element ? event.target : null;
    const usesFormCursor = Boolean(target?.closest(FORM_SELECTOR));
    const usesTextCursor = !usesFormCursor && !target?.closest(INTERACTIVE_SELECTOR) && Boolean(target?.closest(TEXT_SELECTOR));
    if (usesFormCursor || usesTextCursor) {
      hideBee();
      state.x = event.clientX;
      state.y = event.clientY;
      return;
    }

    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (state.visible && Math.hypot(dx, dy) > 1.2) state.angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    state.x = event.clientX;
    state.y = event.clientY;

    const interactive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
    bee.style.setProperty("--bee-x", `${state.x}px`);
    bee.style.setProperty("--bee-y", `${state.y}px`);
    bee.style.setProperty("--bee-angle", `${state.angle.toFixed(1)}deg`);
    if (!state.visible) {
      state.visible = true;
      document.documentElement.classList.add("bee-cursor-on");
      bee.classList.add("is-visible");
      state.lastTrailX = state.x;
      state.lastTrailY = state.y;
    }
    bee.classList.toggle("is-over-button", interactive);

    if (Math.hypot(state.x - state.lastTrailX, state.y - state.lastTrailY) >= TRAIL_DISTANCE) {
      state.lastTrailX = state.x;
      state.lastTrailY = state.y;
      spawnHoney(state.x, state.y);
    }
  }

  document.addEventListener("pointermove", updatePointer, { passive: true });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") {
      updatePointer(event);
    } else if (event.pointerType === "touch" || event.pointerType === "pen") {
      hideBee();
      spawnPollen(event.clientX, event.clientY);
    }
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", hideBee);
  window.addEventListener("blur", hideBee);
}

async function init() {
  initCursor();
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

    const world = createWorld(scene, islands, {
      routes,
      data: {
        profile,
        about,
        whyCards,
        projects,
        experience,
        certifications,
        posters,
        skills,
        education,
        contact,
        footer,
      },
    });
    worldRef = world;

    setLoading(72, "Membangunkan Tufi...");
    await waitFrame();

    const mascot = createMascot();
    mascotRef = mascot;
    const startX = world.islands[0].x;
    mascot.group.position.set(startX, 0, 0.6);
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
    const ARRIVAL_Z = 0.6;

    function updateNavUi() {
      const baseIndex = travel ? travel.targetIndex : activeIslandIndex;
      const island = islands[baseIndex];
      if (dom.islandNavLabel) {
        dom.islandNavLabel.textContent = travel
          ? `Menuju ${island.name}`
          : `Pulau ${baseIndex + 1}/${islands.length} · ${island.name}`;
      }
      if (dom.btnPrevIsland) dom.btnPrevIsland.disabled = baseIndex <= 0;
      if (dom.btnNextIsland) dom.btnNextIsland.disabled = baseIndex >= islands.length - 1;
    }

    function buildTravelPath(fromX, fromZ, targetX) {
      const points = [];
      const push = (x, z) => {
        const last = points[points.length - 1];
        if (last && Math.hypot(x - last.x, z - last.z) < 0.03) return;
        points.push({ x, z });
      };
      push(fromX, fromZ);
      push(fromX, 0);
      push(targetX, 0);
      push(targetX, ARRIVAL_Z);
      const cumulative = [0];
      let total = 0;
      for (let i = 1; i < points.length; i += 1) {
        total += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
        cumulative.push(total);
      }
      return { points, cumulative, total: Math.max(total, 0.001) };
    }

    function buildDirectTravelPath(fromX, fromZ, targetX, targetZ) {
      const distance = Math.hypot(targetX - fromX, targetZ - fromZ);
      return {
        points: [
          { x: fromX, z: fromZ },
          { x: targetX, z: targetZ },
        ],
        cumulative: [0, distance],
        total: Math.max(distance, 0.001),
      };
    }

    function sampleTravelPath(state, distance) {
      const { points, cumulative, total } = state;
      const target = Math.max(0, Math.min(total, distance));
      let index = 1;
      while (index < points.length - 1 && cumulative[index] < target) index += 1;
      const a = points[index - 1];
      const b = points[index];
      const segment = cumulative[index] - cumulative[index - 1] || 1;
      const t = (target - cumulative[index - 1]) / segment;
      return {
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
        dx: b.x - a.x,
        dz: b.z - a.z,
      };
    }

    function finishTravel(skipped = false, openPanelAfter = true) {
      if (!travel) return;
      const state = travel;
      travel = null;
      const last = state.points[state.points.length - 1];
      mascot.group.position.x = last.x;
      mascot.group.position.y = 0;
      mascot.group.position.z = last.z;
      mascot.setWalking(false);
      if (skipped || reducedMotion) {
        const aspect = window.innerWidth / window.innerHeight;
        const baseDistance = aspect < 0.75 ? 18 : aspect < 1.5 ? 21 : 17.5;
        const distance = baseDistance * zoom;
        clockTarget.set(last.x, 0.95, last.z * 0.5);
        cameraDesired.set(clockTarget.x, clockTarget.y + distance * 0.52, clockTarget.z + distance);
        camera.position.copy(cameraDesired);
        cameraLook.copy(clockTarget);
        camera.lookAt(cameraLook);
      }
      activeIslandIndex = state.targetIndex;
      gameState.visit(islands[activeIslandIndex].id);
      updateNavUi();
      audio.play("hello");
      if (skipped) showToast(`Tiba di ${islands[activeIslandIndex].name}.`, 1500);
      if (openPanelAfter && state.openPanel) {
        if (state.targetProject) openProjectPanel(state.targetProject);
        else openIslandPanel(activeIslandIndex);
      }
    }

    function travelToRoute(routeId, { openPanel = true } = {}) {
      const route = world.routes.find((item) => item.id === routeId);
      if (!route) return;
      const target = islands.findIndex((island) => island.id === route.to);
      if (target < 0) return;
      if (travel) finishTravel(true, false);
      closePanel();
      if (route.type === "flower" && route.flowerId) {
        const source = world.islands.find((island) => island.id === route.from);
        if (source) world.bloomFlower(source.index, route.flowerId);
      }
      const targetIsland = world.islands[target];
      const path = buildDirectTravelPath(
        mascot.group.position.x,
        mascot.group.position.z,
        targetIsland.x,
        ARRIVAL_Z,
      );
      const lift = route.type === "cloud" || route.type === "return" ? 2.7 : route.type === "flower" ? 0.9 : 0;
      const duration = reducedMotion ? 0.01 : Math.min(1.9, Math.max(0.75, path.total * 0.055));
      travel = {
        ...path,
        startedAt: performance.now(),
        duration,
        targetIndex: target,
        openPanel,
        targetProject: route.targetProject || null,
        mode: route.type,
        lift,
        routeId: route.id,
      };
      mascot.group.position.y = 0;
      updateNavUi();
      audio.play("jump");
      showToast(`${route.label} membuka jalan ke ${route.destinationLabel}.`, 1800);
    }

    function travelTo(targetIndex, { openPanel = true } = {}) {
      const target = Math.max(0, Math.min(islands.length - 1, Number(targetIndex)));
      if (!Number.isFinite(target)) return;
      if (travel) finishTravel(true, false);
      const targetIsland = world.islands[target];
      const nearTargetCenter = Math.hypot(mascot.group.position.x - targetIsland.x, mascot.group.position.z) <= world.playRadius + 0.35;
      if (target === activeIslandIndex && nearTargetCenter) {
        if (openPanel) openIslandPanel(target);
        updateNavUi();
        return;
      }
      closePanel();
      const path = buildTravelPath(mascot.group.position.x, mascot.group.position.z, targetIsland.x);
      const duration = reducedMotion ? 0.01 : Math.min(1.6, Math.max(0.7, path.total * 0.07));
      travel = { ...path, startedAt: performance.now(), duration, targetIndex: target, openPanel };
      updateNavUi();
      audio.play("jump");
    }

    function skipTravel() {
      if (!travel) return false;
      finishTravel(true, true);
      return true;
    }

    function stepIsland(direction) {
      if (travel) finishTravel(true, false);
      const target = activeIslandIndex + direction;
      if (target < 0 || target >= islands.length) {
        showToast(direction > 0 ? "Ini pulau terakhir. Buka peta untuk lompat ke pulau lain." : "Ini pulau pertama. Buka peta untuk lompat ke pulau lain.", 1800);
        updateNavUi();
        return;
      }
      travelTo(target, { openPanel: true });
    }

    gameApi = { travelTo, travelRoute: travelToRoute, stepIsland, skipTravel };
    updateNavUi();
    if (new URLSearchParams(window.location.search).has("debug")) {
      window.__portfolioGame = {
        world,
        mascot,
        camera,
        travelTo: (index) => travelTo(index, { openPanel: true }),
        travelRoute: (routeId) => travelToRoute(routeId),
        getTravel: () => travel,
        getActiveIslandIndex: () => activeIslandIndex,
        debugPick: (clientX, clientY) => {
          const rect = dom.canvas.getBoundingClientRect();
          pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects([...world.pickables, mascot.group], true);
          return hits.slice(0, 8).map((item) => {
            const marker = findMarker(item.object);
            return {
              distance: Number(item.distance.toFixed(2)),
              name: item.object.name,
              parentName: item.object.parent?.name || "",
              marker: marker ? { ...marker.userData } : null,
              islandIndex: item.object.userData?.islandIndex ?? null,
              point: item.point.toArray().map((n) => Number(n.toFixed(2))),
            };
          });
        },
      };
    }

    function collectStarItem(item) {
      if (gameState.hasStar(item.id)) return;
      const added = gameState.collectStar(item.id);
      if (!added) return;
      item.collect();
      audio.play("star");
      const localCount = world.collectables.filter(
        (entry) => entry.islandId === item.islandId && gameState.hasStar(entry.id),
      ).length;
      showToast(`Bintang terkumpul! ${localCount}/3 di ${item.islandName}.`);
      if (localCount >= 3) {
        window.setTimeout(() => {
          celebrate(accentColors);
          showToast(`Tiga bintang ${item.islandName} lengkap!`, 3000);
        }, 320);
      }
    }

    function findCollectable(object) {
      let current = object;
      while (current) {
        const found = world.collectables.find((entry) => entry.hitObject === current);
        if (found) return found;
        current = current.parent;
      }
      return null;
    }

    function findIslandIndex(object) {
      let current = object;
      while (current) {
        if (current.userData && Number.isInteger(current.userData.islandIndex)) return current.userData.islandIndex;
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

    function findMarker(object) {
      let current = object;
      while (current) {
        const data = current.userData;
        if (data) {
          if (data.routeId || data.routeIds || data.flowerId) return current;
          if (data.action || data.projectId || data.toggleId) return current;
          if (Number.isInteger(data.experienceIndex) || Number.isInteger(data.posterIndex)) return current;
        }
        current = current.parent;
      }
      return null;
    }

    function handleMarker(marker) {
      if (marker.userData.routeId) {
        travelToRoute(marker.userData.routeId);
        return true;
      }
      if (marker.userData.routeIds) {
        const matches = world.routes.filter((route) => marker.userData.routeIds.includes(route.id));
        if (matches.length === 1) travelToRoute(matches[0].id);
        else if (matches.length > 1) openRouteChooser(matches);
        return true;
      }
      if (marker.userData.flowerId) {
        const flowerId = marker.userData.flowerId;
        const islandIndex = findIslandIndex(marker);
        if (islandIndex === null) return false;
        const flower = world.bloomFlower(islandIndex, flowerId);
        const matches = world.routes.filter(
          (route) => route.from === islands[islandIndex].id && route.flowerId === flowerId,
        );
        if (matches.length === 1) {
          travelToRoute(matches[0].id);
        } else if (matches.length > 1) {
          openRouteChooser(matches);
        } else if (flower) {
          audio.play("star");
          showToast(`Bunga ${flower.label} mekar.`, 1800);
        }
        return true;
      }
      if (marker.userData.action === "download-cv") {
        const link = document.createElement("a");
        link.href = profile.cv;
        link.download = "";
        document.body.appendChild(link);
        link.click();
        link.remove();
        audio.play("star");
        showToast("CV Taufika diunduh.", 1800);
        return true;
      }
      if (marker.userData.toggleId) {
        const message = world.interact(marker.userData.toggleId);
        audio.play("hello");
        showToast(message || "Aksi selesai.", 2200);
        return true;
      }
      if (marker.userData.projectId) {
        openProjectPanel(marker.userData.projectId);
        return true;
      }
      if (Number.isInteger(marker.userData.experienceIndex)) {
        openExperiencePanel(marker.userData.experienceIndex);
        return true;
      }
      if (Number.isInteger(marker.userData.posterIndex)) {
        openPosterLightbox(marker.userData.posterIndex);
        return true;
      }
      return false;
    }

    function handleCanvasTap(clientX, clientY) {
      if (!dom.lightbox.hidden) return;
      const rect = dom.canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets = [...world.pickables, mascot.group];
      const hits = raycaster.intersectObjects(targets, true);
      if (!hits.length) return;
      for (const item of hits) {
        const hit = item.object;
        const star = findCollectable(hit);
        if (star) {
          collectStarItem(star);
          return;
        }
        const marker = findMarker(hit);
        if (marker && handleMarker(marker)) return;
      }
      for (const item of hits) {
        const hit = item.object;
        const islandIndex = findIslandIndex(hit);
        if (islandIndex !== null) {
          if (islandIndex === activeIslandIndex && !travel) openIslandPanel(islandIndex);
          else travelTo(islandIndex, { openPanel: true });
          return;
        }
      }
      const last = hits[0].object;
      if (isDescendantOf(last, mascot.group)) {
        mascot.react();
        mascot.wave();
        audio.play("hello");
        showToast("Tufi melambai! Senang bertemu.", 1600);
      }
    }

    dom.canvas.addEventListener("pointerdown", (event) => {
      if (skipTravel()) {
        pointerStart = null;
        return;
      }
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
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          stepIsland(dx < 0 ? 1 : -1);
          return;
        }
        swipeMotion.x = dx / 48;
        swipeMotion.z = dy / 48;
        swipeMotion.time = 0.36;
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
      if (!dom.lightbox.hidden) return;
      if (!dom.plainView.hidden) {
        if (event.key === "Escape") hidePlainView();
        return;
      }
      if (travel && (movementKeys.has(event.code) || event.code === "Escape")) {
        event.preventDefault();
        if (!event.repeat) skipTravel();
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

    function updateActiveIslandFromPosition() {
      const px = mascot.group.position.x;
      const pz = mascot.group.position.z;
      for (let i = 0; i < world.islands.length; i += 1) {
        const island = world.islands[i];
        if (Math.hypot(px - island.x, pz) <= world.playRadius + 0.35) {
          if (i !== activeIslandIndex) {
            activeIslandIndex = i;
            gameState.visit(island.id);
            updateNavUi();
          }
          return;
        }
      }
    }

    function animate() {
      timerRef.update();
      const delta = Math.min(timerRef.getDelta(), 0.05);
      const elapsed = timerRef.getElapsed();

      if (travel) {
        const progress = Math.min(1, (performance.now() - travel.startedAt) / 1000 / travel.duration);
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const sample = sampleTravelPath(travel, travel.total * eased);
        mascot.group.position.x = sample.x;
        mascot.group.position.z = sample.z;
        if (Math.abs(sample.dx) + Math.abs(sample.dz) > 0.001) {
          const targetAngle = Math.atan2(sample.dx, sample.dz);
          mascot.group.rotation.y = lerpAngle(mascot.group.rotation.y, targetAngle, 1 - Math.exp(-14 * delta));
        }
        const lift = travel.lift || 0;
        mascot.group.position.y = lift ? Math.sin(Math.PI * progress) * lift : 0;
        mascot.setWalking(progress < 1);
        if (progress >= 1) finishTravel(false, true);
      } else {
        let moveX = 0;
        let moveZ = 0;
        if (keys.has("KeyA") || keys.has("ArrowLeft") || touch.left) moveX -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight") || touch.right) moveX += 1;
        if (keys.has("KeyW") || keys.has("ArrowUp")) moveZ -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) moveZ += 1;

        if (swipeMotion.time > 0) {
          const strength = swipeMotion.time / 0.36;
          moveX += swipeMotion.x * strength;
          moveZ += swipeMotion.z * strength;
          swipeMotion.time = Math.max(0, swipeMotion.time - delta);
        }

        const length = Math.hypot(moveX, moveZ);
        const walking = length > 0.05;
        if (walking) {
          const nx = moveX / Math.max(1, length);
          const nz = moveZ / Math.max(1, length);
          const speed = 3.6;
          const nextX = mascot.group.position.x + nx * speed * delta;
          const nextZ = mascot.group.position.z + nz * speed * delta;
          const clamped = world.clampToWalkable(nextX, nextZ);
          mascot.group.position.x = clamped.x;
          mascot.group.position.z = clamped.z;
          const targetAngle = Math.atan2(nx, nz);
          mascot.group.rotation.y = lerpAngle(mascot.group.rotation.y, targetAngle, 1 - Math.exp(-12 * delta));
        }
        mascot.setWalking(walking);
        updateActiveIslandFromPosition();
      }

      const px = mascot.group.position.x;
      const pz = mascot.group.position.z;
      nearSignIndex = -1;
      for (let i = 0; i < world.islands.length; i += 1) {
        const island = world.islands[i];
        const distanceToSign = Math.hypot(
          px - (island.x + world.signOffset.x),
          pz - world.signOffset.z,
        );
        if (distanceToSign < 2.2) {
          nearSignIndex = i;
          break;
        }
      }
      nearRouteObject = null;
      let nearestRouteDistance = 1.75;
      for (const item of world.routeObjects) {
        const distanceToRoute = Math.hypot(px - item.position.x, pz - item.position.z);
        if (distanceToRoute < nearestRouteDistance) {
          nearestRouteDistance = distanceToRoute;
          nearRouteObject = item;
        }
      }

      if (dom.sceneHint) {
        let hint = "WASD atau panah untuk jalan, Spasi untuk lompat, klik bunga portal, awan, atau pulau untuk menyeberang.";
        if (travel) hint = `Tufi menyeberang ke ${islands[travel.targetIndex].name}. Tekan apa saja untuk melewati.`;
        else if (nearRouteObject) hint = `Dekat ${nearRouteObject.route.label}: tekan E atau Aksi untuk pergi ke ${nearRouteObject.route.destinationLabel}.`;
        else if (nearSignIndex >= 0) hint = `Dekat papan ${islands[nearSignIndex].name}: tekan E, Aksi, atau klik papan untuk membuka.`;
        if (dom.sceneHint.textContent !== hint) dom.sceneHint.textContent = hint;
      }

      const aspect = window.innerWidth / window.innerHeight;
      const baseDistance = aspect < 0.75 ? 18 : aspect < 1.5 ? 21 : 17.5;
      const distance = baseDistance * zoom;
      clockTarget.set(px, 0.95, pz * 0.5);
      cameraDesired.set(clockTarget.x, clockTarget.y + distance * 0.52, clockTarget.z + distance);
      const smooth = reducedMotion ? 1 : 1 - Math.exp(-5 * delta);
      camera.position.lerp(cameraDesired, smooth);
      cameraLook.lerp(clockTarget, smooth);
      camera.lookAt(cameraLook);

      world.setFocus(px);
      world.update(delta, elapsed);
      mascot.update(delta, elapsed);

      renderer.render(scene, camera);
    }

    animationCallback = animate;
    camera.position.set(startX, 8.2, 14.5);
    cameraLook.set(startX, 0.95, 0);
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
        showToast("Ketuk papan pulau, tombol Aksi, atau Menu cepat untuk membuka Sarang Utama.", 3200);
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
