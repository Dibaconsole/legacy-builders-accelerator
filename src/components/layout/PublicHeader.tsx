"use client";

import { Menu } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DropdownMenu, RollLink, type MenuItem } from "@/components/ui";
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

/**
 * Floating dark navigation pill. Over the home hero it stays translucent until the page
 * scrolls; on every other page it is shown in its solid ("scrolled") state.
 */
export function PublicHeader() {
  const { t, href } = useI18n();
  const { user } = useSession();
  const apps = useAppSelector(selectApplications);
  const pathname = usePathname();
  const nav = mainNav(t);
  const workspace = homePathFor(user, { apps });
  const workspaceLabel = workspace === routes.admin ? t.nav.admin : t.nav.dashboard;
  const overHero = pathname === href(routes.home);
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolledPast(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (path: string) => pathname === href(path);

  const mobileItems: MenuItem[] = [
    ...[...nav, ...secondaryNav(t)].map((item) => ({ label: item.label, href: href(item.href), active: isActive(item.href) })),
    { type: "separator" as const },
    ...(user
      ? [{ label: workspaceLabel, href: href(workspace) }]
      : [
          { label: t.nav.signIn, href: href(routes.signIn) },
          { label: t.nav.apply, href: href(routes.apply) },
        ]),
  ];

  return (
    <header className="sticky top-3 z-40 px-3">
      <div
        data-scrolled={!overHero || scrolledPast}
        className="nav-pill mx-auto flex max-w-[1120px] items-center justify-between gap-3 rounded-full py-2 pl-2 pr-2.5"
      >
        <Logo href={href(routes.home)} compact />
        <nav aria-label="Main" className="hidden items-center xl:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={href(item.href)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="relative whitespace-nowrap rounded-full px-3 py-1.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10"
            >
              {isActive(item.href) && (
                <motion.span layoutId="public-nav-active" className="absolute inset-0 rounded-full bg-white/15" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="relative">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {user ? (
            <>
              <Link
                href={href(workspace)}
                className="hidden rounded-full px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/10 sm:block"
              >
                {workspaceLabel}
              </Link>
              <SignOutButton variant="inverse" size="sm" compactOnMobile className="px-3 py-1.5 text-sm text-white/85 hover:bg-white/15" />
            </>
          ) : (
            <>
              <Link
                href={href(routes.signIn)}
                className="hidden whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white sm:block"
              >
                {t.nav.signIn}
              </Link>
              <RollLink href={href(routes.apply)} label={t.nav.apply} size="sm" className="hidden sm:inline-flex" />
            </>
          )}
          <DropdownMenu
            label={t.nav.menu}
            items={mobileItems}
            className="w-60"
            trigger={(props) => (
              <button
                {...props}
                type="button"
                aria-label={t.nav.menu}
                className={cn("grid h-9 w-9 place-items-center rounded-full text-white hover:bg-white/10 xl:hidden")}
              >
                <Menu className="h-[18px] w-[18px]" aria-hidden />
              </button>
            )}
          />
        </div>
      </div>
    </header>
  );
}
