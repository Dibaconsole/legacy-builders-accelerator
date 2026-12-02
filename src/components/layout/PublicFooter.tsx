import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Typography";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { footerColumns } from "@/data/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/** Dark forest footer (Server Component). */
export function PublicFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const href = (path: string) => `/${locale}${path}`;
  return (
    <footer className="mt-24 bg-forest-950 text-white/80">
      <Container>
        <div className="grid gap-10 py-14 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="inline-block rounded-lg bg-white px-4 py-3">
              <Image src={siteConfig.logo} alt="Legacy Builders" width={170} height={47} />
            </div>
            <p className="mt-4 font-display text-xl text-gold-200">{t.meta.tagline}</p>
            <p className="mt-2 max-w-sm text-sm text-white/60">{t.footer.ecosystem}</p>
          </div>
          {footerColumns(t).map((column, i) => (
            <ul key={i} className="space-y-2 text-sm">
              {column.map((item) => (
                <li key={item.href}>
                  <Link className="transition-colors hover:text-gold-200" href={href(item.href)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container>
          <div className="flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
            <span>
              © {new Date().getFullYear()} {t.footer.rights}
            </span>
            <span className="flex gap-4">
              <Link href={href(routes.privacy)} className="hover:text-white">
                {t.footer.privacy}
              </Link>
              <Link href={href(routes.terms)} className="hover:text-white">
                {t.footer.terms}
              </Link>
            </span>
          </div>
        </Container>
      </div>
    </footer>
  );
}
