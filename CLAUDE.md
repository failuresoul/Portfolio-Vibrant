# CLAUDE.md — The Lantern Crown

## Project
A cinematic, game-like showcase portfolio for Nurul Absar Shadik (CSE undergrad, KUET, Bangladesh; ML, LLM safety, Bangla NLP).
His professional site is https://shadikwebsite.netlify.app — this one is the spectacular companion. It must always link back to it.

## Priority
Main audience: companies and hiring managers. Lead with production engineering: live demos, tests, CI/CD, architecture, role in the team. The Iron Forge is the capital of the realm. Research is secondary: show the known facts briefly and don't ask for the missing ones.

## Concept (original IP — never copy any film, series or game)
Dark medieval epic. The visitor explores a realm on a 3D war table. Kingdoms = his work:
- Scholars' Keep (KUET) — origin, education, About
- Bastion of Guardrails — ScriptGuard (LLM guardrail testing)
- The Bangla Marches — BLP-2027 shared tasks
- Quantvale — Qwen2.5-Math precision/quantization study
- Jute Fields of Ashar — jute disease detection paper (ECCE 2027)
- The Iron Forge — engineering builds (JudgeMate, CampusHive, EduCore, ConfPulse, Niryo robot, etc.)
- The Healing Springs — EMG + webcam rehab gaming study
Sigil: a golden lantern above a river, on crimson. Papers = battles. Skills = armory. Timeline = seasons. Co-authors = credits.

## Content rules
- ALL real content comes from content/*.json (copied from the professional site). Never invent facts, numbers, venues or co-authors. Missing → show nothing and log `TODO` at build.
- Story text (lore, titles) may be fantasy; every fact inside it must be real and must also be shown in plain words (e.g. "Battle report: 84.3–85.3% on GSM8K").

## Look
Colors: iron #2B2D31, night #141518, crimson #7A1E1E, candle gold #D9A441, frost #9FB8C8, parchment #E8DCC0, ink #2A2118.
Fonts (self-hosted): Cinzel (titles), EB Garamond (body), Cinzel Decorative only for the main title.
Effects: embers, snow, torch flicker, banner cloth, fog, bloom. Rich and cinematic, never cheap: no emoji, no stock "gamer" neon, no Comic-style fonts.

## Stack
Vite + React 19 (JavaScript), react-router-dom, @react-three/fiber, @react-three/drei, @react-three/postprocessing, three,
gsap (cutscenes, UI timelines), lenis (smooth scroll on story pages), howler (audio), zustand (game state), CSS Modules.
3D models: CC0 only (Kenney, Quaternius, Poly Pizza CC0) or built from code. Audio: CC0 / royalty-free only. Record every asset with source + license in ASSETS.md.

## Non-negotiables
- "Skip intro" always visible during cinematics. Sound starts muted until the user turns it on.
- A "Simple version" link on every screen → https://shadikwebsite.netlify.app
- prefers-reduced-motion and low-end devices get a 2D parchment-map fallback with the same content.
- Desktop: keyboard + mouse; mobile: touch; optional gamepad.
- First meaningful screen < 3 s on 4G; total initial JS ≤ 350 kB gzip; heavy 3D loads lazily with a progress bar.
- No secrets in code.

## How to work
Plan first, keep each task scoped, run `npm run lint` and `npm run build` before finishing, and end with: what changed, TODOs, how to test, and a Conventional Commit message.
