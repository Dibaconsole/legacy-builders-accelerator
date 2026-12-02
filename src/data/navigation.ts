import type { Dictionary } from "@/i18n/dictionaries";
import { routes } from "@/config/routes";

export interface NavLink {
  href: string;
  label: string;
}

/** Main navigation shown in the public header. */
export const mainNav = (t: Dictionary): NavLink[] => [
  { href: routes.about, label: t.nav.about },
  { href: routes.program, label: t.nav.program },
  { href: routes.curriculum, label: t.nav.curriculum },
  { href: routes.mentors, label: t.nav.mentors },
  { href: routes.funding, label: t.nav.funding },
  { href: routes.faq, label: t.nav.faq },
  { href: routes.contact, label: t.nav.contact },
];

/** Secondary pages (mobile menu and footer). */
export const secondaryNav = (t: Dictionary): NavLink[] => [
  { href: routes.events, label: t.nav.events },
  { href: routes.stories, label: t.nav.stories },
  { href: routes.partners, label: t.nav.partners },
];

/** Two footer columns, same grouping as the standalone. */
export const footerColumns = (t: Dictionary): NavLink[][] => {
  const main = mainNav(t);
  const secondary = secondaryNav(t);
  return [
    [...main.slice(0, 4), secondary[0]],
    [secondary[1], secondary[2], main[4], main[5], main[6]],
  ];
};
