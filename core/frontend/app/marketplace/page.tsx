"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

function MarketplaceContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!user) return null;

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    await logout();
    router.replace("/login");
  }

  const joinedDate = new Date(user.createdAt);
  const formattedJoined = Number.isNaN(joinedDate.getTime())
    ? "Recently"
    : joinedDate.toLocaleDateString();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-neutral-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-[#006233] bg-[#c1272d] text-sm font-extrabold text-white">
              J
            </span>
            <span>Jotia</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-neutral-600 sm:inline">
              Signed in as{" "}
              <strong className="font-semibold text-neutral-900">
                {user.username}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 transition-colors hover:border-[#c1272d] hover:text-[#c1272d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-block rounded-full border border-[#006233]/30 bg-[#006233]/10 px-3 py-1 text-xs font-semibold text-[#006233]">
            Marketplace Dashboard
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user.username}
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Your session is active. Listings, chat, and marketplace tools will
            plug in here.
          </p>
        </section>

        <section className="mt-6 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-[#006233]">Account</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-neutral-500">Username</dt>
                <dd className="font-medium text-neutral-900">
                  {user.username}
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500">Email</dt>
                <dd className="font-medium text-neutral-900">{user.email}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Member since</dt>
                <dd className="font-medium text-neutral-900">
                  {formattedJoined}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-[#006233]">Listings</h2>
            <p className="mt-2 text-sm text-neutral-600">
              No items posted yet. Your active marketplace listings will appear
              here.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-[#006233]">Messages</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Your buyer and seller conversations will show up here.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <ProtectedRoute>
      <MarketplaceContent />
    </ProtectedRoute>
  );
}
