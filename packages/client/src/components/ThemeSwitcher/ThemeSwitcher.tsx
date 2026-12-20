import { Switch } from 'antd'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { toggleTheme } from '../../store/themeSlice'

import styles from './theme-switcher.module.css'

export const ThemeSwitcher = () => {
  const currentTheme = useAppSelector(state => state.theme.current)
  const dispatch = useAppDispatch()

  const handleThemeChange = () => {
    dispatch(toggleTheme())
  }

  return (
    <div className={styles.themeSwitcher}>
      <span>Тёмная тема</span>
      <Switch
        checked={currentTheme === 'dark'}
        onChange={handleThemeChange}
        checkedChildren="Вкл"
        unCheckedChildren="Выкл"
      />
    </div>
  )
}
