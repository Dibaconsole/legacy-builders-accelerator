export const siteConfig = {
  name: "Legacy Builders Accelerator",
  logo: "/images/logo.webp",
  /** localStorage key used to persist the demo platform between visits. */
  storageKey: "lba-demo-state-v1",
  /** Password shared by every seeded demo account. */
  demoPassword: "DemoFounder2026",
  timezones: [
    "Africa/Douala",
    "Africa/Lagos",
    "Africa/Abidjan",
    "Africa/Dakar",
    "Africa/Nairobi",
    "Africa/Johannesburg",
    "Europe/Paris",
    "Europe/London",
    "America/New_York",
  ],
} as const;
