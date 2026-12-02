import type { Role } from "@/constants/roles";
import type { Locale } from "@/i18n/config";
import { daysAgo } from "@/lib/utils";
import type { Application, ApplicationResponses, ApplicationStatus } from "@/model/application";
import type { Sprint } from "@/model/curriculum";
import type { Enrollment, PlatformSnapshot, SubmissionStatus, User } from "@/model/platform";
import { curriculumBaseline } from "./curriculum";

/** Build the editable curriculum from the static baseline. */
export const buildSprints = (): Sprint[] =>
  curriculumBaseline.map((week) => ({
    week: week.week,
    phase: Math.floor((week.week - 1) / 4),
    title: { ...week.title },
    outcome: { ...week.outcome },
    trStatus: "NEEDS_REVIEW",
    dels: week.deliverables.map((d) => ({
      code: d.code,
      title: { ...d.title },
      instruction: { ...d.instruction },
      trStatus: "NEEDS_REVIEW",
    })),
  }));

const demoUser = (id: string, first: string, last: string, roles: Role[], locale: Locale = "en"): User => ({
  id,
  first,
  last,
  email: `${id}@demo.lba.test`,
  roles,
  locale,
  tz: "Africa/Douala",
  verified: true,
  demo: true,
});

const fullResponses = (
  firstName: string,
  lastName: string,
  companyName: string,
  industry: string,
  stage: string,
): ApplicationResponses => ({
  contact: {
    firstName,
    lastName,
    phone: "+237 600 000 000",
    country: "CM",
    city: "Douala",
    language: "en",
    background: "Fictional demo founder with ten years in operations.",
    discovery: "event",
  },
  team: { hasCofounders: "no", yourRole: "CEO", yourCommitment: "full_time", capabilities: "Fictional team capabilities." },
  company: { companyName, industry, countryOfOperation: "CM", legalStatus: "sarl", stage },
  problem: {
    pitch: `${companyName} is a fictional company used to demonstrate the platform.`,
    problem: "Fictional problem statement.",
    whoHasIt: "Fictional customer segment.",
    currentSolutions: "Fictional alternatives.",
    solution: "Fictional solution.",
    differentiation: "Fictional differentiation.",
  },
  market: { segments: "Fictional segments", geographies: "Cameroon, Gabon", advantages: "Fictional advantage" },
  traction: {
    revenueModel: "services",
    productStage: "pilot",
    customers__na: true,
    payingCustomers__na: true,
    monthlyRevenue__na: true,
    validation: "Fictional pilot letters",
    challenges: "Fictional challenges",
  },
  financials: { currency: "XAF", capitalRaised: "0", monthlyExpenses: "1500000" },
  africa: { markets: "CEMAC", localNeeds: "Fictional local needs", contribution: "Fictional jobs and inclusion" },
  commitment: {
    weeklyHours: "10_20",
    motivation: "Fictional motivation",
    outcomes: "Fictional outcomes",
    agreeDeliverables: true,
    agreeFeedback: true,
    agreeParticipation: true,
  },
});

const application = (
  id: string,
  applicantId: string,
  status: ApplicationStatus,
  responses: ApplicationResponses,
): Application => ({
  id,
  applicantId,
  status,
  cohortId: "c1",
  responses,
  docs: [],
  events: [],
  reviews: [],
  clar: [],
  interviews: [],
  createdAt: daysAgo(12),
  demo: true,
});

