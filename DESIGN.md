# Design plan: Drizzy Quest landing page

Sources: `GAME_FACTS.md` and the game's own art rules (`ART_BIBLE.md` §2 palette, §7 UI standards).
The page borrows the game's UI vocabulary (9-slice panels, gold ► cursor, gold name tabs, the dialogue
box) and its art. It copies no other game's UI.

## Colour (6 named colours, all from the game's "Six Palette")

| Name | Hex | Role |
|---|---|---|
| Weston Night | `#2b2d52` | Page ground. The rain-blue of the Toronto night maps. |
| Panel Ink | `#151226` | Panel and dialogue-box fill, footer ground, lightbox backdrop. |
| Label Cream | `#efe4c8` | 1 px panel borders, key caps, the cartridge-label edge. |
| Page White | `#f4f0ff` | Body text. Game text colour. |
| Cursor Gold | `#ffcf4a` | The ► cursor, the focus ring, the primary button, chapter numbers. Nothing else. |
| Dim Lilac | `#9a93b8` | Secondary text, on Panel Ink only (contrast is too low on Weston Night). |

Sprites, tiles and screenshots bring their own colours. The UI never adds more.

## Type

| Face | Role | Sizes |
|---|---|---|
| **Six Sans**, the game's own 5×7 bitmap font, converted to WOFF2 (`tools/build_pixel_font.py`) | Section name tabs (cream, not the game's gold, so gold stays for things you can press), button labels, key caps, chapter numbers, the boot screen. Short strings only, never a sentence of body copy. | Integer multiples of its 9 px em only: 18, 27, 36 px |
| **Atkinson Hyperlegible Next** (OFL, self-hosted woff2, 400/700) | Everything else: pitch, era lines, FAQ, notes, changelog. Built for legibility, which suits a page full of 1 px decoration. | 15 / 18 / 21 / 27 px |

Body scale (18 px base, ratio ~1.2): small 15, body 18, lead 21, h3 21 bold, display 27 (pitch on desktop).
Line height 1.5 for body and 1 for pixel text. Fallback for Atkinson: a local Arial `@font-face` with
`size-adjust`/`ascent-override` so the swap doesn't shift the layout. Six Sans falls back to monospace and is
preloaded (2 KB).

## Wireframes

Desktop (1440 px):

```
┌───────────────────────────────────────────────────────────────────────────┐
│ night sky (title_sky.png, ×4)                 [logo ×3 = h1]               │
│                                                                           │
│ ▓▓ Weston Road strip (real map rows, ×4) scrolling ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ▓▓▓▓▓▓▓▓▓▓  ☺→ player runs on the sidewalk  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ══════════════════ road ═════════════════════════════════════════════════ │
│      ┌[Weston Road, 2008]─────────────────────────────────────────────┐   │
│      │ Pitch (27 px)                                                  │   │
│      │ ► [Download for Windows (121 MB)]   Other platforms   v0.1.0   │   │
│      └────────────────────────────────────────────────────────────────┘   │
├───────────────────────────────────────────────────────────────────────────┤
│ [Gameplay]  trailer 16:9 (×2 = 640, or ×4)  │ 6 screenshots, 3×2 grid ×1   │
├───────────────────────────────────────────────────────────────────────────┤
│ [Eras]  overworld path, snakes 4 → 4 ← 4 →                                │
│  ①──②──③──④                                                              │
│  ⑧──⑦──⑥──⑤   each stop: sprite ×3, Ch. n, name, years, one line          │
│  ⑨──⑩──⑪──⑫                                                              │
├───────────────────────────────────────────────────────────────────────────┤
│ [Wardrobe]  6×2 slots, silhouettes, last slot "???"                        │
├───────────────────────────────────────────────────────────────────────────┤
│ [Download] platform panel: file, size, version, date, SHA-256 [Copy]       │
│            requirements │ install notes                                    │
├──────────────────────────────────┬────────────────────────────────────────┤
│ [Controls] key caps / pad         │ [FAQ] details list                     │
├──────────────────────────────────┴────────────────────────────────────────┤
│ [What's new] release notes                                                 │
├───────────────────────────────────────────────────────────────────────────┤
│ footer (Panel Ink): credits · links · press kit · disclaimer               │
└───────────────────────────────────────────────────────────────────────────┘
```

Mobile (390 px): same order, one column. The street strip is ×2 (the sprite stays readable at 32×48).
The dialogue box sits under the strip, full width, and the download button fills the box width. Screenshots
×1 (320 px) stack. The era path runs down a left rail. Wardrobe is 3 columns, controls stack, FAQ is full width.

