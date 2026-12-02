import Link from "next/link";

/** 404 inside a locale (bilingual since params are not available here). */
export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[70vh] items-center justify-center bg-sand-50 px-5">
      <div className="max-w-md text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-forest-900">Page not found · Page introuvable</h1>
        <p className="mt-3 text-charcoal-700">
          The page you are looking for does not exist. · La page demandée n&apos;existe pas.
        </p>
        <div className="mt-6 flex justify-center gap-3 text-sm font-semibold">
          <Link href="/en" className="rounded-md bg-forest-800 px-4 py-2.5 text-white hover:bg-forest-700">
            Home
          </Link>
          <Link href="/fr" className="rounded-md border border-sand-200 bg-white px-4 py-2.5 text-forest-800 hover:bg-forest-50">
            Accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
