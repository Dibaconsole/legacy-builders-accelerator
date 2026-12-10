import { createSlice } from "@reduxjs/toolkit";
import type { Sprint } from "@/model/curriculum";
import type { Cohort, Enrollment } from "@/model/platform";

/** Cohorts, curriculum and enrollments (the running program). */
export interface ProgramState {
  cohorts: Cohort[];
  sprints: Sprint[];
  enrollments: Enrollment[];
  minReviews: number;
}

/** Filled from the API state (see store/actions/shared.ts). */
const programSlice = createSlice({
  name: "program",
  initialState: { cohorts: [], sprints: [], enrollments: [], minReviews: 1 } as ProgramState,
  reducers: {},
});

export default programSlice.reducer;
