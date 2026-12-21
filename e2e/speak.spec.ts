import { expect, test } from '@playwright/test'

test('reads all lines, marking the spoken word', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Бүгдийг сонсох' }).click()

  await expect(page.locator('[data-current] [aria-current="true"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Зогсоох' })).toBeVisible()
})

test('downloads one line as a WAV file', async ({ page }) => {
  await page.goto('./')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '1-р мөрийг татах' }).click()
  expect((await download).suggestedFilename()).toBe('choinom-Сайн-байна-уу.wav')
})

test('fits the editor and Listen on a small phone without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('./')

  await expect(page.getByRole('textbox', { name: 'Бичвэр' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Бүгдийг сонсох' })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
