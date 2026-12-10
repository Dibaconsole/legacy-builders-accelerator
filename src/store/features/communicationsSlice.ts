import { createSlice } from "@reduxjs/toolkit";
import type { AuditEntry, Inquiry, Notification, OutboxMail } from "@/model/platform";

/** In-app notifications, sent emails, public inquiries and the audit log. */
export interface CommunicationsState {
  notes: Notification[];
  mails: OutboxMail[];
  inquiries: Inquiry[];
  audit: AuditEntry[];
}

/** Filled from the API state (see store/actions/shared.ts). */
const communicationsSlice = createSlice({
  name: "communications",
  initialState: { notes: [], mails: [], inquiries: [], audit: [] } as CommunicationsState,
  reducers: {},
});

export default communicationsSlice.reducer;
