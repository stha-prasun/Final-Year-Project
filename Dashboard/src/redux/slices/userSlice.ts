import { createSlice } from '@reduxjs/toolkit'
import type { User } from '../types'

type UserState = { loggedInUser: User | null }

const initialState: UserState = { loggedInUser: null }

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setLoggedInUser: (state, action) => {
      state.loggedInUser = action.payload
    },
  },
})

export const { setLoggedInUser } = userSlice.actions
export default userSlice.reducer
