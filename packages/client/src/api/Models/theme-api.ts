import HTTPTransport from '../services/HTTPTransport'

export type Theme = 'light' | 'dark'

interface ThemeResponse {
  theme: Theme
}

const isThemeResponse = (data: unknown): data is ThemeResponse => {
  if (typeof data !== 'object' || data === null || !('theme' in data)) {
    return false
  }

  return data.theme === 'light' || data.theme === 'dark'
}

const httpTransport = new HTTPTransport('/api')

class ThemeAPI {
  getTheme(signal?: AbortSignal) {
    return httpTransport.get<ThemeResponse>('/theme', {
      signal,
      bypassCache: true,
      validate: isThemeResponse,
    })
  }

  updateTheme(theme: Theme, signal?: AbortSignal) {
    return httpTransport.put<ThemeResponse>('/theme', {
      data: { theme },
      signal,
      validate: isThemeResponse,
    })
  }
}

export default new ThemeAPI()
