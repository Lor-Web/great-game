import { Router } from 'express'
import { ThemeApi } from './ThemeApi'

const themeRouter = Router()

themeRouter.get('/', ThemeApi.getTheme)
themeRouter.put('/', ThemeApi.updateTheme)

export default themeRouter
