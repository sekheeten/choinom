import { expect, test } from '@playwright/test'

test('speaks the default text', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Сонсох' }).click()

  await expect(page.locator('[aria-current="true"]')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Татаж авах' })).toHaveAttribute('href', /^blob:/)
})

test('fits text and Listen on a small phone without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('./')

  await expect(page.getByRole('textbox', { name: 'Бичвэр' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Сонсох' })).toBeInViewport({ ratio: 1 })
})
