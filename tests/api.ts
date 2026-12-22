import type { Page, Request } from '@playwright/test'
import { BASE_URL } from '../packages/client/src/api/config'

export const isSignIn = (request: Request) =>
  request.method() === 'POST' &&
  new URL(request.url()).pathname === `${BASE_URL}/auth/signin`

export async function mockUser(page: Page, user?: object) {
  await page.route(
    url => url.pathname === `${BASE_URL}/auth/user`,
    route => {
      if (route.request().method() !== 'GET') return route.fallback()
      return user
        ? route.fulfill({ json: user })
        : route.fulfill({ status: 401, json: { reason: 'Unauthorized' } })
    }
  )
}
