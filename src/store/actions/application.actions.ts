import { en, fr } from "@/i18n/dictionaries";
import { createId, nowIso } from "@/lib/utils";
import type {
  ApplicationDocument,
  ApplicationStatus,
  FieldError,
  Recommendation,
  SectionResponses,
} from "@/model/application";
import {
  canTransition,
  checkTransition,
  sanitizeSection,
  SECURE_URL_RE,
  UPLOAD_EXTENSIONS,
  UPLOAD_MAX_BYTES,
  validateApplication,
  validateSection,
  weightedScore,
} from "@/services/application.service";
import { getSection } from "@/data/application-form";
import { admissionsRubric } from "@/data/admissions";
import { latestApplication, permissionsFor } from "@/services/permission.service";
import {
  applicationCreated,
  applicationSubmitted,
  clarificationAnswered,
  clarificationRequested,
  documentAdded,
  documentRemoved,
  interviewScheduled,
  reviewerAssigned,
  reviewSubmitted,
  sectionSaved,
  statusChanged,
} from "../features/applicationsSlice";
import { enrollmentCreated } from "../features/programSlice";
import { roleGranted } from "../features/usersSlice";
import type { AppThunk, RootState } from "../store";
import { audit, notify, type ActionResult } from "./shared";

const currentUser = (s: RootState) => s.users.list.find((u) => u.id === s.users.current) ?? null;
const activeApp = (s: RootState) => latestApplication({ apps: s.applications }, s.users.current, true);
const companyOf = (app: { responses: Record<string, SectionResponses>; id: string }) =>
  String(app.responses.company?.companyName ?? app.id);

/** Create the draft application if needed. Returns the path to continue on. */
export const startApplication = (): AppThunk<string> => (dispatch, getState) => {
  const user = currentUser(getState());
  if (!user) return "/apply";
  if (!activeApp(getState())) {
    const cohort = getState().program.cohorts.find((c) => c.status === "ADMISSIONS_OPEN");
    dispatch(
      applicationCreated({
        id: createId(),
        applicantId: user.id,
        status: "DRAFT",
        cohortId: cohort?.id ?? null,
        responses: { contact: { firstName: user.first, lastName: user.last, language: user.locale, timezone: user.tz } },
        docs: [],
        events: [],
        reviews: [],
        clar: [],
        interviews: [],
        createdAt: nowIso(),
        demo: false,
      }),
    );
    dispatch(audit("application.created", user.email));
  }
  return activeApp(getState())?.status === "DRAFT" ? "/apply/form/contact" : "/apply/status";
};

/** Autosave a section. Returns non-blocking format errors to display inline. */
export const saveSection =
  (section: string, raw: SectionResponses): AppThunk<FieldError[]> =>
  (dispatch, getState) => {
    const app = activeApp(getState());
    const def = getSection(section);
    if (!app || app.status !== "DRAFT" || !def) return [];
    const values = sanitizeSection(section, raw);
    dispatch(sectionSaved({ id: app.id, section, values }));
    if (section === "company") dispatch(audit("application.autosave", String(values.companyName ?? "")));
    return validateSection(def, values, false);
  };

export type DocumentError = "url" | "size" | "type" | "invalid";

export const addDocument =
  (input: { kind: string; url?: string; file?: { name: string; size: number } | null }): AppThunk<ActionResult<DocumentError>> =>
  (dispatch, getState) => {
    const app = activeApp(getState());
    if (!app || app.status !== "DRAFT") return { ok: false, error: "invalid" };
    let doc: ApplicationDocument;
    const url = input.url?.trim();
    if (url) {
      if (!SECURE_URL_RE.test(url)) return { ok: false, error: "url" };
      doc = { id: createId(), kind: input.kind, url };
    } else if (input.file && input.file.size) {
      const ext = input.file.name.toLowerCase().split(".").pop() ?? "";
      if (input.file.size > UPLOAD_MAX_BYTES) return { ok: false, error: "size" };
      if (!UPLOAD_EXTENSIONS.includes(ext)) return { ok: false, error: "type" };
      doc = { id: createId(), kind: input.kind, name: input.file.name, size: input.file.size };
    } else return { ok: false, error: "invalid" };
    dispatch(documentAdded({ id: app.id, doc }));
    return { ok: true };
  };

export const removeDocument =
  (docId: string): AppThunk =>
  (dispatch, getState) => {
    const app = activeApp(getState());
    if (app && app.status === "DRAFT") dispatch(documentRemoved({ id: app.id, docId }));
  };

