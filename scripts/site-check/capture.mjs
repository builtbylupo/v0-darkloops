#!/usr/bin/env node
// Retakes the screenshots the repo ships (README, docs, site) from the "captures" list in the config.
// Usage: node scripts/site-check/capture.mjs [--base URL]
import { launch, newContext, openPage, readOptions, save, toWebp } from "./lib.mjs"

const { config } = readOptions()
const browser = await launch()
await Promise.all(
  config.captures.map(async ({ path, file, width, height, scale = 2, theme }) => {
    const context = await newContext(browser, { config, theme, width, viewport: { width, height }, deviceScaleFactor: scale })
    const { page } = await openPage(context, config.baseUrl + path)
    const png = await page.screenshot()
    await save(file, file.endsWith(".webp") ? await toWebp(browser, png) : png)
    console.log(file)
    await context.close()
  }),
)
await browser.close()
