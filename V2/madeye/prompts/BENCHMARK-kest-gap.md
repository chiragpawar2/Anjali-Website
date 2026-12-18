# Benchmark: Jonah Kest reference vs our generations (updated 2026-09-14, after pulling the real assets)

## What the reference actually is (this changes everything)
Pulled from become-a-yogi.com/about. The hero is NOT one photograph. It is three layers:

1. `references/ref-kest-backdrop.jpg` - the studio backdrop alone, subject removed. A big soft, COOL off-white glow
   (measured rgb 230,232,231 at the top - neutral light grey-white, not cream, not amber) shaped like a wide arc.
   The bottom ~45% is dark chocolate floor/wall (rgb ~76,40,26) and the subject's own shadow rises up the middle
   as a soft cone. Very low noise (std 1.9) - it is soft, not grainy.
2. `references/ref-kest-cutout.png` - Jonah cut out with transparency, FULL lotus pose, hands resting on knees.
   Lighting on him: one hard, warm spotlight from the front-above that hits ONLY the face, neck, shoulders and upper
   chest. It ends in a sharp horizontal shadow line across the chest - everything below (torso, arms, legs) is deep
   brown, almost black. THAT is the "shadow on half the body". Skin in the lit zone is warm caramel-bronze.
3. The page title sits between the two layers, and the browser viewport crops the composite at his hips.
   `references/ref-kest-composite.jpg` = layers 1+2 flattened (use this as the Mad Eye style reference).

## Why rounds 1-3 missed
- I described the look in words; Mad Eye never saw the picture. Now it can.
- R1/R2: single backlight, face in shadow, amber or blown-out backdrop. R3: sepia paper texture on all sides,
  soft light, no hard chest shadow line. None had the hard top-front spotlight with the shadow cut across the chest,
  and none had the cool grey-white glow with a dark bottom half.

## How to reach it
Match the site's construction instead of fighting for one perfect photo:
1. Generate Anjali as the CUTOUT layer: full lotus, hands on knees (same pose as her real photo IMG_3402), hard warm
   spotlight from front-above lighting only face/neck/shoulders/upper chest with a sharp shadow line across the chest,
   everything below deep brown. Half-sleeve, wide-neck dark brown top. Plain background so it can be cut out.
   Reference images for Mad Eye: ref-kest-composite.jpg (style + lighting), IMG_3402 + face photo (likeness).
2. Build the backdrop as its own layer (generate once with Mad Eye from ref-kest-backdrop.jpg, or make it in CSS:
   cool off-white radial glow over dark chocolate, soft cone shadow behind her).
3. Compose in the page: backdrop -> title -> cutout, crop at the hips via the hero height. Same as the reference.

Backdrop target numbers: top rgb ~230/232/231, floor rgb ~76/40/26, no pure white, noise std ~2.
