/** Ordered onboarding checklist. */
export const onboardingSteps = [
  "verify_email",
  "profile",
  "company",
  "agreement",
  "conduct",
  "preferences",
  "goals",
  "baseline",
  "cofounders",
  "orientation",
] as const;

export type OnboardingStep = (typeof onboardingSteps)[number];

/** Steps the founder completes through a dedicated form. */
export const selfServiceSteps = ["profile", "company", "preferences", "goals", "baseline", "cofounders", "orientation"] as const;

export type SelfServiceStep = (typeof selfServiceSteps)[number];

/** Steps required to activate the workspace (co-founders are optional). */
export const requiredSteps = onboardingSteps.filter((s) => s !== "cofounders");

/** Steps arranged by the program team (display only). */
export const teamSteps = ["cohort_assignment", "calendar", "working_group", "mentor_intro"] as const;

export const isSelfServiceStep = (step: string): step is SelfServiceStep =>
  (selfServiceSteps as readonly string[]).includes(step);
