import { readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, resolve } from "node:path"
import { parseArgs } from "node:util"

const DEFAULTS = {
  baseUrl: "http://localhost:3000",
  themes: { storageKey: "theme", values: ["light", "dark"] },
  viewports: [1440, 1024, 768, 390, 360],
  pages: [{ name: "home", path: "/" }],
  captures: [],
}

/** Reads site-check.config.json from the folder you run in, then command-line flags. */
export function readOptions(extra = {}) {
  const { values } = parseArgs({
    options: {
      config: { type: "string", default: "site-check.config.json" },
      base: { type: "string" },
      out: { type: "string" },
      only: { type: "string" },
      ...extra,
    },
  })
  let file = {}
  try {
    file = JSON.parse(readFileSync(values.config, "utf8"))
  } catch (error) {
    if (error.code !== "ENOENT") throw error
    console.log(`No ${values.config} here, so checking the home page only.`)
  }
  const config = { ...DEFAULTS, ...file }
  if (values.base) config.baseUrl = values.base
  if (values.only) config.pages = config.pages.filter(({ name }) => values.only.split(",").includes(name))
  if (!config.pages.length) throw new Error(`--only ${values.only} matches no page in ${values.config}`)
  return { config, flags: values }
}

export async function launch() {
  const require = createRequire(resolve("package.json"))
  let playwright
  try {
    playwright = require("playwright")
  } catch {
    console.error("Playwright is missing. Run: npm i -D playwright && npx playwright install chromium")
    process.exit(2)
  }
  return playwright.chromium.launch()
}

export async function newContext(browser, { config, theme, width, ...options }) {
  const context = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    ...options,
  })
  if (theme && config.themes) {
    await context.addInitScript(
      ([key, value]) => {
        try {
          localStorage.setItem(key, value)
        } catch {
          // Storage is blocked on this page.
        }
      },
      [config.themes.storageKey, theme],
    )
  }
  return context
}

/** Opens a page and waits until fonts and images are in, including lazy images further down. */
export async function openPage(context, url) {
  const page = await context.newPage()
  const errors = []
  page.on("console", (message) => message.type() === "error" && errors.push(message.text().slice(0, 200)))
  page.on("pageerror", (error) => errors.push(String(error).slice(0, 200)))
  await page.goto(url, { waitUntil: "load" })
  await page.waitForTimeout(300)
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, behavior: "instant" })
      await new Promise((done) => setTimeout(done, 40))
    }
    scrollTo({ top: 0, behavior: "instant" })
    const loading = [...document.images].filter((image) => !image.complete)
    const loaded = Promise.all(loading.map((image) => new Promise((done) => (image.onload = image.onerror = done))))
    await Promise.race([Promise.all([document.fonts.ready, loaded]), new Promise((done) => setTimeout(done, 5000))])
  })
  await page.waitForTimeout(200)
  return { page, errors }
}

export async function save(path, data) {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, data)
}

/** Chromium does the WebP encoding, so no image library is needed. */
export async function toWebp(browser, png, quality = 0.82) {
  const page = await browser.newPage()
  const base64 = await page.evaluate(
    async ([source, q]) => {
      const image = new Image()
      image.src = `data:image/png;base64,${source}`
      await image.decode()
      const canvas = Object.assign(document.createElement("canvas"), {
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
      canvas.getContext("2d").drawImage(image, 0, 0)
      return canvas.toDataURL("image/webp", q).split(",")[1]
    },
    [png.toString("base64"), quality],
  )
  await page.close()
  return Buffer.from(base64, "base64")
}
