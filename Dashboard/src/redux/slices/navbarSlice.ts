import { createSlice } from '@reduxjs/toolkit'
import type { Navbar } from '../types'

type NavbarState = { navbar: Navbar | null }

const initialState: NavbarState = { navbar: null }

const navbarSlice = createSlice({
  name: 'navbar',
  initialState,
  reducers: {
    setNavbar: (state, action) => {
      state.navbar = action.payload
    },
  },
})

export const { setNavbar } = navbarSlice.actions
export default navbarSlice.reducer
