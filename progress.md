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
