import {
  configureStore,
  type PreloadedStateShapeFromReducersMapObject,
} from '@reduxjs/toolkit'
import type { Reducer, UnknownAction } from 'redux'
import forumReducer from './forumSlice'
import gameReducer from './gameSlice'
import themeReducer from './themeSlice'
import userReducer from './userSlice'

type SliceReducer<S> = Reducer<S, UnknownAction, S | undefined>

const reducers = {
  user: userReducer as SliceReducer<ReturnType<typeof userReducer>>,
  game: gameReducer as SliceReducer<ReturnType<typeof gameReducer>>,
  theme: themeReducer as SliceReducer<ReturnType<typeof themeReducer>>,
  forum: forumReducer as SliceReducer<ReturnType<typeof forumReducer>>,
}

export type AppPreloadedState = PreloadedStateShapeFromReducersMapObject<
  typeof reducers
>

export const createAppStore = (preloadedState?: AppPreloadedState) =>
  configureStore({
    reducer: reducers,
    preloadedState,
  })

export type AppStore = ReturnType<typeof createAppStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']

let clientStore: AppStore | undefined

export const setClientStore = (store: AppStore) => {
  clientStore = store
}

export const getClientStore = () => clientStore
