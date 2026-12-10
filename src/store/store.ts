import { combineReducers, configureStore, createAction, createSlice, type PayloadAction, type ThunkAction, type UnknownAction } from "@reduxjs/toolkit";
import { buildSprints } from "@/data/seed";
import type { PlatformSnapshot, User } from "@/model/platform";
import applicationsReducer from "./features/applicationsSlice";
import communicationsReducer from "./features/communicationsSlice";
import programReducer from "./features/programSlice";
import usersReducer from "./features/usersSlice";

/** Client-only flags: first state load done, demo accounts offered on the sign-in page. */
const metaSlice = createSlice({
  name: "meta",
  initialState: { hydrated: false, demoAccounts: [] as User[] },
  reducers: {
    hydrated: (state) => {
      state.hydrated = true;
    },
    demoAccountsLoaded: (state, action: PayloadAction<User[]>) => {
      state.demoAccounts = action.payload;
    },
  },
});
export const { hydrated, demoAccountsLoaded } = metaSlice.actions;

/** Replace the whole platform with the state returned by the API. */
export const snapshotReplaced = createAction<PlatformSnapshot>("platform/snapshotReplaced");

const combined = combineReducers({
  users: usersReducer,
  applications: applicationsReducer,
  program: programReducer,
  communications: communicationsReducer,
  meta: metaSlice.reducer,
});

type CombinedState = ReturnType<typeof combined>;
type Meta = CombinedState["meta"];

export function fromSnapshot(s: PlatformSnapshot, meta: Meta = { hydrated: false, demoAccounts: [] }): CombinedState {
  return {
    users: { list: s.users, current: s.current },
    applications: s.apps,
    program: { cohorts: s.cohorts, sprints: s.sprints, enrollments: s.enrollments, minReviews: s.minReviews ?? 1 },
    communications: { notes: s.notes, mails: s.mails, inquiries: s.inquiries, audit: s.audit },
    meta,
  };
}

/** Before the first API answer: no data except the curriculum baseline (public pages render it). */
const emptySnapshot = (): PlatformSnapshot => ({
  users: [],
  apps: [],
  cohorts: [],
  enrollments: [],
  sprints: buildSprints(),
  notes: [],
  mails: [],
  inquiries: [],
  audit: [],
  current: null,
  minReviews: 1,
});

const rootReducer = (state: CombinedState | undefined, action: UnknownAction): CombinedState => {
  if (snapshotReplaced.match(action)) return fromSnapshot(action.payload, state?.meta);
  return combined(state, action);
};

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    preloadedState: fromSnapshot(emptySnapshot()),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;
