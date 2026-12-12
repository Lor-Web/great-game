import type { ReactNode } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { Provider } from 'react-redux'
import { AuthInitializer } from './components/AuthInitializer/AuthInitializer'
import { ErrorBoundary } from './errorBoundary/ErrorBoundary'

type AppShellProps = {
  store: ReturnType<typeof import('./store/index').createAppStore>
  children: ReactNode
}

// Прокидываем store для всех компонентов с инициализацией
export function AppShell({ store, children }: AppShellProps) {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <HelmetProvider>
          <AuthInitializer>{children}</AuthInitializer>
        </HelmetProvider>
      </Provider>
    </ErrorBoundary>
  )
}
