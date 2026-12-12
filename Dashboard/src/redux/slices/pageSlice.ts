import { createSlice } from '@reduxjs/toolkit'
import type { Page } from '../types'

type PageState = { page: Page | null }

const initialState: PageState = { page: null }

const pageSlice = createSlice({
  name: 'page',
  initialState,
  reducers: {
    setPage: (state, action) => {
      state.page = action.payload
    },
  },
})

export const { setPage } = pageSlice.actions
export default pageSlice.reducer
