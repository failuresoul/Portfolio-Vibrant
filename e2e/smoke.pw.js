import { expect, test } from '@playwright/test'

// Test machines often have no graphics card. Asking for 'low' keeps the 3D scenes on, drawn by the processor.
const visit = (page, quality) =>
  page.addInitScript((value) => {
    localStorage['lantern-crown'] ??= JSON.stringify({ state: { quality: value, qualityChosen: true }, version: 1 })
  }, quality)

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
})

test('the journey in 3D: skip the intro, travel to a kingdom, open an episode, open the credits', async ({ page }) => {
  await visit(page, 'low')
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await page.getByRole('button', { name: 'Begin the Chronicle' }).click()

  await expect(page).toHaveURL('/realm')
  const forge = page.getByRole('navigation', { name: 'Kingdoms' }).getByRole('link', { name: /The Iron Forge/ })
  const travel = page.getByRole('link', { name: 'Travel to The Iron Forge' })
  // The map takes no input while it loads. Focus is what Tab gives, and it selects the kingdom.
  await expect(async () => {
    await forge.focus()
    await expect(travel).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 90_000 })
  await travel.press('Enter')
  await page.getByRole('button', { name: 'Skip the journey' }).click()

  await expect(page).toHaveURL('/kingdom/iron-forge')
  await page.getByRole('main').getByRole('link', { name: /JudgeMate/ }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'JudgeMate' })).toBeVisible()

  await page.getByRole('contentinfo').getByRole('link', { name: 'Credits' }).click()
  await expect(page).toHaveURL('/credits')
  await expect(page.getByRole('heading', { name: 'Written and researched by' })).toBeAttached()
})

test('the same journey on the parchment map', async ({ page }) => {
  await visit(page, '2d')
  await page.goto('/realm')
  await page.getByRole('main').getByRole('link', { name: /The Iron Forge/ }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'The Iron Forge' })).toBeVisible()
})

test('pages have their text without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await page.goto('/council.html')
  await expect(page).toHaveTitle(/^About and contact/)
  await expect(page.getByRole('heading', { name: 'Education' })).toBeVisible()
})
