# Game facts

Everything the landing page says about the game, with the file each fact came from. Paths starting
with `game/`, `docs/`, `tools/` or a root doc name are in the private source repo
`iyanfdezz/six-god-chronicles` (local copy: `Desktop/six-god-chronicles`), read at commit `40906eb`
(branch `real-circle-names`, 2026-12-08).

## Identity

| Fact | Value | Source |
|---|---|---|
| Title | Drizzy Quest: The 6 God Chronicles | `game/project.godot` (`config/name`) |
| Short title | Drizzy Quest | `game/assets/ui/logo.png` wordmark, `build/promo/CAPTIONS.md` |
| Genre | Top-down, 16-bit-style narrative RPG with rhythm and music minigames | `GAME_DESIGN_DOCUMENT.md` §1, §4.8 |
| Version | 0.1.1 | `game/project.godot` (`config/version`) |
| Engine | Godot 4.7.2 (standard, GDScript, GL Compatibility renderer) | `game/project.godot` (`config/features`), `README.md` |
| Native resolution | 320×180, integer-scaled (default window 1280×720) | `game/project.godot` `[display]` |
| Tiles / characters / portraits | 16×16 tiles, 16×24 character cells, 48×48 portraits | `ART_BIBLE.md` §1 |
| Status | Unofficial, non-commercial fan game, free | `README.md` disclaimer, `game/project.godot` description |
| Author | Iyán Fernández Riol (GitHub `iyanfdezz`) | brief, `git log` author |

> **Correction to the brief.** The brief calls it a platformer. It isn't one: it's a top-down RPG with
> grid-stepped 4-direction movement and no jump button (`GAME_DESIGN_DOCUMENT.md` §2, `game/autoload/game.gd`
> input map). The site describes it as an RPG. The hero sprite's hop is a page flourish and makes no gameplay claim.

**Pitch (written for the site):** Play through Drake's career as a pixel RPG, from a Toronto basement in 2008
to the Iceman era, one chapter per era.

## Platforms and builds

| Fact | Value | Source |
|---|---|---|
| Platforms | Windows x86_64 only (single export preset) | `game/export_presets.cfg` |
| Output | `build/windows/DrizzyQuest.exe`, single portable exe with the data pack embedded | `game/export_presets.cfg` (`embed_pck=true`) |
| Build size | 127,203,824 bytes (~121 MiB), exported 2026-12-08 from `40906eb` | `build/windows/DrizzyQuest.exe` |
| Install | None. Double-click the exe | `README.md` "Play (Windows)" |
| Web / macOS / Linux builds | None exist. The page shows "Windows only for now" | `game/export_presets.cfg` |
| Code signing | Off, so Windows SmartScreen will warn | `game/export_presets.cfg` (`codesign/enable=false`) |
| Min. requirements (derived) | Windows 10/11 64-bit, GPU with OpenGL 3.3, ~200 MB disk, keyboard or XInput controller | Godot 4.x GL Compatibility requirements + exe size. **Derived, not measured** |
| Save files | `%APPDATA%\Godot\app_userdata\Drizzy Quest- The 6 God Chronicles\saves` (3 manual slots + autosave, JSON) | `README.md`, `GAME_DESIGN_DOCUMENT.md` §2, checked on disk |
| Settings | volumes, text speed, window scale, fullscreen | `README.md` |

## Releases

| Fact | Value | Source |
|---|---|---|
| Source repo | `iyanfdezz/six-god-chronicles`, **private**, no releases | `git remote -v`, `gh repo view` |
| Public repo (site + releases + issues) | `iyanfdezz/drizzy-quest` (created for this site, user decision 2026-12-08) | user answer |
| Release asset | `DrizzyQuest-<version>-windows-x64.zip` | this repo's README |

## Controls

Defined in code in `game/autoload/game.gd` lines 104–123 (`_add(...)` calls). Also in `README.md` "Controls".

| Action | Keyboard | Controller (XInput) |
|---|---|---|
| Move | Arrow keys / WASD | D-pad / left stick |
| Run (hold) | Shift | B or X |
| Talk / interact / confirm | Z, Enter, Space | A |
| Back / cancel | X, Backspace | B |
| Pause menu | Esc, Tab | Start |
| Mission tracker | Q | Y |
| Rhythm lanes | ← ↓ ↑ → or D F J K | X A Y B or D-pad |

## Chapters (eras) in order

Source: `game/data/chapters.json` (title, subtitle, intro lines, starting outfit `portrait`),
`GAME_DESIGN_DOCUMENT.md` §5–6g. All 12 are built: `Profile.is_built()` checks `chapters.json`, which
has keys 1–12 (`game/autoload/profile.gd:67`). `README.md` lists only 7 and is out of date (commits
`88b7f41`…`2392d99` added chapters 8–12).

