import { combineReducers, configureStore, createAction, createSlice, type ThunkAction, type UnknownAction } from "@reduxjs/toolkit";
import { createSeed } from "@/data/seed";
import type { PlatformSnapshot } from "@/model/platform";
import applicationsReducer from "./features/applicationsSlice";
import communicationsReducer from "./features/communicationsSlice";
import programReducer from "./features/programSlice";
import usersReducer from "./features/usersSlice";

/** Client-only flags (never exported in snapshots). */
const metaSlice = createSlice({
  name: "meta",
  initialState: { hydrated: false },
  reducers: {
    hydrated: (state) => {
      state.hydrated = true;
    },
  },
});
export const { hydrated } = metaSlice.actions;

/** Replace the whole platform (reset, import, restore from storage). */
export const snapshotReplaced = createAction<PlatformSnapshot>("platform/snapshotReplaced");

const combined = combineReducers({
  users: usersReducer,
  applications: applicationsReducer,
  program: programReducer,
  communications: communicationsReducer,
  meta: metaSlice.reducer,
});

type CombinedState = ReturnType<typeof combined>;

export function fromSnapshot(s: PlatformSnapshot, meta = { hydrated: false }): CombinedState {
  return {
    users: { list: s.users, current: s.current },
    applications: s.apps,
    program: { cohorts: s.cohorts, sprints: s.sprints, enrollments: s.enrollments, minReviews: s.minReviews ?? 1 },
    communications: { notes: s.notes, mails: s.mails, inquiries: s.inquiries, audit: s.audit },
    meta,
  };
}

export function toSnapshot(state: CombinedState): PlatformSnapshot {
  return {
    users: state.users.list,
    apps: state.applications,
    cohorts: state.program.cohorts,
    enrollments: state.program.enrollments,
    sprints: state.program.sprints,
    notes: state.communications.notes,
    mails: state.communications.mails,
    inquiries: state.communications.inquiries,
    audit: state.communications.audit,
    current: state.users.current,
    minReviews: state.program.minReviews,
  };
}

/** Minimal shape check for imported / stored snapshots. */
export const isSnapshot = (value: unknown): value is PlatformSnapshot =>
  !!value &&
  typeof value === "object" &&
  Array.isArray((value as PlatformSnapshot).users) &&
  Array.isArray((value as PlatformSnapshot).apps) &&
  Array.isArray((value as PlatformSnapshot).sprints);

const rootReducer = (state: CombinedState | undefined, action: UnknownAction): CombinedState => {
  if (snapshotReplaced.match(action)) return fromSnapshot(action.payload, state?.meta ?? { hydrated: true });
  return combined(state, action);
};

export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    preloadedState: fromSnapshot(createSeed()),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;
