import type { Localized } from "@/model/common";
import { nowIso, createId } from "@/lib/utils";
import { auditLogged, mailQueued, notificationAdded } from "../features/communicationsSlice";
import type { AppThunk } from "../store";

/** Record an action in the audit log (actor = signed-in user). */
export const audit =
  (action: string, entity: string): AppThunk =>
  (dispatch, getState) => {
    dispatch(auditLogged({ at: nowIso(), actor: getState().users.current, action, entity }));
  };

/** Send an in-app notification and a demo email in the recipient's language. */
export const notify =
  (userId: string, title: Localized, body: Localized, link?: string): AppThunk =>
  (dispatch, getState) => {
    const user = getState().users.list.find((u) => u.id === userId);
    if (!user) return;
    const at = nowIso();
    dispatch(notificationAdded({ id: createId(), userId, title: title[user.locale], body: body[user.locale], link, at }));
    dispatch(mailQueued({ to: user.email, subject: title[user.locale], body: body[user.locale], at }));
  };

export type ActionResult<E extends string = string> = { ok: true } | { ok: false; error: E };
