import { theme as antdTheme, ConfigProvider } from 'antd'
import { type ReactNode, useEffect, useRef } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { Provider, useStore } from 'react-redux'
import ThemeController from './api/Controllers/ThemeController'
import { ThemeSwitcher } from './components/ThemeSwitcher/ThemeSwitcher'
import { ErrorBoundary } from './errorBoundary/ErrorBoundary'
import type { RootState } from './store'
import { useAppSelector } from './store/hooks'

type AppShellProps = {
  store: ReturnType<typeof import('./store/index').createAppStore>
  children: ReactNode
}

function ThemeSettings({ children }: { children: ReactNode }) {
  const currentTheme = useAppSelector(state => state.theme.current)
  const isAuth = useAppSelector(state => state.user.isAuth)
  const store = useStore<RootState>()

  const wasAuth = useRef(isAuth)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme)
  }, [currentTheme])

  // Загрузка темы при запуске и после входа в аккаунт
  useEffect(() => {
    const justLoggedOut = wasAuth.current && !isAuth
    wasAuth.current = isAuth

    if (justLoggedOut) return

    const controller = new AbortController()

    ThemeController.getTheme(store.dispatch, controller.signal).catch(error => {
      if (!controller.signal.aborted) {
        console.error('Theme loading error:', error)
      }
    })

    return () => controller.abort()
  }, [isAuth, store])

  return (
    <ConfigProvider
      theme={{
        algorithm:
          currentTheme === 'dark'
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
      }}>
      <ThemeSwitcher />
      {children}
    </ConfigProvider>
  )
}

// Прокидываем store для всех компонентов с инициализацией
export function AppShell({ store, children }: AppShellProps) {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <HelmetProvider>
          <ThemeSettings>{children}</ThemeSettings>
        </HelmetProvider>
      </Provider>
    </ErrorBoundary>
  )
}
