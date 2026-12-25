import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 text-neutral-900">
      <section className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <span className="inline-block rounded-full border border-[#c1272d]/30 bg-[#c1272d]/10 px-3 py-1 text-xs font-semibold text-[#c1272d]">
          Error 404
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Even Jotia doesn&apos;t have this page.
        </h1>

        <p className="mt-2 text-sm text-neutral-600 sm:text-base">
          Whatever you were looking for either got sold, moved, or never existed
          in the first place.
        </p>

        <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
          {/* Standard img avoids Next.js static-export image optimization issues on animated GIFs */}
          <img
            src="/404.gif"
            alt="Animated cartoon character looking lost on a 404 page"
            className="mx-auto max-h-64 w-full object-cover"
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-[#c1272d] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9e1f25]"
          >
            Back to Home
          </Link>
          <Link
            href="/marketplace"
            className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:border-[#006233] hover:text-[#006233]"
          >
            Go to Marketplace
          </Link>
        </div>
      </section>
    </main>
  );
}
