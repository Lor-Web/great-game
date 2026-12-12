import { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AppShell } from '../src/appShell'
import { ErrorBoundary } from './errorBoundary/ErrorBoundary'
import { SsrApp } from './pages/SsrPage'
import { routes } from './routes'
import { type AppPreloadedState, createAppStore } from './store'
import { registerServiceWorker } from './utils/registerServiceWorker'

declare global {
  interface Window {
    __INITIAL_STATE__?: AppPreloadedState
    __staticRouterHydrationData?: Record<string, unknown>
  }
}

// Подхватываем состояние, собранное на сервере
const store = createAppStore(window.__INITIAL_STATE__)

const router = createBrowserRouter(routes, {
  hydrationData: window.__staticRouterHydrationData as never,
})

ReactDOM.hydrateRoot(
  document.getElementById('root') as HTMLElement,
  <AppShell store={store}>
    <RouterProvider router={router} />
  </AppShell>
)
const router = createBrowserRouter(routes)
const root = document.getElementById('root') as HTMLElement

const app = (
  <ErrorBoundary>
    <Provider store={store}>
      <HelmetProvider>
        <RouterProvider router={router} />
      </HelmetProvider>
    </Provider>
  </ErrorBoundary>
)

function HydratedApp() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])

  return hydrated ? app : <SsrApp />
}

if (root.firstElementChild) {
  ReactDOM.hydrateRoot(root, <HydratedApp />)
} else {
  ReactDOM.createRoot(root).render(app)
}

registerServiceWorker()
