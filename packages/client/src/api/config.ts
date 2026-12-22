export const BASE_URL = '/api/v2'
export const AUTH_TIMEOUT_MS = 5000
export const API_TIMEOUT_MS = 30000
// Прокси сначала проверяет сессию, затем выполняет запрос. Оставляем запас на сеть.
export const REQUEST_TIMEOUT_MS = AUTH_TIMEOUT_MS + API_TIMEOUT_MS + 5000
