import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

/** Pick the visitor's language from Accept-Language (fr or en). */
function detectLocale(request: NextRequest): Locale {
  const header = request.headers.get("accept-language") ?? "";
  const preferred = header.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  if (isLocale(preferred)) return preferred;
  const envDefault = process.env.NEXT_PUBLIC_DEFAULT_LOCALE;
  return isLocale(envDefault) ? envDefault : defaultLocale;
}

/** Every page lives under /en or /fr: redirect locale-less URLs. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (isLocale(first)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|sanctum|images|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
