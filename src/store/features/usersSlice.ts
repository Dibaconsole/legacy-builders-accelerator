import { createSlice } from "@reduxjs/toolkit";
import type { User } from "@/model/platform";

export interface UsersState {
  list: User[];
  /** Signed-in user id (null for visitors). */
  current: string | null;
}

/** Filled from the API state (see store/actions/shared.ts). */
const usersSlice = createSlice({
  name: "users",
  initialState: { list: [], current: null } as UsersState,
  reducers: {},
});

export default usersSlice.reducer;
