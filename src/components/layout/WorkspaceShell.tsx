"use client";

import { Bell, Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, PageSkeleton } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { selectUnreadCount } from "@/store/selectors";
import { DemoToolbar } from "./DemoToolbar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { SignOutButton } from "./SignOutButton";
import { useWorkspaceNav, type NavGroup } from "./useWorkspaceNav";

function NavLinks({ groups, isActive, onNavigate }: { groups: NavGroup[]; isActive: (href: string) => boolean; onNavigate?: () => void }) {
  const { href } = useI18n();
  return (
    <>
      {groups.map((group) => (
        <nav key={group.title} aria-label={group.title} className="mb-6">
          <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-forest-800">{group.title}</p>
          {group.items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href + group.title}
                href={href(item.href)}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative block rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "font-semibold text-forest-800" : "text-charcoal-700 hover:bg-white/70",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={onNavigate ? "ws-nav-mobile" : "ws-nav-active"}
                    className="absolute inset-0 rounded-lg bg-white shadow-card ring-1 ring-forest-100"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      ))}
    </>
  );
}

/**
 * Authenticated shell: header (language, notifications, user), role-based sidebar,
 * mobile menu, and the sign-in guard (waits for the persisted state to be restored).
 */
export function WorkspaceShell({ children }: Readonly<{ children: ReactNode }>) {
  const { t, href, locale } = useI18n();
  const { user, hydrated } = useSession();
  const unread = useAppSelector(selectUnreadCount);
  const navigate = useNavigate();
  const pathname = usePathname();
  const groups = useWorkspaceNav();
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const route = pathname.replace(`/${locale}`, "") || "/";

  // The content area is its own scroll container: go back to the top on navigation.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    if (hydrated && !user) navigate(`${routes.signIn}?next=${encodeURIComponent(route)}`, { replace: true });
  }, [hydrated, user, route, navigate]);

  const isActive = (path: string) => route === path || (path.split("/").length > 2 && route.startsWith(`${path}/`));

  if (!hydrated || !user)
    return (
      <div className="min-h-screen bg-sand-50 px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <PageSkeleton />
        </div>
      </div>
    );

  return (
    // Full-viewport frame: the sidebar and the content scroll independently.
    <div className="flex h-dvh flex-col overflow-hidden bg-sand-50">
      <div className="flex-none">
        <DemoToolbar />
      </div>
      <header className="z-30 flex flex-none items-center justify-between gap-3 bg-forest-800 px-3 py-2 text-white shadow-card sm:px-5">
        <Logo href={href(routes.home)} compact />
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <Link
            href={href(routes.notifications)}
            className="relative rounded-full p-2 text-white hover:bg-white/15"
            aria-label={`${t.founder.notificationsTitle} (${unread})`}
          >
            <Bell className="h-5 w-5" strokeWidth={1.8} aria-hidden />
            <AnimatePresence>
              {unread > 0 && (
                <motion.span
                  key={unread}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="absolute -right-0.5 -top-0.5 rounded-full bg-white px-1.5 text-[10px] font-bold text-forest-800"
                >
                  {unread}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <span className="hidden text-sm text-white/90 lg:inline">
            {user.first} {user.last}
          </span>
          <SignOutButton variant="danger" size="sm" compactOnMobile className="px-3 py-2" />
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 flex-none flex-col border-r border-sand-200 bg-sand-100 md:flex">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-6">
            <NavLinks groups={groups} isActive={isActive} />
          </div>
          <div className="flex-none border-t border-sand-200 px-4 py-3">
            <p className="truncate text-sm font-semibold text-forest-900">
              {user.first} {user.last}
            </p>
            <p className="truncate text-xs text-charcoal-500">{user.roles.map((r) => t.roles[r] ?? r).join(", ")}</p>
          </div>
        </aside>
        <main id="main" ref={mainRef} className="min-w-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mb-6 rounded-xl border border-sand-200 bg-white md:hidden">
            <Button
              variant="ghost"
              aria-expanded={menuOpen}
              aria-controls="workspace-mobile-nav"
              onClick={() => setMenuOpen((o) => !o)}
              className="w-full justify-start px-4 py-2"
              leftIcon={<Menu className="h-4 w-4" />}
            >
              {t.nav.menu}
            </Button>
            <AnimatePresence initial={false}>
              {menuOpen && (
                <motion.div
                  id="workspace-mobile-nav"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-2 pb-2">
                    <NavLinks groups={groups} isActive={isActive} onNavigate={() => setMenuOpen(false)} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
