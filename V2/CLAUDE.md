# Anjali Langade - V2 (active project)

New version of Anjali Langade's yoga website. **All work happens in this folder.** Don't edit
`../V1/` (saved version) unless the user asks. The page is built up section by section on request - don't add sections or design until asked.
Built so far, top to bottom: **hero**, **about** (`#about`), **programs** (`#sessions`), **testimonials**
(`#testimonials`), **instagram strip** and **footer** (`#contact`). Every menu anchor has a target.

## Structure

| Path | Purpose |
|---|---|
| `index.html` | The page (markup, `<style>`, `<script>`) |
| `assets/` | Final, web-sized images used by the page: `hero-meditation-card.jpg` 2140x861 + `hero-meditation-m.jpg` 900x1600 (hero), `program-01..06.jpg` (temporary card photos), `footer-beach.jpg` 1920x1260 + `footer-beach-m.jpg` 1080x1350 (footer), `ig-01..06.jpg` 720x900 (instagram strip, temporary). Older `hero-anjali-*` files from the Mad Eye round-5 hero, if present, are no longer referenced. |
| `madeye/generate.mjs` | Mad Eye image generator |
| `madeye/prompts/`, `madeye/references/` | Prompt files and reference images for generations |
| `madeye/generated/` | Timestamped Mad Eye runs + `run.json` (git-ignored) |
| `.claude/launch.json` | Preview server `anjali-v2` on port 7802 |

Keep the site self-contained: never reference `../V1/`, `../Images/`, `../Generted Images/` or `madeye/generated/`
from the page - copy a chosen, optimised image into `assets/`. Raw photos live in `../Images/`.

**One ground colour everywhere.** The user (2026-09-14) wants every fold on the same background: `--paper`
is `#fbf9f4` and `--band` / `--cream` are aliases of it. **Accent: `--accent` is `#6d665e`** (warm taupe,
from a swatch the user sent 2026-10-02; it replaced the olive `#5b6644` everywhere, favicon included).
Use the token, never a literal. Don't give a section its own tint; separate
sections with spacing and content, not colour.

**Type.** Inter for body and UI. **Fraunces** via `--serif` for every serif heading and italic accent - it
replaced Instrument Serif, which the user found "too condensed"; the user then said the serif "is coming out
well". **Caveat** via `--hand`: 600 for the wordmark, 500 for sticky-note quotes.

## Run

```bash
python3 -m http.server 7802
```

Then open http://localhost:7802 in Chrome after changes (desktop 1440x900 and phone 390x844).

## Mad Eye - image generation (strict rule)

- **Trigger phrase: "Generate using Madeye".** Make a live Mad Eye call only when the user says this
  (or clearly the same thing). Requests for a design, a hero image or "an image" are not a trigger:
  draft the prompt and wait. Never generate proactively, never make test calls, and don't switch to
  another image generator.
- **Keep the key secure.** `MADEYE_API_KEY` lives only in
  `/Users/chirag.pawar/Desktop/Pocket/Creatives/Creatives Explorations/.env` (chmod 600, git-ignored there).
  Never cat/grep/echo that file. Never print or log the key, and never copy it into this repo (public
  on GitHub), prompts, `run.json`, commits, shell exports or chat. `madeye/generate.mjs` reads it at
  runtime and redacts it from errors. Base URL, model (`gpt-image-2`) and user email come from
  `madeye.config.json` in the same folder.
- Workflow on the trigger: write the prompt to `madeye/prompts/<slug>.md`, run
  `node madeye/generate.mjs --name <slug> --prompt-file prompts/<slug>.md [--reference references/<img>] --dry-run`,
  then run the same command without `--dry-run`. Show the results, and copy the chosen image (resized)
  into `assets/` after the user picks one.
- With reference images the proven `/v1/images/edits` endpoint is used. Text-only prompts use
  `/v1/images/generations`, which is unverified until its first real run. The gateway is
  PocketFM-internal (may need VPN).

## Header

