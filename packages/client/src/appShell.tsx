import { theme as antdTheme, ConfigProvider } from 'antd'
import { type ReactNode, useEffect } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { Provider } from 'react-redux'
import { ThemeSwitcher } from './components/ThemeSwitcher/ThemeSwitcher'
import { ErrorBoundary } from './errorBoundary/ErrorBoundary'
import { useAppSelector } from './store/hooks'

type AppShellProps = {
  store: ReturnType<typeof import('./store/index').createAppStore>
  children: ReactNode
}

function ThemeSettings({ children }: { children: ReactNode }) {
  const currentTheme = useAppSelector(state => state.theme.current)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme)
  }, [currentTheme])

  return (
    <ConfigProvider
      theme={{
        algorithm:
          currentTheme === 'dark'
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
      }}>
      <>
        <ThemeSwitcher />
        {children}
      </>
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
