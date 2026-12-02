import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Role } from "@/constants/roles";
import type { Locale } from "@/i18n/config";
import type { User } from "@/model/platform";

export interface UsersState {
  list: User[];
  /** Signed-in user id (null for visitors). */
  current: string | null;
}

const initialState: UsersState = { list: [], current: null };

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    currentUserChanged: (state, action: PayloadAction<string | null>) => {
      state.current = action.payload;
    },
    userAdded: (state, action: PayloadAction<User>) => {
      state.list.push(action.payload);
    },
    emailVerified: (state, action: PayloadAction<string>) => {
      const user = state.list.find((u) => u.id === action.payload);
      if (user) user.verified = true;
    },
    profileUpdated: (state, action: PayloadAction<{ id: string; first?: string; last?: string; locale?: Locale; tz?: string }>) => {
      const { id, ...changes } = action.payload;
      const user = state.list.find((u) => u.id === id);
      if (user) Object.assign(user, Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined)));
    },
    roleGranted: (state, action: PayloadAction<{ id: string; role: Role }>) => {
      const user = state.list.find((u) => u.id === action.payload.id);
      if (user && !user.roles.includes(action.payload.role)) user.roles.push(action.payload.role);
    },
    roleRevoked: (state, action: PayloadAction<{ id: string; role: Role }>) => {
      const user = state.list.find((u) => u.id === action.payload.id);
      if (user) user.roles = user.roles.filter((r) => r !== action.payload.role);
    },
  },
});

export const { currentUserChanged, userAdded, emailVerified, profileUpdated, roleGranted, roleRevoked } = usersSlice.actions;
export default usersSlice.reducer;
