import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Localized } from "@/model/common";
import type { Sprint, TranslationStatus } from "@/model/curriculum";
import type { Cohort, CohortStatus, Enrollment, EnrollmentStatus, Submission } from "@/model/platform";

/** Cohorts, curriculum and enrollments (the running program). */
export interface ProgramState {
  cohorts: Cohort[];
  sprints: Sprint[];
  enrollments: Enrollment[];
  minReviews: number;
}

const initialState: ProgramState = { cohorts: [], sprints: [], enrollments: [], minReviews: 1 };

const programSlice = createSlice({
  name: "program",
  initialState,
  reducers: {
    cohortCreated: (state, action: PayloadAction<Cohort>) => {
      state.cohorts.push(action.payload);
    },
    cohortStatusChanged: (state, action: PayloadAction<{ id: string; status: CohortStatus }>) => {
      const cohort = state.cohorts.find((c) => c.id === action.payload.id);
      if (cohort) cohort.status = action.payload.status;
    },
    sprintUpdated: (
      state,
      action: PayloadAction<{ index: number; title: Localized; outcome: Localized; trStatus: TranslationStatus }>,
    ) => {
      const sprint = state.sprints[action.payload.index];
      if (sprint) Object.assign(sprint, { title: action.payload.title, outcome: action.payload.outcome, trStatus: action.payload.trStatus });
    },
    deliverableUpdated: (
      state,
      action: PayloadAction<{ index: number; dIndex: number; title: Localized; instruction: Localized; trStatus: TranslationStatus }>,
    ) => {
      const d = state.sprints[action.payload.index]?.dels[action.payload.dIndex];
      if (d) Object.assign(d, { title: action.payload.title, instruction: action.payload.instruction, trStatus: action.payload.trStatus });
    },
    enrollmentCreated: (state, action: PayloadAction<Enrollment>) => {
      state.enrollments.push(action.payload);
    },
    onboardingStepCompleted: (
      state,
      action: PayloadAction<{ userId: string; step: string; at: string; data?: Record<string, unknown>; activate: boolean }>,
    ) => {
      const e = state.enrollments.find((x) => x.userId === action.payload.userId);
      if (!e) return;
      e.steps[action.payload.step] = { done: action.payload.at, data: action.payload.data };
      if (action.payload.activate) e.status = "ACTIVE";
    },
    ventureUpdated: (state, action: PayloadAction<{ userId: string; venture: Enrollment["venture"] }>) => {
      const e = state.enrollments.find((x) => x.userId === action.payload.userId);
      if (e) e.venture = action.payload.venture;
    },
    enrollmentStatusChanged: (state, action: PayloadAction<{ userId: string; status: EnrollmentStatus }>) => {
      const e = state.enrollments.find((x) => x.userId === action.payload.userId);
      if (e) e.status = action.payload.status;
    },
    submissionWritten: (state, action: PayloadAction<{ userId: string; code: string; submission: Submission }>) => {
      const e = state.enrollments.find((x) => x.userId === action.payload.userId);
      if (e) e.subs[action.payload.code] = action.payload.submission;
    },
  },
});

export const {
  cohortCreated,
  cohortStatusChanged,
  sprintUpdated,
  deliverableUpdated,
  enrollmentCreated,
  onboardingStepCompleted,
  ventureUpdated,
  enrollmentStatusChanged,
  submissionWritten,
} = programSlice.actions;
export default programSlice.reducer;
