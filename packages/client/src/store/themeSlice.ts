import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { clearUser } from './userSlice'

export type Theme = 'light' | 'dark'

interface ThemeState {
  current: Theme
}

const initialState: ThemeState = {
  current: 'light',
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.current = action.payload
    },
    toggleTheme: state => {
      state.current = state.current === 'light' ? 'dark' : 'light'
    },
  },
  extraReducers: builder => {
    builder.addCase(clearUser, state => {
      state.current = 'light'
    })
  },
})

export const { setTheme, toggleTheme } = themeSlice.actions

export default themeSlice.reducer
