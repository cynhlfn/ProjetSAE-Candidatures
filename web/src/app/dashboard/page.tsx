"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { clearAuthToken, getAuthToken } from "@/lib/auth";

type CurrentUser = {
  id: number;
  nom: string;
  email: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.replace("/login?reason=auth_required");
      return;
    }

    let cancelled = false;

    apiRequest<{ user: CurrentUser }>("/api/auth/me")
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
          setError(null);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthToken();
          router.replace("/login?reason=expired");
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de charger votre profil.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (isLoading) {
    return (
      <section className="space-y-6">
        <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-[#2D2746] dark:bg-[#181528]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-[#2D2746] dark:bg-[#181528]" />
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-[#2D2746] dark:bg-[#181528]" />
          <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-[#2D2746] dark:bg-[#181528]" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-xl rounded-xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-800/60 dark:bg-[#181528]">
        <h1 className="text-lg font-semibold text-[#1E1B4B] dark:text-slate-100">
          Erreur de chargement
        </h1>
        <p className="mt-2 text-sm text-red-700 dark:text-red-200">{error}</p>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5B21B6] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED]"
          >
            Réessayer
          </button>
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#2D2746] dark:text-slate-200 dark:hover:bg-[#0F0D1A]"
          >
            Connexion
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-[#2D2746] dark:bg-[#181528]">
        <div>
          <span className="inline-flex items-center rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-[#6D28D9] dark:bg-violet-950/70 dark:text-violet-300">
            Session active
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#1E1B4B] dark:text-slate-100">
            Bonjour, {user?.nom}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {user?.email} — socle d&apos;authentification prêt pour le suivi des
            candidatures.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Disponible à la tâche 10"
          className="inline-flex cursor-not-allowed items-center justify-center rounded-lg bg-[#6D28D9]/50 px-4 py-2.5 text-sm font-medium text-white dark:bg-[#8B5CF6]/50"
        >
          Ajouter une candidature
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2D2746] dark:bg-[#181528]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Candidatures
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#1E1B4B] dark:text-slate-100">
            —
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Connecté à GET /api/candidatures (tâche 10)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2D2746] dark:bg-[#181528]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Lettres (1-1)
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#1E1B4B] dark:text-slate-100">
            —
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Édition dédiée (tâche 11)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2D2746] dark:bg-[#181528]">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tags (N-N)
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#1E1B4B] dark:text-slate-100">
            —
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Filtrage &amp; association (tâches 10–11)
          </p>
        </div>
      </div>
    </section>
  );
}
