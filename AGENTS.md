# Project Agent Rules (Portofolio)

Global rules live in `C:\Users\ASUS\.config\opencode\AGENTS.md` and `C:\Users\ASUS\.gemini\config\GEMINI.md`. Those rules are mandatory and always active. This file only adds project-specific binding rules.

## Mandatory flow

- At session start, read the last 3 to 5 entries of `progress.md` via `node scripts/progress.mjs tail 5` or global script `node "$HOME/.config/opencode/scripts/progress.mjs" tail 5`. Never read the whole file.
- When the user asks about older progress, read earlier entries once via `older --query "<topic>"` or `older --index`. Reuse `.opencode/cache/progress-history.md` for the rest of the session.
- Before changing UI or behavior, read `skill.md` and `DESIGN.md` when present.
- Load `antislop` first for any UI, copy, mobile, or code-comment work, then `antislop-code`, `antislop-ui`, or `antislop-layoutmobile` as needed. `rtk` and `caveman` are always active.
- After every verified change, append one concise handover entry to `progress.md`, then stage only task-related files and commit locally via `rtk git add` and `rtk git commit`.
- Never push to GitHub automatically. Run `rtk git push` only when the user explicitly asks for it.

## Project design constraints

- Legacy pages use forest green, gold, cream with Cormorant Garamond and Plus Jakarta Sans per `DESIGN.md`. Record any deviation before applying it.
- `portofolio-game/` uses its own approved game direction: sky `#8FD3FF`, mint `#8EE3B5`, yellow `#FFD45C`, coral `#FF7A6B`, text purple `#332B5C`, fonts Fredoka and Nunito.
- Mobile navigation: fixed bottom bar only. No top navbar, sidebar, or slidebar on mobile.
- Bottom bar clearance: `padding-bottom: calc(var(--bottom-bar-height) + env(safe-area-inset-bottom, 16px))`.
- Touch targets at least 44 x 44 px with adequate spacing.
- Use `clamp()` and `dvh`, not rigid `100vh`.
- Zero horizontal overflow at 360, 375, 390, and 414 px.
- No emoji and no em dash in UI, code, comments, or docs.
- Bump asset query versions in `index.html` whenever `styles.css` or `app.js` changes.
- Three.js skills are local under `.agents\skills\`. Use them only for 3D scene work.

## Known gaps

- `DESIGN.md` is referenced by `skill.md` but does not exist in this repo yet.
- `skill.md` title mentions "The Park Townhouse"; verify wording matches this portfolio project.
- `index.html` uses Inter, while `skill.md` specifies Cormorant Garamond and Plus Jakarta Sans.