export const submitApplication =
  (appId: string): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState();
    const app = state.applications.find((a) => a.id === appId);
    const user = currentUser(state);
    if (!app || !user || !user.verified || validateApplication(app.responses).length || !canTransition(app.status, "SUBMITTED"))
      return false;
    const at = nowIso();
    const openCohort = state.program.cohorts.find((c) => c.status === "ADMISSIONS_OPEN");
    dispatch(applicationSubmitted({ id: app.id, cohortId: openCohort?.id ?? null, at }));
    dispatch(statusChanged({ id: app.id, to: "SUBMITTED", actor: user.id, at }));
    dispatch(audit("application.submitted", user.email));
    dispatch(
      notify(
        user.id,
        { en: "Application received", fr: "Candidature reçue" },
        {
          en: "Thank you for applying to Legacy Builders Accelerator. Our admissions team will review your application.",
          fr: "Merci d'avoir postulé à Legacy Builders Accelerator. Notre équipe d'admission va examiner votre candidature.",
        },
        "/apply/status",
      ),
    );
    return true;
  };

export const withdrawApplication =
  (appId: string): AppThunk =>
  (dispatch, getState) => {
    dispatch(statusChanged({ id: appId, to: "WITHDRAWN", actor: getState().users.current, at: nowIso() }));
    dispatch(audit("application.withdrawn", appId));
  };

export const answerClarification =
  (appId: string, clarId: string, response: string): AppThunk =>
  (dispatch) => {
    dispatch(clarificationAnswered({ id: appId, clarId, response: response.trim(), at: nowIso() }));
  };

/** Accept the offer: create the enrollment and grant the founder role. */
export const enroll = (): AppThunk<boolean> => (dispatch, getState) => {
  const state = getState();
  const user = currentUser(state);
  const app = latestApplication({ apps: state.applications }, state.users.current);
  if (!user || !app || app.status !== "ACCEPTED" || !app.cohortId) return false;
  const at = nowIso();
  const company = app.responses.company ?? {};
  dispatch(
    enrollmentCreated({
      userId: user.id,
      cohortId: app.cohortId,
      status: "ONBOARDING",
      steps: { agreement: { done: at }, conduct: { done: at } },
      venture: {
        name: String(company.companyName ?? "Venture"),
        industry: company.industry as string | undefined,
        stage: company.stage as string | undefined,
      },
      subs: {},
    }),
  );
  dispatch(
    statusChanged({ id: app.id, to: "ENROLLED", actor: user.id, note: "Program agreement and code of conduct accepted.", at }),
  );
  dispatch(roleGranted({ id: user.id, role: "founder" }));
  dispatch(audit("enrollment.created", user.email));
  dispatch(
    notify(
      user.id,
      { en: "Welcome to your cohort", fr: "Bienvenue dans votre cohorte" },
      {
        en: "Your enrollment is confirmed. Complete your onboarding checklist to activate your founder workspace.",
        fr: "Votre inscription est confirmée. Complétez votre liste d'intégration pour activer votre espace fondateur.",
      },
      "/dashboard",
    ),
  );
  return true;
};

/* ------------------------------------------------------------------ */
/* Admissions (staff)                                                  */
/* ------------------------------------------------------------------ */

const applyStatus =
  (appId: string, to: ApplicationStatus, note?: string): AppThunk =>
  (dispatch, getState) => {
    const app = getState().applications.find((a) => a.id === appId);
    if (!app) return;
    dispatch(statusChanged({ id: appId, to, actor: getState().users.current, note, at: nowIso() }));
    dispatch(audit(`application.status → ${to}`, companyOf(app)));
    if (to === "ACCEPTED")
      dispatch(
        notify(
          app.applicantId,
          { en: "You have been accepted to Legacy Builders Accelerator", fr: "Vous êtes admis(e) à Legacy Builders Accelerator" },
          {
            en: "Congratulations! Review the program agreement and confirm your place in the cohort.",
            fr: "Félicitations ! Lisez la convention de programme et confirmez votre place dans la cohorte.",
          },
          "/apply/status",
        ),
      );
    else
      dispatch(
        notify(
          app.applicantId,
          { en: `Application update: ${en.status[to]}`, fr: `Mise à jour de votre candidature : ${fr.status[to]}` },
          {
            en: `The status of your application is now "${en.status[to]}".`,
            fr: `Le statut de votre candidature est désormais « ${fr.status[to]} ».`,
          },
          "/apply/status",
        ),
      );
  };

