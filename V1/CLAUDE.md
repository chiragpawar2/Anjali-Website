# Move with Anjali — V1

Marketing site for **Anjali Langade**, a 500-hour Yoga Alliance certified Ashtanga Vinyasa
teacher in Bangalore. **V1 is the saved, finished version — treat it as frozen.** New work
happens in `../V2/`. Only change V1 if the user explicitly asks.

## Project

Self-contained static site. No build step, no framework, no dependencies.

| Path | Purpose |
|---|---|
| `index.html` | The whole site — markup, `<style>`, `<script>` |
| `assets/` | 20 web-optimised photos + `flow.mp4`; every file is used, nothing outside this folder is referenced |
| `.claude/launch.json` | Preview server `anjali-v1` → `python3 -m http.server 7801` |

Raw originals live in the shared `../Images/` folder (not in git, not used at runtime).

## Run

```bash
python3 -m http.server 7801
```

Open http://localhost:7801 (run from this folder).

## Design

Benchmarked against **thestudiobyjuliegranger.com** (measured with headless Chrome at
1440×900 and 390×844): full-bleed founder hero, Newsreader headlines with an italic second
line, taupe ink on white/cream, 10px cards, 20px panels, 6px buttons.

- Tokens (`:root`): `--ink #463E3B`, `--cream #FDF9E6`, `--band #F6F5EF`, `--foot #E4E0D8`
- Fonts (Google Fonts): **Newsreader** (headings) + **Open Sans** (body)
- Gutters: 50px desktop, 24px ≤960px, 16px ≤700px. Breakpoints: 1100 / 960 / 700.
- Section titles 42px desktop / ~27px phone; hero headline 64px / 38px.

## Page order

1. Nav — links left, wordmark centred, "Book a session" right; translucent taupe bar over the hero, white when scrolled. Phones: hamburger opens `#mmenu` (kept outside the header on purpose — a blurred header would trap a fixed menu).
2. Hero — full-bleed temple Eka Pada Rajakapotasana (`hero-full.jpg`, phone `hero-full-mobile.jpg`); phone copy sits low so her face stays clear.
3. Facts — 4 icon facts.
4. The practice — 4 staggered numbered cards (Alignment, Breath, Flow, Stillness) + "Move with Anjali by Anjali Langade" intro over a faint "A" watermark. Phones: stacked rows, image left.
5. For you — 3 persona cards (New to yoga / Building a steady practice [video] / Deepening your Ashtanga). Phones: swipe row with arrows.
6. The Ashtanga method — photo panel with frosted-glass card.
7. Stronger, steadier, more at ease — centred photo panel + Body / Mind / Breath cards.
8. How a session works — 4 steps.
9. Sessions & fees — 4 cards with what's covered and a WhatsApp "Enquire" deep link.
10. About (founder) — photo half / cream half, 6 bullets.
11. FAQ — centred accordion, one open at a time.
12. Instagram strip → Contact (form composes a WhatsApp or email message; nothing is stored).
13. Footer — link columns, health note, giant "MOVE WITH ANJALI", closing photo.
14. Phones: sticky "Book a session / WhatsApp" bar (hidden at top, near contact/footer, and while the menu is open).

## Content rules (from the user)

- Light, minimal, premium. No logo mark before the wordmark.
- Never mention engineering education or languages.
- Four offerings must show what's covered and a fee. **Fees are placeholders (`₹ set fee`) — never invent prices.** Same for testimonials, press and the in-person address.
- Contact: `anjalilangade@gmail.com`, +91 90114 18493 (WhatsApp `wa.me/919011418493`), Instagram `@anuja_297`, LinkedIn `anjali-langade`.

## Known gaps

- Fees, testimonials and in-person location still need real information.
- Hero source photo is only 1204px wide (upscaled + sharpened).
- `og:image` / `twitter:image` URLs point to the repo root (`/mywebsite/assets/...`); update if this version is ever deployed from its own path.

## Verify

After any change, check desktop and phone (1440×900 and 390×844): no horizontal scroll,
tap targets ≥44px, text contrast ≥4.5:1, all assets load, menu and sticky bar behave.

## Workspace (outside this folder)

- This folder is its own project inside the git repo `anjalilangade/mywebsite` (branch `main`). All Claude files for it live here: `CLAUDE.md` and `.claude/`.
- `../V2/` is the next version — a separate project (own `CLAUDE.md`, preview on port 7802). Don't edit it from here unless asked.
- `../Images/` is the shared raw photo library (1.3 GB, gitignored) — source material only; never link to it from a page.
- There is no `index.html` at the repo root. GitHub Pages serves the root, so agree with the user what to publish before any push.
- Never commit or serve secrets: keep `token.txt`, `*.token`, `*.pem`, `secrets/` out of site folders and out of git.
