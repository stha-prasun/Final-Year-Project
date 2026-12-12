import { configureStore } from '@reduxjs/toolkit'
import navbarReducer from './slices/navbarSlice'
import pageReducer from './slices/pageSlice'
import pagesReducer from './slices/pagesSlice'
import userReducer from './slices/userSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    pages: pagesReducer,
    page: pageReducer,
    navbar: navbarReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store
