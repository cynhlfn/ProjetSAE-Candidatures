"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { clearAuthToken, getAuthToken } from "@/lib/auth";
import { ThemeToggle } from "./ThemeToggle";

type CurrentUser = {
  id: number;
  nom: string;
  email: string;
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    setHasToken(Boolean(token));

    if (!token) {
      setUser(null);
      return;
    }

    let cancelled = false;
    apiRequest<{ user: CurrentUser }>("/api/auth/me", {
      skipRedirectOn401: pathname === "/login" || pathname === "/register",
    })
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  function handleLogout() {
    clearAuthToken();
    setUser(null);
    setHasToken(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-[#2D2746] dark:bg-[#0F0D1A]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={hasToken ? "/dashboard" : "/login"}
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#1E1B4B] dark:text-slate-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6D28D9] text-sm font-bold text-white shadow-sm dark:bg-[#8B5CF6]">
              SC
            </span>
            <span>Suivi Candidatures</span>
          </Link>

          {hasToken && (
            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/dashboard"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  pathname.startsWith("/dashboard")
                    ? "bg-violet-100 text-[#6D28D9] dark:bg-violet-950/70 dark:text-violet-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#181528]"
                }`}
              >
                Tableau de bord
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          {hasToken ? (
            <>
              {user && (
                <span className="hidden text-sm font-medium text-slate-700 sm:inline dark:text-slate-200">
                  {user.nom}
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:text-[#6D28D9] dark:border-[#2D2746] dark:text-slate-200 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#181528]"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#6D28D9] px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#5B21B6] dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED]"
              >
                Inscription
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
