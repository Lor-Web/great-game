import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs'
import type { ReactElement } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router-dom'
import type { UserDTO } from '../api/Schemas/user.schema'
import { AppShell } from '../appShell'
import { ServerErrorPage } from '../pages/ServerErrorPage/ServerErrorPage'
import { routes } from '../routes'
import { SERVER_ERROR_PAGE_PATH } from '../shared/constants/routes.constant'
import { createAppStore } from '../store'
import { setLoading, setUser } from '../store/userSlice'

export type RenderedData = {
  markup: string
  state: string
  antdStyleTags: string
}

function renderAppParts(element: ReactElement, user?: UserDTO): RenderedData {
  const store = createAppStore()
  if (user) {
    store.dispatch(setUser(user))
    store.dispatch(setLoading(false))
  }
  const styleCache = createCache()

  const markup = renderToString(
    <StyleProvider cache={styleCache}>
      <AppShell store={store}>{element}</AppShell>
    </StyleProvider>
  )

  const raw = extractStyle(styleCache)
  const antdStyleTags =
    typeof raw === 'string' ? raw : renderToStaticMarkup(raw)

  const state = JSON.stringify(store.getState()).replace(/</g, '\\u003c')

  return { markup, state, antdStyleTags }
}

export async function renderPage(request: Request, user?: UserDTO) {
  const { query, dataRoutes } = createStaticHandler(routes)
  const context = await query(request)

  if (context instanceof Response) {
    return {
      statusCode: context.status,
      redirect: context.headers.get('location') ?? '/',
    }
  }

  const router = createStaticRouter(dataRoutes, context)
  const parts = renderAppParts(
    <StaticRouterProvider router={router} context={context} hydrate />,
    user
  )

  return {
    ...parts,
    statusCode: context.statusCode ?? 200,
  }
}

export async function renderErrorPage(error: unknown) {
  console.error('SSR error:', error)

  try {
    const { query, dataRoutes } = createStaticHandler(routes)
    const fallbackRequest = new Request(
      `http://localhost${SERVER_ERROR_PAGE_PATH}`
    )
    const context = await query(fallbackRequest)

    if (!(context instanceof Response)) {
      const router = createStaticRouter(dataRoutes, context)
      const parts = renderAppParts(
        <StaticRouterProvider router={router} context={context} hydrate />
      )

      return {
        ...parts,
        statusCode: 500,
      }
    }
  } catch (fallbackError) {
    console.error('Failed to render ServerErrorPage via router:', fallbackError)
  }

  // Запасной вариант без роутера
  const parts = renderAppParts(<ServerErrorPage />)

  return {
    ...parts,
    statusCode: 500,
  }
}
