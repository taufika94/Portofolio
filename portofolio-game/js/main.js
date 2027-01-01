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
let plainIconObserver = null;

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
          <a href="mailto:${contact.email}">${icon("mail", true)}Hubungi Saya</a>
        </div>
        <div class="pill-row plain-hero-tags">
          ${profile.tags.map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
      <div class="plain-hero-side">
        <img class="plain-hero-img" src="${profile.photo}" alt="Foto profil Taufika Retno Wulan" width="400" height="400" fetchpriority="high" />
        <p class="plain-status"><span aria-hidden="true"></span>${escapeHtml(profile.status)}</p>
      </div>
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
    <div class="plain-shots-block">
      <h4 class="plain-shots-title">Screenshots</h4>
      <div class="plain-shots">
        ${d.screenshots.map((shot) => `<img src="${shot.src}" alt="${escapeHtml(shot.alt)}" loading="lazy" width="1400" height="900" />`).join("")}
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

  const projectsHtml = projects
    .map((project) => `
      <article class="plain-project">
        <img src="${project.image}" alt="${escapeHtml(project.shortTitle)}" loading="lazy" width="1400" height="900" />
        <div class="plain-project-body">
          <div class="plain-project-meta">
            <span class="project-badge">${escapeHtml(project.badge)}</span>
            <span class="project-tag">${escapeHtml(project.tag)}</span>
          </div>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.description)}</p>
          ${project.detail ? projectDetailHtml(project) : ""}
          <div class="plain-links">
            ${project.links
              .map((link) =>
                link.url === "#"
                  ? `<span class="pill pill-coral">Figma Prototype: link belum tersedia di data lama</span>`
                  : `<a href="${link.url}" target="_blank" rel="noopener">${icon("arrow", true)}${escapeHtml(link.label)}</a>`,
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
    <section class="plain-section" id="plain-why" aria-labelledby="plain-why-title">
      ${sectionHead("plain-why-title", "Ringkasan", "Kenapa Saya?")}
      <div class="plain-grid cols-2">${whyHtml}</div>
    </section>
    <section class="plain-section" id="plain-about" aria-labelledby="plain-about-title">
      ${sectionHead("plain-about-title", "Profil", "Tentang Saya")}
      <article class="plain-card plain-about-card">
        <h3>${escapeHtml(about.tagline)}</h3>
        ${about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </article>
      <div class="plain-grid cols-3">${aboutSpecs}</div>
    </section>
    <section class="plain-section" id="plain-projects" aria-labelledby="plain-projects-title">
      ${sectionHead("plain-projects-title", "Karya terpilih", "Featured Projects")}
      <div class="plain-projects">${projectsHtml}</div>
    </section>
    <section class="plain-section" id="plain-exp" aria-labelledby="plain-exp-title">
      ${sectionHead("plain-exp-title", "Perjalanan", "Experience")}
      <div class="plain-grid cols-2">${experienceHtml}</div>
    </section>
    <section class="plain-section" id="plain-cert" aria-labelledby="plain-cert-title">
      ${sectionHead("plain-cert-title", "Pengakuan", "Certifications")}
      <div class="plain-grid cols-2">${certHtml}</div>
    </section>
    <section class="plain-section" id="plain-poster" aria-labelledby="plain-poster-title">
      ${sectionHead("plain-poster-title", "Desain visual", "Posters & Design")}
      <div class="plain-posters">${postersHtml}</div>
    </section>
    <section class="plain-section" id="plain-skills" aria-labelledby="plain-skills-title">
      ${sectionHead("plain-skills-title", "Keahlian", "Expertise")}
      <div class="plain-grid cols-4">${skillsHtml}</div>
    </section>
    <section class="plain-section" id="plain-edu" aria-labelledby="plain-edu-title">
      ${sectionHead("plain-edu-title", "Pendidikan", "Education")}
      <div class="plain-grid cols-2">${educationHtml}</div>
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
  primePlainIcons();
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
  dom.plainView.addEventListener("pointerdown", (event) => {
    const trigger = event.target.closest(".plain-card, .plain-links a, .plain-top a, .plain-top button");
    if (!trigger) return;
    const iconEl = trigger.querySelector(".plain-icon");
    if (!iconEl) return;
    iconEl.classList.remove("is-tapped");
    void iconEl.offsetWidth;
    iconEl.classList.add("is-tapped");
    window.setTimeout(() => iconEl.classList.remove("is-tapped"), 750);
  });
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
