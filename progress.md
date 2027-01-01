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