/** Fictional demonstration dataset (identical to the standalone prototype). */
export function createSeed(): PlatformSnapshot {
  const users = [
    demoUser("admin", "Amara", "Demo-Admin", ["super_admin"]),
    demoUser("programs", "Kofi", "Demo-Programs", ["program_manager"]),
    demoUser("reviewer", "Nadia", "Demo-Reviewer", ["admissions_reviewer"], "fr"),
    demoUser("content", "Tendai", "Demo-Content", ["content_manager"]),
    demoUser("founder.draft", "Esther", "Demo-Mbah", ["applicant"]),
    demoUser("founder.submitted", "Paul", "Demo-Nkeng", ["applicant"], "fr"),
    demoUser("founder.review", "Grace", "Demo-Achieng", ["applicant"]),
    demoUser("founder.accepted", "Samuel", "Demo-Tabi", ["applicant"]),
    demoUser("founder.enrolled", "Fatou", "Demo-Diallo", ["applicant", "founder"]),
    demoUser("mentor", "Ibrahim", "Demo-Mentor", ["mentor"]),
  ];

  const draft = application("a1", "founder.draft", "DRAFT", {
    contact: fullResponses("Esther", "Demo-Mbah", "", "", "").contact,
    company: {
      companyName: "Fictional AgroLink",
      industry: "agriculture",
      countryOfOperation: "CM",
      legalStatus: "not_incorporated",
      stage: "validation",
    },
  });

  const submitted = application(
    "a2",
    "founder.submitted",
    "SUBMITTED",
    fullResponses("Paul", "Demo-Nkeng", "Fictional MediRoute", "healthcare", "mvp"),
  );
  submitted.submittedAt = daysAgo(6);
  submitted.events.push({ from: "DRAFT", to: "SUBMITTED", actor: "founder.submitted", at: daysAgo(6) });

  const underReview = application(
    "a3",
    "founder.review",
    "UNDER_REVIEW",
    fullResponses("Grace", "Demo-Achieng", "Fictional SolarKiosk", "energy", "early_revenue"),
  );
  underReview.submittedAt = daysAgo(9);
  underReview.events.push(
    { from: "DRAFT", to: "SUBMITTED", actor: "founder.review", at: daysAgo(9) },
    { from: "SUBMITTED", to: "UNDER_REVIEW", actor: "programs", at: daysAgo(7) },
  );
  underReview.reviews.push({ reviewerId: "reviewer" });

  const accepted = application(
    "a4",
    "founder.accepted",
    "ACCEPTED",
    fullResponses("Samuel", "Demo-Tabi", "Fictional CargoBridge", "logistics", "growth"),
  );
  accepted.submittedAt = daysAgo(11);
  accepted.events.push(
    { from: "DRAFT", to: "SUBMITTED", actor: "founder.accepted", at: daysAgo(11) },
    { from: "SUBMITTED", to: "UNDER_REVIEW", actor: "programs", at: daysAgo(10) },
    { from: "UNDER_REVIEW", to: "DECISION_PENDING", actor: "programs", at: daysAgo(4) },
    { from: "DECISION_PENDING", to: "ACCEPTED", actor: "admin", note: "Fictional decision for demonstration.", at: daysAgo(2) },
  );
  accepted.reviews.push({
    reviewerId: "reviewer",
    scores: { founder: 4, problem: 4, market: 3, model: 4, africa: 5, commitment: 4 },
    ws: 76.3,
    rec: "YES",
    comments: "Fictional review: strong operator, clear evidence.",
    submittedAt: daysAgo(5),
  });

  const enrolled = application(
    "a5",
    "founder.enrolled",
    "ENROLLED",
    fullResponses("Fatou", "Demo-Diallo", "Fictional AquaFarm", "agriculture", "early_revenue"),
  );
  enrolled.submittedAt = daysAgo(30);
  enrolled.events.push(
    { from: "DRAFT", to: "SUBMITTED", actor: "founder.enrolled", at: daysAgo(30) },
    { from: "SUBMITTED", to: "UNDER_REVIEW", actor: "programs", at: daysAgo(28) },
    { from: "UNDER_REVIEW", to: "DECISION_PENDING", actor: "programs", at: daysAgo(20) },
    { from: "DECISION_PENDING", to: "ACCEPTED", actor: "admin", at: daysAgo(15) },
    {
      from: "ACCEPTED",
      to: "ENROLLED",
      actor: "founder.enrolled",
      note: "Program agreement and code of conduct accepted.",
      at: daysAgo(14),
    },
  );
  enrolled.reviews.push({
    reviewerId: "reviewer",
    scores: { founder: 5, problem: 4, market: 4, model: 4, africa: 5, commitment: 5 },
    ws: 86.3,
    rec: "STRONG_YES",
    comments: "Fictional review: excellent customer evidence.",
    submittedAt: daysAgo(18),
  });

  const enrollment: Enrollment = {
    userId: "founder.enrolled",
    cohortId: "c1",
    status: "ACTIVE",
    venture: { name: "Fictional AquaFarm", industry: "agriculture", stage: "early_revenue" },
    steps: Object.fromEntries(
      ["agreement", "conduct", "profile", "company", "preferences", "goals", "baseline", "orientation"].map((s) => [
        s,
        { done: daysAgo(12) },
      ]),
    ),
    subs: {},
  };

  const work: [string, SubmissionStatus, string, string?][] = [
    ["D01", "APPROVED", "Fictional founder thesis: 8 years in fish farming; goal to supply 40 Yaoundé restaurants within 12 months.", "Clear and measurable. Approved."],
    ["D02", "APPROVED", "Fictional commitment plan: 25 h/week; co-founder covers operations on Tuesdays and Thursdays.", "Realistic schedule. Approved."],
    ["D03", "APPROVED", "Fictional baseline goals: 1) 15 paying restaurants, 2) 30% gross margin, 3) cold-chain partner signed.", "Good baseline. Approved."],
    ["D04", "APPROVED", "Fictional economic context: XAF inflation, protein prices, CEMAC import dependence for tilapia.", "Well sourced. Approved."],
    [
      "D05",
      "REVISION_REQUIRED",
      "Fictional sector map: demand from restaurants and hotels; regulation not yet covered.",
      "Please add the regulatory requirements for selling fresh fish (licensing, sanitary inspection) and cite your sources.",
    ],
    ["D06", "SUBMITTED", "Fictional opportunity thesis with three cited sources and commercial implications."],
    ["D07", "IN_PROGRESS", "Fictional draft: 6 of 20 restaurant interviews completed so far."],
  ];
  for (const [code, status, content, feedback] of work) {
    const sent = status !== "IN_PROGRESS";
    enrollment.subs[code] = {
      status,
      content,
      links: [],
      submittedAt: sent ? daysAgo(8) : undefined,
      versions: sent ? [{ v: 1, content, links: [], at: daysAgo(8) }] : [],
      reviews: feedback
        ? [
            {
              v: 1,
              by: "mentor",
              decision: status === "APPROVED" ? "APPROVED" : "REVISION_REQUIRED",
              feedback,
              at: daysAgo(6),
            },
          ]
        : [],
    };
  }

  return {
    users,
    apps: [draft, submitted, underReview, accepted, enrolled],
    cohorts: [
      {
        id: "c1",
        name: "Demo Cohort (fictional)",
        country: "CM",
        language: "en",
        format: "virtual",
        capacity: 30,
        status: "ADMISSIONS_OPEN",
        deadline: "2027-01-31",
        start: "2027-03-01",
        end: "2027-06-18",
        demo: true,
      },
    ],
    enrollments: [enrollment],
    sprints: buildSprints(),
    notes: [],
    mails: [],
    inquiries: [],
    audit: [],
    current: null,
    minReviews: 1,
  };
}
