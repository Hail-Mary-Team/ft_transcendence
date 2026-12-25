"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-neutral-50 px-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-6 py-4 text-sm font-medium text-neutral-700 shadow-sm">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-[#c1272d]"
            aria-hidden="true"
          />
          <span>Checking your session...</span>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
