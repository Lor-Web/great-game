import { Switch } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setTheme } from '../../store/themeSlice'

import styles from './theme-switcher.module.css'

export const ThemeSwitcher = () => {
  const currentTheme = useAppSelector(state => state.theme.current)
  const dispatch = useAppDispatch()

  const handleThemeChange = (checked: boolean) => {
    dispatch(setTheme(checked ? 'dark' : 'light'))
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
