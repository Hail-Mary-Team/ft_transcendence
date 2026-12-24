import Link from "next/link";
import Navbar from "./components/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <span className="inline-block rounded-full border border-[#006233]/30 bg-[#006233]/10 px-3 py-1 text-xs font-semibold text-[#006233]">
            Welcome to Jotia
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Your marketplace, simple and fast.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-neutral-600 sm:text-lg">
            Discover local deals, connect with sellers, and manage your activity
            from one place.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-lg bg-[#c1272d] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9e1f25]"
            >
              Create an account
            </Link>
            <Link
              href="/#services"
              className="rounded-lg border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-neutral-800 transition-colors hover:border-[#006233] hover:text-[#006233]"
            >
              Explore services
            </Link>
          </div>
        </section>

        {/* Services */}
        <section
          id="services"
          className="border-t border-neutral-200 bg-white py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold">Services</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="rounded-xl border border-neutral-200 p-6">
                <h3 className="font-semibold text-[#006233]">Buy & Sell</h3>
                <p className="mt-2 text-sm text-neutral-600">
                  List items quickly and browse verified offers around you.
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 p-6">
                <h3 className="font-semibold text-[#006233]">Direct Chat</h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Message other users directly to negotiate and coordinate.
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 p-6">
                <h3 className="font-semibold text-[#006233]">User Space</h3>
                <p className="mt-2 text-sm text-neutral-600">
                  Keep track of your profile, activity, and saved items securely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* About Us */}
        <section id="about" className="border-t border-neutral-200 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold">About Us</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600">
              Jotia is built as part of the 42 ft_transcendence project to make
              peer-to-peer exchanges straightforward, responsive, and secure.
            </p>
          </div>
        </section>

        {/* Contact Us */}
        <section
          id="contact"
          className="border-t border-neutral-200 bg-white py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold">Contact Us</h2>
            <p className="mt-3 text-sm text-neutral-600">
              Have a question or need help with your account? Reach out to the
              Jotia team via your User Space.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