- `.brand` = **"Anjali Langade" in a handwritten font** (user request 2026-09-14, replacing "Move with
  Anjali"): Caveat 600 via `--hand`, 34px desktop / 26px phone, in `--accent`. `<title>` is "Anjali Langade | Yoga
  Instructor Bangalore". Alternatives the user was shown: Nothing You Could Do, Sacramento, Mr Dafoe,
  Homemade Apple, La Belle Aurore - swap via the Google Fonts link + `--hand`.
- `.menu` (links `#top #about #sessions #contact`), `.pill--ink` "Book a session". **The wordmark links to `#about`** (user request 2026-10-02: tapping it should open the about-me section), not to the top. Jumps scroll smoothly (disabled under `prefers-reduced-motion`) with a 24px `scroll-margin-top` on each section. Header grid has
  `column-gap: 24px`, pill `white-space: nowrap`. **Below 900px the header collapses** to wordmark + `Menu`
  button (`@media (max-width:899px)`) - at 768-899px the handwritten wordmark touched HOME and wrapped the pill.

## Hero (built) - how it works

Rounded photo card ("The Queen"-style composition). **User direction 2026-09-14:** text block at the top
left with "Book a session" just below it; the right side belongs to the photo; CTA bigger and a little lower.

- `section.hero-card`: 44px radius, `height: 100svh - 162px` (min 560 / max 820), `.card__scrim` (left-to-right
  dark fade + light bottom shade), then `div.card__copy` at `left: 8.5%; top: 13%; width: min(620px, 50%)`
  holding `h1.card__title`, `p.card__sub` and `a.pill--light` (WhatsApp).
- Headline: **"Move with *breath*, / live with (ease)"** - the user picked option C (2026-09-14) and asked that
  "breath" sit right next to "with", not wrap onto a middle line. Markup: two `span.line` (`white-space: nowrap`)
  joined by a `<br>`; Inter 700 + Fraunces italic `.it`; "ease" sits in the CSS ellipse `.ring`
  (`margin-left: -.06em`). Because the lines never wrap, the size is tuned per width so they clear her face and
  the card edge: base `clamp(44px, min(5.6vw, 9.2vh), 82px)`, <=1100px `clamp(40px, 5.2vw, 72px)`, portrait
  tablets `clamp(34px, 4.6vw, 56px)`, phones `clamp(28px, 9.2vw, 36px)`, short phones `min(32px, 8.6vw)`. Re-measure if the
  words change. Earlier headline "*Ashtanga* Yoga for Mindful (Souls)"; other options shown: "Strong body, *quiet
  mind*", "Breathe deeper. Move *freer*. Live *lighter*", "Yoga that meets you *where* you *are*".
- CTA `.pill--light`: 58px tall, 14px text, 44px below the sub-line (phones 52px / 30px gap; phones under
  700px tall 48px / 20px).
- Photo: `../Generted Images/anjali-meditation-landing-hero.png` (supplied by the user 2026-09-14, 1672x941).
  `assets/hero-meditation-card.jpg` = top 80px trimmed, cropped 80px past her right hand, then extended 900px to
  the LEFT (edge colour smoothed + low-frequency mottle + 180px crossfade). `object-position: 100% 35%`
  right-anchors it, so on every aspect ratio she stays at the right edge and narrower screens lose only the
  empty left wall. Phones: `assets/hero-meditation-m.jpg` (crop x 415-1235 scaled to 900 wide, extended upward
  the same way), bottom-anchored, top-down scrim, sub-line hidden.
- Portrait tablets `@media (min-width:768px) and (orientation:portrait)`: card `height: min(64vw, 100svh - 162px)`,
  title `clamp(34px, 4.6vw, 56px)`, sub-line hidden - a tall card cropped her hand and put the headline on her face.
- Collision check (headless Chrome, face + hand boxes from the photo vs. title lines, sub-line and button):
  1920x1080, 1536x864, 1440x900, 1366x768, 1280x720, 1024x768, 768x1024, 390x844, 375x812, 375x667, 360x780, 320x568.
- Entrance motion is wrapped in `prefers-reduced-motion: no-preference`. Copy uses only known facts.

## About (built) - how it works

Composition benchmark: the Lauren Eckstrom "A Little About Lauren" block - photo left (~27%), text column:
serif heading, one paragraph, an underlined uppercase button, then a social row.

- Heading: **"Meet Anjali, *your guide on the mat*"** (user asked for catchier text than "A Little About
  Anjali"; italic part in `em`, muted `#6e665d`).
- `section.about#about`; grid `minmax(260px,30%) 1fr` with `align-items: stretch`.
- `figure.about__photo` **takes exactly the height of the text column** (user request) - no aspect ratio on
  desktop, `min-height: 280px`; the `<img>` is `position:absolute; inset:0; object-fit:cover` so a real photo
  never changes the row height. Phones stack it as a 4:5 box. **The user will supply the photo** - until then it
  is `.about__photo--placeholder`. To swap: drop `assets/about-anjali.jpg`, replace the figure's content with
  `<img src="assets/about-anjali.jpg" alt="...">` and remove the `--placeholder` class. Pick a photo that crops
  well both near-square and 4:5 (subject centred).
- Paragraph is factual (500-Hour RYT, Ashtanga Vinyasa, breath-led, alignment-based, pranayama, all levels,
  online + Bangalore). "More about me" reveals the 5-bullet credential list (`#about-more`, `aria-expanded`).
- Social row: Instagram (`instagram.com/anuja_297`), LinkedIn (`linkedin.com/in/anjali-langade`), WhatsApp
  (`wa.me/919011418493`) as 48px white circles with a hairline border; glyphs in `--accent`, filled on hover.
- Scroll reveal via IntersectionObserver with a 4s safety net. Favicon is an inline SVG dot in `--accent`.

## Programs (built, DRAFT content) - how it works

Composition benchmark: a horizontally scrolling row of photo cards with filter chips (plus a serif title with
an italic sub-line). User feedback applied 2026-09-14: no number badges, no stagger, very light background,
small chips with the scroll arrows on the same row, shorter cards, and **minimal text on each card** ("too
much text - remove the beginner/intermediate tag and the paragraph").

- `section.programs#sessions`: `.programs__head` (title "Programs *for every stage of your practice*"), then
  `.programs__tools` - `1fr auto 1fr` grid with `.chips` centred (`data-filter`: all / ashtanga / pranayama /
  beginner / one-to-one / online, `aria-pressed`, 34px; 38px on phones with a 48px invisible tap band) and
  `.programs__bar` arrows (36px) at the right. Phones: arrows hidden, chips scroll sideways.
- `div.track#programs-track`: flex row, `scroll-snap-type: x mandatory`, hidden scrollbar, 52px above (32px
  phones). Cards `flex: 0 0 288px` (`min(74vw, 288px)` phones), ~420px tall.
- Each `article.pcard` = `figure.pcard__media` (5:6 photo + gradient + `h3.pcard__title` caption) and
  `.pcard__body` with only `.pcard__meta` (format and place) and `a.pcard__link` "Enquire ->" (44px tall,
  no underline, WhatsApp link naming the program). **Don't add level pills or brief paragraphs back.**
  `data-tags` still drives the chips (levels live there, not on the card).
- Filtering sets `hidden` on non-matching cards, shows `#programs-empty` when nothing matches, scrolls back
  to the start and re-evaluates the arrows.
- **The six programs are placeholders** (HTML comment above the track), built only from known facts. No
  fees. Photos `assets/program-01..06.jpg` are temporary copies of V1 pictures.
- To replace: edit each card's title, `.pcard__meta`, the WhatsApp `text=` and `data-tags`; drop the photo
  (5:6, ~900x1080) at `assets/program-NN.jpg` and update the `alt`. Remove a chip if no card carries its tag.

## Testimonials (built, PLACEHOLDER content) - how it works

Composition benchmark: the user's "Ce que *nos clients disent*" reference (left serif title with an italic part,
arrows top-right, a horizontal row of cards with a quote and a name). User asked for **lower height, no star
ratings, just the testimonial and the person's name, in a sticky-note pattern**.

- `section.notes#testimonials`: `.notes__head` (title "Notes *from the mat*" + `.notes__bar` arrows), then
  `div.notes__track#notes-track` (44px top padding so the tape and tilt aren't clipped).
- `figure.note` = sticky note: 272px wide, `min-height: 232px`, pastel `--note` colour and `--tilt` rotation
  cycling through five (butter, sage, blush, mist, sand) via `:nth-child(5n+k)`, a translucent tape strip
  (`::before`), curled bottom-right corner (18px radius), soft shadow; straightens and lifts on hover.
  `blockquote.note__quote` in Caveat 500 23px; `figcaption.note__name` Inter uppercase with an em dash.
- **All five quotes and names are placeholders** (HTML comment says so). Never invent testimonials - replace
  each with a real student's words and name (with permission). Keep quotes to two or three sentences so the
  notes stay short; add or remove `figure.note` freely, colours cycle automatically.
- Not linked from the menu (not requested). Phones: arrows hidden, notes `min(76vw, 272px)`.

## Instagram strip (built, PLACEHOLDER photos) - how it works

Composition benchmark: the user's "Dernières actualités *sur instagram*" reference - a left column with a
serif title (italic second line), the handle under it and prev/next arrows at its bottom, a horizontally
scrolling row of portrait photos filling the rest of the width, and a thin scroll-progress rail beneath.
Sits **above the footer** (user: "add this section above footer", 2026-10-02).

- `section.insta` > `.insta__inner` grid `minmax(230px,26%) 1fr`, left padding only so the row bleeds off
  the right edge. Left: `h2.insta__title` "Latest *on Instagram*", `a.insta__handle` "@anuja_297" (Fraunces
  italic, links to the profile), `.insta__bar` arrows pushed to the bottom with `margin-top: auto`.
- Right: `.insta__view` > `div.insta__track#insta-track` (flex, snap, hidden scrollbar, drag, arrow keys)
  holding six `a.shot` (268px wide, 4:5, 10px radius, photo zooms slightly on hover) that each open the
  Instagram profile; then `.insta__rail` with `span.insta__prog` - the scroll-progress indicator sized and
  positioned by the shared `scroller()` (its optional third argument).
- Phones: the column stacks, arrows are hidden, cards are `min(62vw, 240px)`, rail stays.
- **The six photos are placeholders** cropped from `../Images/` (HTML comment says so), not live posts.
  To use real posts: drop 4:5 images at `assets/ig-01..06.jpg`, update each `alt`, and point each `a.shot`
  `href` at its post URL. There is no Instagram API call - nothing here updates by itself.

## Offerings and Contact (built 2026-12-19)

- Page order: hero, about, programs, **offerings** (`#offerings`), testimonials, instagram, **contact** (`#contact`), footer.
- `section.offer`: **exactly four** equal tiles (user 2026-12-19: "create only 4 cards"): **1:1 Sessions, Duet
  Sessions, Corporate Workshops, Retreat Yoga Sessions**. No group-class tiles. 4 columns, 2 at <=1100px, 1 on
  phones. Each has a format line, title, three "what's covered" points (draft copy for Anjali to check),
  **"Fee on request"** (never invent fees, dates or venues) and a prefilled WhatsApp "Enquire".
- `section.contact`: contact rows plus `form#enquiry` (name, interest, message). JS composes the text and opens
  WhatsApp or a `mailto:`. There is no backend and nothing is stored. Interest options mirror the four tiles.
- Menu is Home, About, Sessions, Offerings, Testimonials, Contact. **The header now collapses below 1200px** (was
  900px) and menu gap is 24px up to 1360px, so six links never crowd.

## Footer (built)

Composition benchmark: the user's Julie Granger footer reference - a thin row (copyright + links), a giant faint
serif sign-off, then a full-bleed photo. User: use the beach photo and write "Let's move with Anjali".

- `footer.site-footer#contact` (the menu's Contact link lands here): `.footer__row` (copyright with the year
  filled by JS; email, WhatsApp, Instagram, LinkedIn links, 44px tall), `p.footer__mark` "Let's move with
  Anjali" (Fraunces, `10.4vw`, nowrap, `#ddd4c6`; phones `18vw` on two lines via `.br-m`, left-aligned), then
  `figure.footer__photo`.
- Photo: `../Images/IMG-20251012-WA0024.jpg` (dancer's pose on a beach). Desktop `assets/footer-beach.jpg`
  = 1920x1260 crop (source y 600-1860), `height: clamp(420px, 52vw, 900px)`, `object-position: 50% 56%` so
  both her raised foot and standing foot stay in frame. Phones `assets/footer-beach-m.jpg` 1080x1350
  (source x 160-1760, y 300-2300). A warm brown gradient overlay ties the cool beach tones to the palette.
- No legal pages or "made by" credits exist - don't invent them.

## Shared behaviour

- `scroller(track, arrows, progress)` in the page script wires all three horizontal rows (programs,
  testimonials, instagram): arrows scoped to their own section (`.programs .arrow`, `.notes .arrow`,
  `.insta .arrow`), step = distance between the first two visible items, disabled arrows at either end,
  mouse drag-to-scroll, ArrowLeft/Right when the track is focused, and an optional progress indicator whose
  width is the visible fraction and whose offset follows the scroll.

## Carry over from V1 (user preferences)

- Light, minimal, premium; aimed at a premium clientele. No logo mark before the wordmark.
- Never mention engineering education or languages.
- Four offerings (online group, in-person group, online 1-to-1, in-person 1-to-1) with what's covered and a fee.
  Real fees not provided yet - **never invent prices, testimonials, press or addresses**.
- Hero photos warm and neutral (colourful clashing shots were rejected).
- Phone-first quality: tap targets at least 44px, 16px form inputs, no horizontal scroll, CTA above the fold.
- Build each section against the reference the user pastes, and measure against it rather than drifting.
- Contact: `anjalilangade@gmail.com`, +91 90114 18493 (WhatsApp `wa.me/919011418493`), Instagram `@anuja_297`, LinkedIn `anjali-langade`.
