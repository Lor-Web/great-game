import { configureStore } from '@reduxjs/toolkit'
import gameReducer from './gameSlice'
import userReducer from './userSlice'

export const createAppStore = () =>
  configureStore({
    reducer: {
      user: userReducer,
      game: gameReducer,
    },
  })

// Типизация
export type AppStore = ReturnType<typeof createAppStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
