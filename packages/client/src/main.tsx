import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AppShell } from '../src/appShell'
import { routes } from './routes'
import { createAppStore } from './store'
import { registerServiceWorker } from './utils/registerServiceWorker'

declare global {
  interface Window {
    __INITIAL_STATE__?: Record<string, unknown>
    __staticRouterHydrationData?: Record<string, unknown>
  }
}

// Подхватываем состояние, собранное на сервере
const store = createAppStore(window.__INITIAL_STATE__ as never)

const router = createBrowserRouter(routes, {
  hydrationData: window.__staticRouterHydrationData as never,
})

ReactDOM.hydrateRoot(
  document.getElementById('root') as HTMLElement,
  <AppShell store={store}>
    <RouterProvider router={router} />
  </AppShell>
)

registerServiceWorker()
