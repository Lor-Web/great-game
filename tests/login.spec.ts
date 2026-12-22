import { expect, test } from '@playwright/test'

import { isSignIn, mockUser } from './api'

test.describe('Страница авторизации (LoginPage E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await mockUser(page)
    await page.goto('/')
  })

  test('должен отображать все элементы формы и мета-тайтл страницы', async ({
    page,
  }) => {
    await expect(
      page.getByRole('heading', { name: 'Вход', level: 3 })
    ).toBeVisible()
    await expect(page).toHaveTitle('Вход в систему')
    await expect(page.getByPlaceholder('Введите ваш логин')).toBeVisible()
    await expect(page.getByPlaceholder('Ваш пароль')).toBeVisible()

    const registerLink = page.getByRole('link', { name: 'Зарегистрироваться' })
    await expect(registerLink).toBeVisible()
    await expect(registerLink).toHaveAttribute('href', '/sign-up')
  })

  test('должен показывать клиентские ошибки Ant Design при отправке пустой формы', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Войти в аккаунт' }).click()

    const loginError = page
      .locator('.ant-form-item-explain-error')
      .filter({ hasText: /^Логин$/ })
    await expect(loginError).toBeVisible()
    await expect(
      page.getByText('Введите пароль', { exact: true })
    ).toBeVisible()
  })

  test('должен выводить ошибку бэкенда при неверных учетных данных (обработка catch-блока хука)', async ({
    page,
  }) => {
    await page.route('**/api/v2/auth/signin', route => {
      if (!isSignIn(route.request())) return route.fallback()
      return route.fulfill({
        status: 401,
        json: { reason: 'Неверный логин или пароль.' },
      })
    })

    await page.getByPlaceholder('Введите ваш логин').fill('wrong_user')
    await page.getByPlaceholder('Ваш пароль').fill('wrong_password')
    await page.getByRole('button', { name: 'Войти в аккаунт' }).click()

    await expect(
      page.getByText('Неверный логин или пароль.', { exact: true })
    ).toBeVisible()
  })

  test('должен успешно авторизовать пользователя и перенаправить на главную страницу', async ({
    page,
  }) => {
    const mockUserData = {
      id: 42,
      login: 'best_player',
      first_name: 'Иван',
      second_name: 'Иванов',
      display_name: 'SuperPlayer',
      email: 'player@greatgame.com',
      phone: '+79991112233',
      avatar: null,
    }
    await page.route('**/api/v2/auth/signin', async route => {
      if (!isSignIn(route.request())) return route.fallback()
      await mockUser(page, mockUserData)
      await route.fulfill({ status: 200, body: 'OK' })
    })

    await page.getByPlaceholder('Введите ваш логин').fill('best_player')
    await page.getByPlaceholder('Ваш пароль').fill('correct_password_123')

    const responsePromise = page.waitForResponse(response =>
      isSignIn(response.request())
    )

    await page.getByRole('button', { name: 'Войти в аккаунт' }).click()
    await responsePromise

    // Проверяем успешный редирект на /main
    await expect(page).toHaveURL(/\/main/, { timeout: 10000 })
  })
})