```
┌──────────────────────┐
│ sky + logo ×1        │
│ ▓ street ×2 ▓ ☺→ ▓▓▓ │
├[Weston Road, 2008]───┤
│ pitch                │
│ [Download for Win…]  │
│ Other platforms      │
├──────────────────────┤
│ trailer ×1           │
│ shot / shot / shot   │
├──────────────────────┤
│ ① ─ name, years      │
│ │                    │
│ ② ─ …                │
├──────────────────────┤
│ ▢ ▢ ▢  wardrobe      │
│ ▢ ▢ ?                │
└──────────────────────┘
```

## Three principles for this page

1. **Integer or nothing.** Every sprite, tile, screenshot and the pixel font render at whole-number scales
   (`image-rendering: pixelated`), and moving things move in whole game pixels at the game's own frame rates
   (walk 8 fps, run 12 fps). If a size can't be an integer multiple, the art steps down a scale. It never stretches.
2. **Only the game's own UI.** A UI element can appear only if the game already has it: the 9-slice panel, the
   gold name tab, the ► menu cursor, the dialogue box, the locked silhouette in the Wardrobe. No new widget style.
   That keeps the page looking like it came out of the cartridge rather than a template.
3. **Growth you can see.** The game's first pillar (GDD §1) is that Drake's sprite changes era by era.
   The page tells the story the same way: the hero is 2008 Weston Road in the first outfit, the era path swaps
   the outfit at every stop, and the wardrobe keeps the last one hidden.

## Motion (with `apple-design`, translated to pixels)

- **Boot, ≤ 1.1 s, once per session, any key/tap skips:** Panel Ink screen → "PRESS START" in Six Sans blinks
  twice (hard on/off, 4 steps) → the screen opens in 16 px tile columns (stepped, 8 frames) onto the hero.
  The hero content is already in the DOM underneath, so nothing waits on the animation.
- **Sprite:** walks in place at 8 fps while the strip scrolls 1 game px per tick. A key or tap starts a hop:
  integer-pixel arc at 60 Hz, arms-up "celebrate" frame at the top. Pressing again mid-air restarts the hop
  from where he is (interruptible, never queued).
- **Lightbox:** opens instantly (no zoom morph), the image steps in at its integer scale, arrows swap frames.
- **Wardrobe reveal:** the sprite wipes up over the silhouette in 6 hard steps (~150 ms). Hover-out reverses
  from wherever it is.
- **Reduced motion:** no boot. The hero is a still frame (idle pose), and a tap shows the celebrate pose
  without movement. Reveals and lightbox swaps are instant.

## Self-review against the brief (done before building)

| Draft choice | Problem | Change |
|---|---|---|
| Panel Ink `#151226` as the page background with gold accents | That's the "near-black + single neon accent" tell. | Page ground is Weston Night `#2b2d52`, a mid indigo from the maps. Panel Ink is only the inset layer (panels, dialogue box, footer). Gold is limited to cursor, focus and the primary button. |
| Feature cards (3 icons + blurbs: "12 eras", "20 minigames", "33 outfits") | Identical rounded cards, the generic indie-page layout. | Dropped. Those numbers live inside the sections that prove them (eras path, wardrobe count, gameplay captions). |
| Section headings in pixel caps with a small label above | ALL-CAPS eyebrow tell. | One heading per section, sentence case, drawn as the game's gold name tab sitting on the panel's top border. No eyebrows. |
| Pitch typed out by a typewriter effect in the dialogue box | Hides the 5-second message behind an animation, and the pitch would be in the pixel font. | The pitch is static body text in the dialogue box. The game motif lives in the frame and name tab, not in the text. |
| "121 MB · Windows · v0.1.0" meta line under the button | "A · B · C" tell. | Size goes in the button label in parentheses. Version and date sit in a separate sentence: "Version 0.1.0, released 8 December 2026." |
| Section fade-ins on scroll | Banned tell, and it competes with the single motion moment. | Nothing animates on scroll. The only motion outside the hero is user-triggered (reveal, lightbox, copy). |
| Rounded corners + soft shadows on panels | Generic card look; the game's panels are square with a 1 px bevel. | Square corners. Depth is the game's own panel recipe: a 1 game-px outline ring, a Label Cream border and a 1 game-px inner highlight. No blur, no offset shadow. |
