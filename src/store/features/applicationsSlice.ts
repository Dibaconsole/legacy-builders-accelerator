import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AdmissionReview,
  Application,
  ApplicationDocument,
  ApplicationStatus,
  Clarification,
  Interview,
  SectionResponses,
} from "@/model/application";

export type ApplicationsState = Application[];

const find = (state: ApplicationsState, id: string) => state.find((a) => a.id === id);

const applicationsSlice = createSlice({
  name: "applications",
  initialState: [] as ApplicationsState,
  reducers: {
    applicationCreated: (state, action: PayloadAction<Application>) => {
      state.push(action.payload);
    },
    sectionSaved: (state, action: PayloadAction<{ id: string; section: string; values: SectionResponses }>) => {
      const app = find(state, action.payload.id);
      if (app && app.status === "DRAFT") app.responses[action.payload.section] = action.payload.values;
    },
    documentAdded: (state, action: PayloadAction<{ id: string; doc: ApplicationDocument }>) => {
      find(state, action.payload.id)?.docs.push(action.payload.doc);
    },
    documentRemoved: (state, action: PayloadAction<{ id: string; docId: string }>) => {
      const app = find(state, action.payload.id);
      if (app) app.docs = app.docs.filter((d) => d.id !== action.payload.docId);
    },
    statusChanged: (
      state,
      action: PayloadAction<{ id: string; to: ApplicationStatus; actor: string | null; note?: string; at: string }>,
    ) => {
      const { id, to, actor, note, at } = action.payload;
      const app = find(state, id);
      if (!app) return;
      app.events.push({ from: app.status, to, actor, note: note || undefined, at });
      app.status = to;
    },
    applicationSubmitted: (state, action: PayloadAction<{ id: string; cohortId: string | null; at: string }>) => {
      const app = find(state, action.payload.id);
      if (!app) return;
      app.cohortId = app.cohortId ?? action.payload.cohortId;
      app.submittedAt = action.payload.at;
    },
    reviewerAssigned: (state, action: PayloadAction<{ id: string; reviewerId: string }>) => {
      const app = find(state, action.payload.id);
      if (app && !app.reviews.some((r) => r.reviewerId === action.payload.reviewerId))
        app.reviews.push({ reviewerId: action.payload.reviewerId });
    },
    reviewSubmitted: (state, action: PayloadAction<{ id: string; review: AdmissionReview }>) => {
      const app = find(state, action.payload.id);
      const review = app?.reviews.find((r) => r.reviewerId === action.payload.review.reviewerId);
      if (review) Object.assign(review, action.payload.review);
    },
    clarificationRequested: (state, action: PayloadAction<{ id: string; clarification: Clarification }>) => {
      find(state, action.payload.id)?.clar.unshift(action.payload.clarification);
    },
    clarificationAnswered: (state, action: PayloadAction<{ id: string; clarId: string; response: string; at: string }>) => {
      const c = find(state, action.payload.id)?.clar.find((x) => x.id === action.payload.clarId);
      if (c) {
        c.resp = action.payload.response;
        c.respAt = action.payload.at;
      }
    },
    interviewScheduled: (state, action: PayloadAction<{ id: string; interview: Interview }>) => {
      find(state, action.payload.id)?.interviews.unshift(action.payload.interview);
    },
  },
});

export const {
  applicationCreated,
  sectionSaved,
  documentAdded,
  documentRemoved,
  statusChanged,
  applicationSubmitted,
  reviewerAssigned,
  reviewSubmitted,
  clarificationRequested,
  clarificationAnswered,
  interviewScheduled,
} = applicationsSlice.actions;
export default applicationsSlice.reducer;
