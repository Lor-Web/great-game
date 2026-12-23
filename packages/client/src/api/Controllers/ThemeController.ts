import type { AppDispatch } from '../../store'
import { setTheme } from '../../store/themeSlice'
import ThemeAPI, { type Theme } from '../Models/theme-api'

class ThemeController {
  public async getTheme(dispatch: AppDispatch, signal?: AbortSignal) {
    const response = await ThemeAPI.getTheme(signal)
    if (signal?.aborted) return null

    dispatch(setTheme(response.theme))
    return response.theme
  }

  public async updateTheme(theme: Theme, dispatch: AppDispatch) {
    const response = await ThemeAPI.updateTheme(theme)
    dispatch(setTheme(response.theme))
    return response.theme
  }
}

export default new ThemeController()
