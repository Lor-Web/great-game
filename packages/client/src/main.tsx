import { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { Provider } from 'react-redux'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from './errorBoundary/ErrorBoundary'
import { SsrApp } from './pages/SsrPage'
import { routes } from './routes'
import { store } from './store'
import { registerServiceWorker } from './utils/registerServiceWorker'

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
