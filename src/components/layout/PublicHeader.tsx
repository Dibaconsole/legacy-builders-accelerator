"use client";

import { Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, Container } from "@/components/ui";
import { routes } from "@/config/routes";
import { mainNav, secondaryNav } from "@/data/navigation";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import { homePathFor } from "@/services/permission.service";
import { useAppSelector } from "@/store/hooks";
import { selectApplications } from "@/store/selectors";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { SignOutButton } from "./SignOutButton";

/** Sticky marketing header with main navigation, language switch and auth actions. */
export function PublicHeader() {
  const { t, href } = useI18n();
  const { user } = useSession();
  const apps = useAppSelector(selectApplications);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const nav = mainNav(t);
  const workspace = homePathFor(user, { apps });

  // Close the mobile menu after navigation (state adjustment during render).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  const isActive = (path: string) => pathname === href(path);

  return (
    <header className="sticky top-0 z-30 border-b border-sand-200 bg-white/95 backdrop-blur">
      <Container>
        <div className="flex items-center justify-between gap-4 py-3">
          <Logo href={href(routes.home)} />
          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={href(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-charcoal-700 transition-colors hover:bg-forest-50 hover:text-forest-800",
                  isActive(item.href) && "text-forest-800",
                )}
              >
                {item.label}
                {isActive(item.href) && (
                  <motion.span layoutId="public-nav-underline" className="absolute inset-x-2.5 -bottom-[13px] h-0.5 rounded-full bg-gold-500" />
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            {user ? (
              <>
                <ButtonLink href={href(workspace)} variant="secondary" className="hidden sm:inline-flex">
                  {workspace === routes.admin ? t.nav.admin : t.nav.dashboard}
                </ButtonLink>
                <SignOutButton variant="danger" size="sm" compactOnMobile className="px-3 py-2" />
              </>
            ) : (
              <>
                <Link href={href(routes.signIn)} className="hidden whitespace-nowrap px-2 text-sm font-medium text-charcoal-700 hover:text-forest-800 sm:block">
                  {t.nav.signIn}
                </Link>
                <ButtonLink href={href(routes.apply)}>{t.nav.apply}</ButtonLink>
              </>
            )}
          </div>
        </div>
      </Container>
      <div className="border-t border-sand-200 xl:hidden">
        <Button
          variant="ghost"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((o) => !o)}
          className="w-full justify-start rounded-none px-5 py-2"
          leftIcon={<Menu className="h-4 w-4" />}
        >
          {t.nav.menu}
        </Button>
        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.nav
              id="mobile-nav"
              aria-label={t.nav.menu}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="grid gap-1 px-5 pb-3 sm:grid-cols-2">
                {[...nav, ...secondaryNav(t)].map((item) => (
                  <Link
                    key={item.href}
                    href={href(item.href)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="rounded px-2 py-2 text-sm text-charcoal-700 hover:bg-forest-50 aria-[current=page]:font-semibold aria-[current=page]:text-forest-800"
                  >
                    {item.label}
                  </Link>
                ))}
                {user ? (
                  <Link href={href(workspace)} className="rounded px-2 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50 sm:hidden">
                    {workspace === routes.admin ? t.nav.admin : t.nav.dashboard}
                  </Link>
                ) : (
                  <Link href={href(routes.signIn)} className="rounded px-2 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50 sm:hidden">
                    {t.nav.signIn}
                  </Link>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
