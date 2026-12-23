import { randomUUID } from 'node:crypto'
import type { Request, RequestHandler, Response } from 'express'
import type { Transaction } from 'sequelize'
import { getAuthenticatedUser } from '../auth'
import { SiteTheme, type ThemeName } from '../tables/SiteTheme'
import { ThemeOwner } from '../tables/ThemeOwner'
import { UserTheme } from '../tables/UserTheme'

const DEVICE_COOKIE_NAME = 'themeDeviceId'
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60 * 1000

const isThemeName = (value: unknown): value is ThemeName =>
  value === 'light' || value === 'dark'

const getDeviceId = (req: Request): string | null => {
  const cookie = req.headers.cookie
    ?.split(/;\s*/)
    .find(item => item.startsWith(`${DEVICE_COOKIE_NAME}=`))

  const value = cookie?.slice(DEVICE_COOKIE_NAME.length + 1)

  if (
    value &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  ) {
    return value
  }

  return null
}

const setDeviceCookie = (req: Request, res: Response, deviceId: string) => {
  res.cookie(DEVICE_COOKIE_NAME, deviceId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  })
}

const getGuestOwner = async (deviceId: string, transaction: Transaction) => {
  const [owner] = await ThemeOwner.findOrCreate({
    where: {
      deviceId,
      yandexUserId: null,
    },
    defaults: {
      deviceId,
      yandexUserId: null,
    },
    transaction,
  })

  return owner
}

const getUserOwner = async (userId: number, transaction: Transaction) => {
  const yandexUserId = String(userId)

  const [owner] = await ThemeOwner.findOrCreate({
    where: {
      yandexUserId,
      deviceId: null,
    },
    defaults: {
      yandexUserId,
      deviceId: null,
    },
    transaction,
  })

  return owner
}

const findOwnerTheme = async (
  ownerId: number,
  transaction: Transaction
): Promise<ThemeName | null> => {
  const userTheme = await UserTheme.findOne({
    where: { ownerId },
    transaction,
  })

  if (!userTheme) {
    return null
  }

  const siteTheme = await SiteTheme.findByPk(userTheme.themeId, {
    transaction,
  })

  return siteTheme?.theme ?? null
}

const saveOwnerTheme = async (
  ownerId: number,
  theme: ThemeName,
  transaction: Transaction
) => {
  const siteTheme = await SiteTheme.findOne({
    where: { theme },
    transaction,
  })

  if (!siteTheme) {
    throw new Error(`Theme "${theme}" not found`)
  }

  const [userTheme, created] = await UserTheme.findOrCreate({
    where: { ownerId },
    defaults: {
      ownerId,
      themeId: siteTheme.id,
    },
    transaction,
  })

  if (!created && userTheme.themeId !== siteTheme.id) {
    await userTheme.update({ themeId: siteTheme.id }, { transaction })
  }
}
export const ThemeApi = {
  getTheme: (async (req, res) => {
    try {
      const user = await getAuthenticatedUser(req)

      const sequelize = ThemeOwner.sequelize

      if (!sequelize) {
        throw new Error('Database is not initialized')
      }

      let deviceId = getDeviceId(req)

      if (!deviceId) {
        deviceId = randomUUID()
        setDeviceCookie(req, res, deviceId)
      }

      const theme = await sequelize.transaction(async transaction => {
        if (user) {
          const userOwner = await getUserOwner(user.id, transaction)

          const savedUserTheme = await findOwnerTheme(userOwner.id, transaction)

          if (savedUserTheme) {
            return savedUserTheme
          }
        }

        const guestOwner = await getGuestOwner(deviceId, transaction)
        const guestTheme = await findOwnerTheme(guestOwner.id, transaction)

        const themeToSave = guestTheme ?? 'light'

        if (user) {
          const userOwner = await getUserOwner(user.id, transaction)

          await saveOwnerTheme(userOwner.id, themeToSave, transaction)
        }

        return themeToSave
      })

      res.set('Cache-Control', 'no-store')
      return res.status(200).json({ theme })
    } catch (error) {
      console.error('Error getting theme:', error)
      return res.status(503).json({
        reason: 'Не удалось получить тему оформления',
      })
    }
  }) as RequestHandler,

  updateTheme: (async (req, res) => {
    try {
      const { theme } = req.body ?? {}

      if (!isThemeName(theme)) {
        return res.status(400).json({
          reason: 'Некорректная тема оформления',
        })
      }

      const user = await getAuthenticatedUser(req)

      const sequelize = ThemeOwner.sequelize

      if (!sequelize) {
        throw new Error('Database is not initialized')
      }

      let deviceId = getDeviceId(req)

      if (!deviceId) {
        deviceId = randomUUID()
        setDeviceCookie(req, res, deviceId)
      }

      await sequelize.transaction(async transaction => {
        if (user) {
          const userOwner = await getUserOwner(user.id, transaction)

          await saveOwnerTheme(userOwner.id, theme, transaction)
        } else {
          const guestOwner = await getGuestOwner(deviceId, transaction)

          await saveOwnerTheme(guestOwner.id, theme, transaction)
        }
      })

      res.set('Cache-Control', 'no-store')
      return res.status(200).json({ theme })
    } catch (error) {
      console.error('Error updating theme:', error)
      return res.status(503).json({
        reason: 'Не удалось сохранить тему оформления',
      })
    }
  }) as RequestHandler,
}
