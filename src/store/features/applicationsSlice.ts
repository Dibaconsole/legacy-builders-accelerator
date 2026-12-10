import { createSlice } from "@reduxjs/toolkit";
import type { Application } from "@/model/application";

export type ApplicationsState = Application[];

/** Filled from the API state (see store/actions/shared.ts). */
const applicationsSlice = createSlice({
  name: "applications",
  initialState: [] as ApplicationsState,
  reducers: {},
});

export default applicationsSlice.reducer;
