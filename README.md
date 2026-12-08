# Drizzy Quest: landing page and downloads

Public home of **Drizzy Quest: The 6 God Chronicles**, a free, unofficial fan-made pixel RPG.
This repo holds the website (`site/`), the game's **releases** and the **bug tracker**. The game's
source lives in a separate private repo.

Live site: https://iyanfdezz.github.io/drizzy-quest/

> Unofficial fan game. Not affiliated with, endorsed or sponsored by Drake, OVO, his labels, Nintendo,
> Game Freak or The Pokémon Company. All trademarks belong to their owners. Free and non-commercial.

## Publish a new version (the page updates itself)

1. Export the Windows build from the game repo:
   `godot --headless --path game --export-release "Windows Desktop" ../build/windows/DrizzyQuest.exe`
2. Zip it with a short `README.txt` as `DrizzyQuest-<version>-windows-x64.zip`.
   Name rules the page relies on: the file name must contain `windows`/`win`, `mac`/`macos`/`osx` or
   `linux`/`x11` so it lands under the right platform. Other files (like `SHA256SUMS.txt`) are ignored.
3. Optional but recommended: `sha256sum *.zip > SHA256SUMS.txt`. GitHub also publishes a SHA-256 digest
   for every asset, and the page uses that first.
4. Create the release. The tag is the version (`v0.2.0`), and the body is the changelog in Markdown:
   ```bash
   gh release create v0.2.0 DrizzyQuest-0.2.0-windows-x64.zip SHA256SUMS.txt \
     -R iyanfdezz/drizzy-quest --title "v0.2.0: <short summary>" --notes-file notes.md
   ```
5. Publishing the release triggers `.github/workflows/deploy.yml`. It rebuilds the site with the new version,
   file sizes, checksums, date and release notes, then deploys to GitHub Pages. Editing or deleting a
   release does the same. Nothing in this repo needs to change.

If the GitHub API can't be reached at build time, the page uses `site/src/data/release-fallback.json` and
says so on the page. Update that file after a release if you want the fallback to point at the newest files.

## Work on the site

```bash
cd site
npm install
npm run dev        # http://localhost:4321/drizzy-quest/
npm run build      # static output in site/dist
```

Pixel rules (see `DESIGN.md`): every sprite, tile and screenshot is shown at a whole-number scale with
`image-rendering: pixelated`. Don't resize pixel art in an image editor; change the CSS scale instead.

### Refresh art from the game

All images come from the game's own generated assets. With the private game repo checked out next to this one:

```bash
python tools/build_pixel_font.py ../six-god-chronicles site/public/fonts/six-sans.woff2
python tools/import_assets.py ../six-god-chronicles <screenshot dir>   # screenshots picked in tools/shot_picks.json
python tools/build_presskit.py ../six-god-chronicles
```

Screenshots come from the game's harness (`game/tests/shots*.tscn`), and the trailer from
`game/tests/promo_capture.tscn` recorded with Godot's movie maker. `tools/make_trailer.py` cuts it.
Back up `%APPDATA%\Godot\app_userdata\Drizzy Quest- The 6 God Chronicles` first: those scenes play
through the real game and can overwrite your saves.

## Docs

- `GAME_FACTS.md`: every fact the page states, with the file it came from
- `DESIGN.md`: palette, type, wireframes, principles, motion
- No analytics and no cookies. If you add analytics later, use a cookieless one (e.g. Plausible) so
  no consent banner is needed.