| # | Chapter | Years | Era outfit | What happens (from the chapter intro) |
|---|---|---|---|---|
| 1 | Toronto Beginnings | Oct 2008 | `e1_hoodie` | Rainy Toronto, a notebook of verses, the first mixtape in a basement studio |
| 2 | So Far Gone | Early 2009 | `e1_varsity` | Opening act on tour; twelve minutes in front of 1,500 people in Houston |
| 3 | Thank Me Later | Spring 2010 | `e2_leather` | New York, a 32-floor label tower, the final mix and the video shoot |
| 4 | Take Care | 2011–2013 | `e2_takecare` | Quiet condo, the crew's own label, a hometown festival, the big award |
| 5 | Nothing Was the Same | 2013 | `e3_bomber` | Snowy Toronto, a corner-pharmacy video, a painted portrait |
| 6 | What a Time | 2015 | `e4_turtleneck` | A 3 a.m. surprise drop, a video made of light, six days in Atlanta with Future |
| 7 | Views | 2016 | `e5_puffer` | The top of the tower, a dinner date that goes wrong, a summer block party |
| 8 | More Life | 2017 | `e5_tour_nylon` | London arena nights, a Grammy night from a hotel bed, Las Vegas |
| 9 | Scorpion | 2018–2019 | `e6_hoodie` | A video budget spent on other people, a double album, a loud season courtside |
| 10 | Certified Lover Boy | 2020–2021 | `e7_heart` | A quiet year, a heart in the hairline, a dance for living rooms |
| 11 | Her Loss | 2022–2023 | `e8_work` | A midnight house album, an album with 21 Savage, a promo run where nothing was real |
| 12 | Iceman | 2024–2026 | `e9_ice_work` | The loudest year; the people from before show up. Kept vague on the site (finale) |

## Unlockables

| Fact | Value | Source |
|---|---|---|
| Outfits | 33, nine eras, each with its own sprite sheet + portrait | `game/data/outfits.json` |
| How outfits unlock | per outfit, e.g. "Chapter 1 side mission: Court Rhymes" | `game/data/unlocks.json` (`outfits`) |
| Sneakers | 31 pairs, each with its own 16×16 icon | `game/data/sneakers.json`, `game/assets/icons/sneaker_*.png` |
| Archive Cards | 97 hidden cards with sourced real facts | `game/data/cards.json`, GDD §4.5 |
| Trophies (achievements) | 142 | `game/data/achievements.json` |
| Quests | 69 | `game/data/quests.json` |
| Music minigames | 20 charts (Studio Session, Crowd Control, Final Mix, The Dance, …) + 14 field games | `game/data/charts/`, `game/data/fieldgames.json` |
| Final unlock (kept as "???" on the site) | the Chapter 12 Iceman outfits | `game/data/unlocks.json` |

## Usable assets (all original, generated by `tools/`)

| Asset | File | Used on site |
|---|---|---|
| Player sprite sheets, 13×4 cells of 16×24 (idle 0–1, walk 2–5, run 6–9, interact 10, celebrate 11–12; rows down/up/left/right) | `game/assets/characters/drake_*.png`, `ART_BIBLE.md` §5 | hero, eras, wardrobe, favicon |
| Tileset atlas 256×272 | `game/assets/tiles/tileset.png` | hero street strip (Weston Road row from the Ch1 map) |
| Logo with owl emblem + wordmark, 216×71 | `game/assets/ui/logo.png` | hero, OG image, press kit |
| Icon 64×64 / 32 / 16 | `game/assets/ui/icon*.png` | press kit |
| Title backdrop 320×180 | `game/assets/backdrops/title.png` | 404 page, OG image |
| Bitmap font SixSans (BMFont, 100 glyphs) | `game/assets/fonts/six_sans.fnt/.png` | converted to the site's pixel display font |
| Sneaker icons 16×16 | `game/assets/icons/sneaker_*.png` | wardrobe |
| Music | `game/assets/audio/music/*.wav` | not used (no autoplay audio on the page) |
| Vertical promo reels 1080×1920 | `build/promo/reel*.mp4` | not used as the trailer: wrong aspect ratio for a landing page |
| Gameplay screenshots | captured with the game's own harness (`game/tests/shots*.tscn`) on 2026-12-08 | gameplay gallery, eras |

## Third-party material found in the project and kept OFF the site

| File | What it is | Why excluded |
|---|---|---|
| `docs/reference/ref-drake-realistic.png` | reference image of Drake | photo-based likeness reference |
| `docs/reference/ref-future.png` | reference image of Future | real-person reference |
| `docs/reference/ref-21savage.png` | reference image of 21 Savage | real-person reference |
| `docs/reference/ref_fashion_sneakers_nocta.png` | fashion / NOCTA reference sheet | brand reference |
| `game/assets/backdrops/cn_summit*.png` | original pixel scene of the Views cover pose | derived from an album cover |
| Ch10 "emoji cover" minigame, Ch11 fake-magazine scenes | in-game parodies of real covers/magazines | album-cover / magazine derivatives |

The owl emblem in the logo is original pixel art (`ART_BIBLE.md` §8: "Original emblem art (pixel owl)"),
not the OVO mark. It's on the site as the game's logo. The author reviewed it and approved this use (2026-12-08).

## TODO (could not be found or derived)

- Measured minimum specs (the requirements above are derived from Godot's GL Compatibility renderer).
- A landscape gameplay trailer. The site uses a looping gameplay clip built from harness screenshots instead.
