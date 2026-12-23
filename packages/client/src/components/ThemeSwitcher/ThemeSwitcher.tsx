import { Switch } from 'antd'
import ThemeController from '../../api/Controllers/ThemeController'
import { useAppDispatch, useAppSelector } from '../../store/hooks'

import styles from './theme-switcher.module.css'

export const ThemeSwitcher = () => {
  const currentTheme = useAppSelector(state => state.theme.current)
  const dispatch = useAppDispatch()

  const handleThemeChange = async (checked: boolean) => {
    const newTheme = checked ? 'dark' : 'light'

    try {
      await ThemeController.updateTheme(newTheme, dispatch)
    } catch (error) {
      console.error('Не удалось сохранить тему:', error)
    }
  }

  return (
    <div className={styles.themeSwitcher}>
      <span id="theme-switcher-label">Тёмная тема</span>
      <Switch
        aria-labelledby="theme-switcher-label"
        checked={currentTheme === 'dark'}
        onChange={handleThemeChange}
        checkedChildren="Вкл"
        unCheckedChildren="Выкл"
      />
    </div>
  )
}
