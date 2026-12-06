import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router-dom'
import { AppShell } from '../appShell'
import { routes } from '../routes'
import { createAppStore } from '../store'
import { htmlTemplate } from './htmlTemplate'

// Имена хешированных ассетов, прочитанные из index.html клиентской сборки иначе не получается подтягивать стили
export type Assets = {
  js: string
  css: string[]
}

const DEFAULT_ASSETS: Assets = { js: '/assets/index.js', css: [] }

export async function renderPage(
  request: Request,
  assets: Assets = DEFAULT_ASSETS
) {
  const { query, dataRoutes } = createStaticHandler(routes)
  const context = await query(request)

  // Редиректы и 404
  if (context instanceof Response) {
    return {
      statusCode: context.status,
      redirect: context.headers.get('location') ?? '/',
    }
  }

  // Каждому запросу — свой стор и свой кеш стилей
  const store = createAppStore()
  const styleCache = createCache()

  const router = createStaticRouter(dataRoutes, context)

  // выполняем гидрацию
  const jsx = renderToString(
    <StyleProvider cache={styleCache}>
      <AppShell store={store}>
        <StaticRouterProvider router={router} context={context} hydrate />
      </AppShell>
    </StyleProvider>
  )

  // Сгенерированные antd-стили превращаем в теги
  const raw = extractStyle(styleCache)
  const antdStyleTags =
    typeof raw === 'string' ? raw : renderToStaticMarkup(raw)

  // Экранируем "<", чтобы "</script>" внутри состояния не закрыл тег
  const serializedState = JSON.stringify(store.getState()).replace(
    /</g,
    '\\u003c'
  )

  return {
    html: htmlTemplate(jsx, serializedState, antdStyleTags, assets),
    statusCode: context.statusCode ?? 200,
  }
}

export async function renderErrorPage(
  error: unknown,
  assets: Assets = DEFAULT_ASSETS
) {
  console.error('SSR error:', error)

  const store = createAppStore()
  const styleCache = createCache()

  const jsx = renderToString(
    <StyleProvider cache={styleCache}>
      <AppShell store={store}>
        <div>Что-то пошло не так. Попробуйте обновить страницу.</div>
      </AppShell>
    </StyleProvider>
  )

  const raw = extractStyle(styleCache)
  const antdStyleTags =
    typeof raw === 'string' ? raw : renderToStaticMarkup(raw)
  const serializedState = JSON.stringify(store.getState()).replace(
    /</g,
    '\\u003c'
  )

  return {
    html: htmlTemplate(jsx, serializedState, antdStyleTags, assets),
    statusCode: 500,
  }
}