export const transitionApplication =
  (appId: string, to: ApplicationStatus, note: string): AppThunk<ActionResult<"needs_reviews" | "forbidden">> =>
  (dispatch, getState) => {
    const state = getState();
    const app = state.applications.find((a) => a.id === appId);
    const perms = permissionsFor(currentUser(state)?.roles ?? []);
    if (!app) return { ok: false, error: "forbidden" };
    const result = checkTransition({
      from: app.status,
      to,
      completedReviews: app.reviews.filter((r) => r.submittedAt && !r.coi).length,
      minReviews: state.program.minReviews,
      canDecide: perms.has("admissions:decide"),
      canManage: perms.has("admissions:view_all"),
    });
    if (!result.ok) return { ok: false, error: result.reason === "needs_reviews" ? "needs_reviews" : "forbidden" };
    dispatch(applyStatus(appId, to, note.trim() || undefined));
    return { ok: true };
  };

export const assignReviewer =
  (appId: string, reviewerId: string): AppThunk =>
  (dispatch, getState) => {
    if (!reviewerId) return;
    dispatch(reviewerAssigned({ id: appId, reviewerId }));
    const reviewer = getState().users.list.find((u) => u.id === reviewerId);
    dispatch(audit("admissions.reviewer_assigned", reviewer ? `${reviewer.first} ${reviewer.last}` : reviewerId));
    dispatch(
      notify(
        reviewerId,
        { en: "New application assigned for review", fr: "Nouvelle candidature à évaluer" },
        { en: "An application has been assigned to you for review.", fr: "Une candidature vous a été affectée pour évaluation." },
        "/review",
      ),
    );
  };

export const submitAdmissionReview =
  (
    appId: string,
    input: { scores: Record<string, number>; recommendation: string; comments: string; conflict: boolean },
  ): AppThunk<ActionResult<"invalid">> =>
  (dispatch, getState) => {
    const state = getState();
    const app = state.applications.find((a) => a.id === appId);
    const reviewerId = state.users.current;
    if (!app || !reviewerId) return { ok: false, error: "invalid" };
    const scores = Object.fromEntries(admissionsRubric.map((c) => [c.key, Number(input.scores[c.key])]));
    const ws = input.conflict ? null : weightedScore(scores);
    if (!input.conflict && (ws === null || !input.recommendation)) return { ok: false, error: "invalid" };
    dispatch(
      reviewSubmitted({
        id: appId,
        review: {
          reviewerId,
          scores: input.conflict ? undefined : scores,
          ws,
          rec: input.conflict ? undefined : (input.recommendation as Recommendation),
          comments: input.comments.trim(),
          coi: input.conflict,
          submittedAt: nowIso(),
        },
      }),
    );
    dispatch(audit("admissions.review_submitted", String(app.responses.company?.companyName)));
    return { ok: true };
  };

export const requestClarification =
  (appId: string, message: string): AppThunk =>
  (dispatch, getState) => {
    const app = getState().applications.find((a) => a.id === appId);
    if (!app || !message.trim()) return;
    dispatch(clarificationRequested({ id: appId, clarification: { id: createId(), msg: message.trim(), at: nowIso() } }));
    dispatch(audit("admissions.clarification_requested", appId));
    dispatch(
      notify(
        app.applicantId,
        { en: "The admissions team has a question", fr: "L'équipe d'admission a une question" },
        {
          en: "Please respond to a clarification request about your application.",
          fr: "Veuillez répondre à une demande de précision concernant votre candidature.",
        },
        "/apply/status",
      ),
    );
  };

export const scheduleInterview =
  (appId: string, input: { when: Date; duration: number; url?: string }): AppThunk<boolean> =>
  (dispatch, getState) => {
    const state = getState();
    const app = state.applications.find((a) => a.id === appId);
    if (!app || Number.isNaN(+input.when)) return false;
    const me = currentUser(state);
    dispatch(
      interviewScheduled({
        id: appId,
        interview: {
          id: createId(),
          at: input.when.toISOString(),
          tz: me?.tz,
          dur: input.duration || 45,
          url: input.url?.trim() || undefined,
          status: "SCHEDULED",
          by: state.users.current,
        },
      }),
    );
    if (app.status === "UNDER_REVIEW" || app.status === "DECISION_PENDING") dispatch(applyStatus(appId, "INTERVIEW"));
    dispatch(
      notify(
        app.applicantId,
        { en: "Interview invitation", fr: "Invitation à un entretien" },
        {
          en: `You are invited to an admissions interview on ${input.when.toLocaleString("en-GB")}.`,
          fr: `Vous êtes invité(e) à un entretien d'admission le ${input.when.toLocaleString("fr-FR")}.`,
        },
        "/apply/status",
      ),
    );
    return true;
  };
