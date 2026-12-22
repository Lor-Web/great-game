import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AppShell } from './appShell'
import { routes } from './routes'
import { type AppPreloadedState, createAppStore, setClientStore } from './store'
import { saveOfflineAccess, saveOfflineUser } from './utils/offlineAccess'
import { registerServiceWorker } from './utils/registerServiceWorker'

declare global {
  interface Window {
    __INITIAL_STATE__?: AppPreloadedState
    __staticRouterHydrationData?: Record<string, unknown>
  }
}

// Подхватываем состояние, собранное на сервере
const store = createAppStore(window.__INITIAL_STATE__)
setClientStore(store)

const initialUser = store.getState().user.user
if (initialUser) {
  try {
    saveOfflineUser(initialUser)
    saveOfflineAccess()
  } catch (error) {
    console.error('Не удалось обновить офлайн-профиль', error)
  }
}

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
