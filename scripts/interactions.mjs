#!/usr/bin/env node
// Uses DarkLup the way a person would and fails if anything misbehaves.
// The checks are specific to this site; the pattern (one named check per behavior) is the part to copy.
// Usage: node scripts/interactions.mjs [--base URL]
import assert from "node:assert/strict"
import { launch, newContext, readOptions } from "./site-check/lib.mjs"

const { config } = readOptions()
const browser = await launch()
const failures = []

async function check(name, { path, width = 1440, ...options }, run) {
  const context = await newContext(browser, { config, theme: "dark", width, ...options })
  const page = await context.newPage()
  try {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto(config.baseUrl + path)
    await page.waitForTimeout(500)
    await run(page)
    console.log(`pass  ${name}`)
  } catch (error) {
    failures.push(name)
    console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 4).join("\n      ")}`)
  }
  await context.close()
}

const button = (page, name) => page.getByRole("button", { name, exact: true })
const isFocused = (locator) => locator.evaluate((el) => document.activeElement === el)

await Promise.all([
  check("loading buttons keep their width and focus", { path: "/#components" }, async (page) => {
    for (const name of ["Save", "Submit", "Sync"]) {
      const target = button(page, name)
      const width = await target.evaluate((el) => el.offsetWidth)
      await target.focus()
      await page.keyboard.press("Enter")
      await page.waitForTimeout(150)
      assert.equal(await target.getAttribute("aria-busy"), "true")
      assert.equal(await target.evaluate((el) => el.offsetWidth), width)
      assert.ok(await isFocused(target), `${name} lost focus`)
    }
  }),
  check("the spinner fades instead of spinning with reduced motion", { path: "/#components", reducedMotion: "reduce" }, async (page) => {
    await button(page, "Save").click()
    const animation = await button(page, "Save").locator("svg").evaluate((el) => getComputedStyle(el).animationName)
    assert.equal(animation, "spinner-fade")
  }),
  check("copy spec puts the spec on the clipboard", { path: "/#components" }, async (page) => {
    await button(page, "Copy spec").click()
    const text = await page.evaluate(() => navigator.clipboard.readText())
    assert.match(text, /^LupoButton\.variant\?: primary/)
    assert.match(text, /LupoChip\.size\?: sm \| md$/)
  }),
  check("the agent bar is closed on phones and opens", { path: "/#components", width: 390 }, async (page) => {
    const bar = button(page, "For the agent")
    assert.equal(await bar.getAttribute("aria-expanded"), "false")
    await bar.click()
    assert.ok(await button(page, "Copy spec").isVisible())
  }),
  check("the carousel moves by arrow, key and progress bar", { path: "/#gallery" }, async (page) => {
    const carousel = page.getByRole("region", { name: "Featured images" })
    const title = carousel.locator("[aria-live] p").first()
    assert.equal(await title.textContent(), "Descent")
    await carousel.getByRole("button", { name: "Next image" }).click()
    assert.equal(await title.textContent(), "Low tide")
    await page.keyboard.press("ArrowRight")
    assert.equal(await title.textContent(), "First pass")
    await carousel.getByRole("button", { name: "Show Night shift" }).click()
    assert.equal(await title.textContent(), "Night shift")
    await carousel.getByRole("button", { name: "Next image" }).click()
    assert.equal(await title.textContent(), "Descent", "it should loop")
  }),
  check("Enter opens the slide the arrow keys moved to", { path: "/#gallery" }, async (page) => {
    const carousel = page.getByRole("region", { name: "Featured images" })
    await carousel.getByRole("button", { name: "Open Descent full screen" }).focus()
    await page.keyboard.press("ArrowRight")
    await page.waitForTimeout(100)
    await page.keyboard.press("Enter")
    await page.getByRole("dialog", { name: "Low tide" }).waitFor({ timeout: 2000 })
  }),
  check("the carousel can be dragged on a phone", { path: "/#gallery", width: 390, hasTouch: true }, async (page) => {
    const carousel = page.getByRole("region", { name: "Featured images" })
    const box = await carousel.locator("[data-slot=carousel-content]").boundingBox()
    await page.mouse.move(box.x + 300, box.y + 80)
    await page.mouse.down()
    await page.mouse.move(box.x + 60, box.y + 80, { steps: 8 })
    await page.mouse.up()
    await page.waitForTimeout(600)
    assert.equal(await carousel.locator("[aria-live] p").first().textContent(), "Low tide")
    assert.equal(await page.getByRole("dialog").count(), 0, "a drag should not open the image")
  }),
  check("the lightbox opens, moves, closes and returns focus", { path: "/#gallery" }, async (page) => {
    const trigger = page.locator("section[aria-labelledby=grid-heading]").getByRole("button", { name: "Open Cobalt full screen" })
    await trigger.focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "Cobalt" })
    await dialog.waitFor()
    await page.waitForTimeout(400)
    await page.keyboard.press("ArrowRight")
    await page.getByRole("dialog", { name: "Skylight" }).waitFor({ timeout: 2000 })
    await page.keyboard.press("Escape")
    await page.getByRole("dialog").waitFor({ state: "detached" })
    assert.ok(await isFocused(trigger), "focus should return to the image that was opened")
  }),
])

await browser.close()
console.log(failures.length ? `\n${failures.length} failed.` : "\nAll passed.")
process.exit(failures.length ? 1 : 0)
