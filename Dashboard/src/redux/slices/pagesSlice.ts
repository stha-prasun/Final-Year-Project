import { createSlice } from '@reduxjs/toolkit'
import type { PageListItem } from '../types'

type PagesState = { pages: PageListItem[] }

const initialState: PagesState = { pages: [] }

const pagesSlice = createSlice({
  name: 'pages',
  initialState,
  reducers: {
    setPages: (state, action) => {
      state.pages = action.payload
    },
  },
})

export const { setPages } = pagesSlice.actions
export default pagesSlice.reducer
