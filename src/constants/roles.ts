// Generated from the standalone reference (legacy-builders-accelerator.html). Edit with care.
export const roles = [
  "applicant",
  "founder",
  "cofounder",
  "mentor",
  "speaker",
  "admissions_reviewer",
  "program_manager",
  "content_manager",
  "alumni",
  "capital_reviewer",
  "super_admin"
] as const;

export type Role = (typeof roles)[number];

export const permissions = [
  "application:own",
  "founder:workspace",
  "admissions:view_all",
  "admissions:review_assigned",
  "admissions:assign",
  "admissions:interview",
  "admissions:clarify",
  "admissions:decide",
  "cohort:manage",
  "curriculum:manage",
  "content:manage",
  "inquiries:view",
  "users:manage",
  "audit:view",
  "submissions:review"
] as const;

export type Permission = (typeof permissions)[number];

export const rolePermissions: Record<Role, readonly Permission[]> = {
  "applicant": [
    "application:own"
  ],
  "founder": [
    "application:own",
    "founder:workspace"
  ],
  "cofounder": [
    "founder:workspace"
  ],
  "mentor": [
    "submissions:review"
  ],
  "speaker": [],
  "admissions_reviewer": [
    "admissions:review_assigned"
  ],
  "program_manager": [
    "admissions:view_all",
    "admissions:review_assigned",
    "admissions:assign",
    "admissions:interview",
    "admissions:clarify",
    "admissions:decide",
    "cohort:manage",
    "inquiries:view",
    "submissions:review"
  ],
  "content_manager": [
    "curriculum:manage",
    "content:manage",
    "inquiries:view"
  ],
  "alumni": [
    "founder:workspace"
  ],
  "capital_reviewer": [],
  "super_admin": [
    "application:own",
    "founder:workspace",
    "admissions:view_all",
    "admissions:review_assigned",
    "admissions:assign",
    "admissions:interview",
    "admissions:clarify",
    "admissions:decide",
    "cohort:manage",
    "curriculum:manage",
    "content:manage",
    "inquiries:view",
    "users:manage",
    "audit:view",
    "submissions:review"
  ]
};
