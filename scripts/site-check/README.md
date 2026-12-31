# site-check

Browser checks for any website, in one folder you can copy to another repo. It needs Node 18 or newer and Playwright. Nothing else.

| Script | What it does |
|--------|--------------|
| `check.mjs` | Opens every page in every theme and width. Fails on low contrast (WCAG AA), sideways scroll, broken images, missing alt attributes and console errors. |
| `compare.mjs` | Puts two versions of a site side by side, such as the live site and your branch. |
| `capture.mjs` | Retakes the screenshots your repo ships, at fixed sizes. |
| `contrast-audit.js` | The contrast check on its own. Paste it in a browser console, or let `check.mjs` run it. |

## Use it in another repo

1. Copy this folder to `scripts/site-check/`.
2. Run `npm i -D playwright && npx playwright install chromium`. Skip this if Playwright is already installed.
3. Add `site-check.config.json` to the root of the repo:

```json
{
  "baseUrl": "http://localhost:3000",
  "themes": { "storageKey": "theme", "values": ["light", "dark"] },
  "viewports": [1440, 1024, 768, 390, 360],
  "pages": [
    { "name": "home", "path": "/" },
    { "name": "about", "path": "/about" }
  ],
  "captures": [
    { "path": "/", "file": "design/live-desktop.png", "width": 1440, "height": 900, "scale": 2, "theme": "dark" }
  ]
}
```

`storageKey` is the localStorage key the site keeps its theme in (`theme` for next-themes). For a site with one theme, use `"values": ["default"]`.

4. Start the site, then run:

```bash
node scripts/site-check/check.mjs
node scripts/site-check/check.mjs --only home --out site-check-output
node scripts/site-check/compare.mjs --before https://live.example --after http://localhost:3000
node scripts/site-check/capture.mjs
```

**Good result:** `No problems found.` and exit code 0. Problems print one per line, with the page, theme and width.

**What it can't see:** text on gradients or images, and whether the page looks good. Open the screenshots from `--out` and look.

With `next start`, restart the server after adding files to `public/`, or they show up as broken images.
