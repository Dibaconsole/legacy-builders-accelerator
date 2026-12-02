import type { Localized } from "./common";

export type TranslationStatus = "SOURCE" | "DRAFT" | "NEEDS_REVIEW" | "APPROVED";

export interface Milestone {
  afterWeek: number;
  en: string;
  fr: string;
}

/** Static baseline (V9 prototype) used to seed the editable curriculum. */
export interface CurriculumWeek {
  week: number;
  title: Localized;
  outcome: Localized;
  guest: Localized;
  deliverables: { code: string; title: Localized; instruction: Localized }[];
}

export interface Deliverable {
  code: string;
  title: Localized;
  instruction: Localized;
  trStatus: TranslationStatus;
}

/** Editable sprint as stored in the platform state. */
export interface Sprint {
  week: number;
  phase: number;
  title: Localized;
  outcome: Localized;
  trStatus: TranslationStatus;
  dels: Deliverable[];
}

export interface DeliverableGuidance {
  objective: string;
  whyItMatters: string;
  learningOutcome: string;
  steps: { before: string[]; during: string[]; after: string[] };
  configurableMinimum: { interviews: number; note: string };
  requiredSubmission: string[];
  africanMarketConsiderations: string;
  rubric: { criterion: string; weight: number }[];
  acceptanceCriteria: string;
  commonMistakes: string[];
  estimatedHours: number;
}
