# Progress Log

### [2027-01-01] Progress #1: Install skills and configure agent rules

- Context: User wants skills from `skill.md` installed, project progress memory, global agent configuration, and mandatory verification with auto-push via RTK.
- Changes:
  - Verified 9 global skills exist in OpenCode and Gemini configs: antislop, antislop-code, antislop-copywriting, antislop-human, antislop-layoutmobile, antislop-ui, caveman, rtk, unslop.
  - Installed 18 local Three.js skills into `.agents/skills/` from `CloudAI-X/threejs-skills` with `skills-lock.json`.
  - Created project `AGENTS.md` with project-specific binding rules and known gaps.
  - Created this `progress.md`.
  - Updated global OpenCode `AGENTS.md` with always-active skill and explicit auto-push rules; fixed Gemini rules staging conflict.
- Verification: Skill folder count 18; global progress script `progress.mjs` checked; `rtk git status` reviewed.
- Status: done

### [2027-01-01] Progress #2: Disable automatic GitHub push

- Context: User asked to stop automatic push to GitHub after every change.
- Changes:
  - Updated project `AGENTS.md`: commits stay automatic, `rtk git push` only on explicit user request.
  - Updated global OpenCode `AGENTS.md` and Gemini `GEMINI.md` plus `rules/AGENTS.md` with the same no-auto-push rule.
- Verification: `rtk git diff` reviewed; no push executed; remote stays at `d022612`.
- Status: done

### [2027-01-01] Progress #3: Build game portfolio prototype stage 2

- Context: Tahap 2 disetujui. Prototipe dunia 3D, maskot, dan Pulau Awal dibuat di `portofolio-game/`.
- Changes:
  - Added `index.html`, `styles.css`, `js/main.js`, `js/data/content.js` (isi lengkap h.html), `js/domain/gameState.js`, `js/adapters/world.js`, `mascot.js`, `audio.js`.
  - Vendored Three.js r188 (`vendor/three.module.js`, `three.core.js`) dan 14 gambar teroptimasi di `assets/images/`.
  - Pulau Awal: maskot Tufi (jalan, lompat, kedip, lambai, reaksi klik), 3 bintang, papan pulau, awan, pulau tetangga, panel HTML, peta 9 pulau, HUD desktop, bottom bar mobile, kontrol sentuh, Mode biasa lengkap.
  - Mode biasa berisi seluruh konten h.html: proyek, detail Innagroup dan ML, pengalaman, sertifikasi, poster, keahlian, pendidikan, kontak, CV.
- Verification: Puppeteer desktop/mobile/WebGL-off/reduced-motion pass; 0 console error; 0 overflow 390px; panel dan gambar Mode biasa valid.
- Status: done, menunggu persetujuan tahap 2 sebelum lanjut tahap 3
### [2027-01-01] Progress #4: Fix image sizing and HUD overlap in game portfolio

- Context: Screenshot user showed poster and project images blown up vertically; HUD and control hint overlapped at tablet widths.
- Changes:
  - `portofolio-game/styles.css`: `img { max-width: 100% }`, `height: auto` plus aspect ratio on hero, project, screenshot, poster images; action grid and panel card text wrap; HUD grid breakpoint 1120 with compact 981-980 range; hint shifts left when panel is open.
  - `portofolio-game/js/main.js`: toggle `body.panel-open` with panel open/close.
  - `portofolio-game/index.html`: bump CSS and JS query versions to v=3.
- Verification: Puppeteer desktop 1440 poster 246x327, shot 189x118; tablet 1024 HUD rows separated; mobile hero 180x180; 0 overflow at 360/375/390/414; targets >=44 px; 0 console errors.
- Status: done
