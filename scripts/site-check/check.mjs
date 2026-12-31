#!/usr/bin/env node
// Opens every page in every theme and width, and fails on: text below WCAG AA contrast,
// sideways scroll, broken images, images with no alt attribute, and console errors.
// Usage: node scripts/site-check/check.mjs [--base URL] [--only home,about] [--out folder-for-screenshots]
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { launch, newContext, openPage, readOptions } from "./lib.mjs"

const { config, flags } = readOptions()
const audit = readFileSync(new URL("./contrast-audit.js", import.meta.url), "utf8")
const browser = await launch()
const problems = []
let opened = 0

const jobs = config.themes.values.flatMap((theme) => config.viewports.map((width) => ({ theme, width })))

async function runJob({ theme, width }) {
  const context = await newContext(browser, { config, theme, width })
  for (const { name, path } of config.pages) {
    const where = `${name} ${theme} ${width}`
    const { page, errors } = await openPage(context, config.baseUrl + path)
    const contrast = JSON.parse(await page.evaluate(audit))
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src),
      noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.currentSrc || i.src),
    }))
    for (const f of contrast.failures) problems.push(`${where}: contrast ${f.ratio} (needs ${f.required}) on "${f.text}"`)
    if (layout.scrollWidth > layout.clientWidth) {
      problems.push(`${where}: scrolls sideways, ${layout.scrollWidth}px of content in ${layout.clientWidth}px`)
    }
    for (const src of layout.broken) problems.push(`${where}: broken image ${src}`)
    for (const src of layout.noAlt) problems.push(`${where}: image with no alt attribute ${src}`)
    for (const error of new Set(errors)) problems.push(`${where}: console error ${error}`)
    if (flags.out) await page.screenshot({ path: join(flags.out, `${name}-${theme}-${width}.png`), fullPage: true })
    opened++
    await page.close()
  }
  await context.close()
}

// Four at a time keeps a laptop responsive.
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (jobs.length) await runJob(jobs.shift())
  }),
)
await browser.close()

console.log(problems.length ? problems.sort().join("\n") : "No problems found.")
console.log(`\n${opened} page views checked, ${problems.length} problem${problems.length === 1 ? "" : "s"}.`)
process.exit(problems.length ? 1 : 0)
