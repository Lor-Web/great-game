import { expect, test } from '@playwright/test'

import { mockUser } from './api'

test.describe('Страница игры и игровой движок', () => {
  test.beforeEach(async ({ page }) => {
    const mockUserData = {
      id: 42,
      first_name: 'Иван',
      second_name: 'Иванов',
      display_name: 'SuperPlayer',
      login: 'test_player',
      avatar: null,
      email: 'player@greatgame.com',
      phone: '+79991112233',
    }

    await mockUser(page, mockUserData)
    await page.route('**/api/v2/leaderboard', route => {
      if (route.request().method() !== 'POST') return route.fallback()
      return route.fulfill({ status: 200, body: 'OK' })
    })

    // Переходим на страницу игры
    await page.goto('/game')
  })

  test('должен отображать игровой холст', async ({ page }) => {
    await expect(page).toHaveURL(/\/game/)

    const canvas = page.getByLabel('Игровое поле игры')
    await expect(canvas).toBeVisible()
    await expect(canvas).toHaveAttribute('tabindex', '0')
  })

  test('должен скрывать стартовый оверлей и реагировать на клавиши управления', async ({
    page,
  }) => {
    const canvas = page.getByLabel('Игровое поле игры')
    await expect(canvas).toBeVisible()

    // Используем локатор кнопки старта и явно проверяем, что кнопка START отображается (если её нет — тест сразу упадёт)
    const startButton = page.getByRole('button', { name: 'START' })
    await expect(startButton).toBeVisible()
    await startButton.click()
    await expect(startButton).toBeHidden()

    // Ставим фокус на игровой холст
    await canvas.click()
    await expect(canvas).toBeFocused()

    // Фиксируем снимок пикселей холста до начала движения
    const initialCanvasSnapshot = await canvas.evaluate(
      (el: HTMLCanvasElement) => el.toDataURL()
    )

    // Удерживаем клавишу движения вправо, чтобы игровой цикл успел сдвинуть героя
    await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(200)
    await page.keyboard.up('ArrowRight')

    // Проверяем, что изображение на холсте изменилось
    await expect(async () => {
      const updatedCanvasSnapshot = await canvas.evaluate(
        (el: HTMLCanvasElement) => el.toDataURL()
      )
      expect(updatedCanvasSnapshot).not.toBe(initialCanvasSnapshot)
    }).toPass({ timeout: 2000 })
  })
})
