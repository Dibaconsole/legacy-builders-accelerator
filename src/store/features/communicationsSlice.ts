import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuditEntry, Inquiry, Notification, OutboxMail } from "@/model/platform";

/** In-app notifications, demo email outbox, public inquiries and the audit log. */
export interface CommunicationsState {
  notes: Notification[];
  mails: OutboxMail[];
  inquiries: Inquiry[];
  audit: AuditEntry[];
}

const initialState: CommunicationsState = { notes: [], mails: [], inquiries: [], audit: [] };

const communicationsSlice = createSlice({
  name: "communications",
  initialState,
  reducers: {
    notificationAdded: (state, action: PayloadAction<Notification>) => {
      state.notes.unshift(action.payload);
    },
    notificationsRead: (state, action: PayloadAction<string>) => {
      state.notes.forEach((n) => {
        if (n.userId === action.payload) n.read = true;
      });
    },
    mailQueued: (state, action: PayloadAction<OutboxMail>) => {
      state.mails.unshift(action.payload);
    },
    inquiryReceived: (state, action: PayloadAction<Inquiry>) => {
      state.inquiries.unshift(action.payload);
    },
    inquiryHandled: (state, action: PayloadAction<string>) => {
      const inquiry = state.inquiries.find((i) => i.id === action.payload);
      if (inquiry) inquiry.handled = true;
    },
    auditLogged: (state, action: PayloadAction<AuditEntry>) => {
      state.audit.unshift(action.payload);
    },
  },
});

export const { notificationAdded, notificationsRead, mailQueued, inquiryReceived, inquiryHandled, auditLogged } =
  communicationsSlice.actions;
export default communicationsSlice.reducer;
