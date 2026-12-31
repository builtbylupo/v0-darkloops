#!/usr/bin/env node
// Puts two versions of a site side by side, one sheet per theme and width.
// Usage: node scripts/site-check/compare.mjs --before URL --after URL [--out folder] [--only home,about]
import { join } from "node:path"
import { launch, newContext, openPage, readOptions, save, toWebp } from "./lib.mjs"

const { config, flags } = readOptions({
  before: { type: "string" },
  after: { type: "string" },
  widths: { type: "string", default: "390,1440" },
})
if (!flags.before || !flags.after) {
  console.error("Pass both sites: --before https://live.example --after http://localhost:3000")
  process.exit(2)
}
const out = flags.out ?? "site-check-output/compare"
const browser = await launch()

async function shoot(base, theme, width) {
  const context = await newContext(browser, { config, theme, width })
  const shots = {}
  for (const { name, path } of config.pages) {
    const { page } = await openPage(context, base + path)
    shots[name] = (await page.screenshot({ type: "jpeg", quality: 80, fullPage: true })).toString("base64")
    await page.close()
  }
  await context.close()
  return shots
}

async function sheet(theme, width) {
  const [before, after] = await Promise.all([shoot(flags.before, theme, width), shoot(flags.after, theme, width)])
  const cell = width < 768 ? 195 : 480
  const figure = (label, data) =>
    `<figure><figcaption>${label}</figcaption><img src="data:image/jpeg;base64,${data}"></figure>`
  const pairs = config.pages
    .map(({ name }) => `<section><h2>${name}</h2><div>${figure("Before", before[name])}${figure("After", after[name])}</div></section>`)
    .join("")
  const page = await browser.newPage({ viewport: { width: 2 * cell * (width < 768 ? 5 : 2) + 260, height: 900 } })
  await page.setContent(`<style>
    body{margin:24px;background:#26262b;color:#fff;font:14px system-ui;display:flex;flex-wrap:wrap;gap:24px}
    h2{font-size:18px;margin:0 0 8px}section>div{display:flex;gap:8px}figure{margin:0}figcaption{opacity:.7;margin-bottom:4px}
    img{display:block;width:${cell}px;max-height:${cell * 5}px;object-fit:cover;object-position:top}
  </style>${pairs}`)
  await page.waitForTimeout(300)
  const file = join(out, `compare-${theme}-${width}.webp`)
  await save(file, await toWebp(browser, await page.screenshot({ fullPage: true }), 0.78))
  await page.close()
  console.log(file)
}

for (const theme of config.themes.values) {
  await Promise.all(flags.widths.split(",").map((width) => sheet(theme, Number(width))))
}
await browser.close()
