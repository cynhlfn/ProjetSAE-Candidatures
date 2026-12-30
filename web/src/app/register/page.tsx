"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        auth: false,
        skipRedirectOn401: true,
        body: JSON.stringify({
          nom: nom.trim(),
          email: email.trim().toLowerCase(),
          motDePasse,
        }),
      });

      // Connexion explicite demandée après création du compte
      router.push("/login?registered=1");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setErrorMessage("Impossible de contacter le serveur.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center">
      <div className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-[#2D2746] dark:bg-[#181528]">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-[#6D28D9] dark:bg-violet-950/70 dark:text-violet-300">
            Nouveau compte
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#1E1B4B] dark:text-slate-100">
            Inscription
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Créez votre espace, puis connectez-vous pour démarrer le suivi.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="register-nom"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Nom complet
            </label>
            <input
              id="register-nom"
              type="text"
              autoComplete="name"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Alice Martin"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E1B4B] outline-none transition focus:border-[#6D28D9] focus:ring-2 focus:ring-violet-500/20 dark:border-[#2D2746] dark:bg-[#0F0D1A] dark:text-slate-100 dark:focus:border-[#8B5CF6]"
            />
            {fieldErrors.nom?.[0] && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                {fieldErrors.nom[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Adresse e-mail
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@exemple.fr"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E1B4B] outline-none transition focus:border-[#6D28D9] focus:ring-2 focus:ring-violet-500/20 dark:border-[#2D2746] dark:bg-[#0F0D1A] dark:text-slate-100 dark:focus:border-[#8B5CF6]"
            />
            {fieldErrors.email?.[0] && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                {fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Mot de passe
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="8 caractères minimum"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E1B4B] outline-none transition focus:border-[#6D28D9] focus:ring-2 focus:ring-violet-500/20 dark:border-[#2D2746] dark:bg-[#0F0D1A] dark:text-slate-100 dark:focus:border-[#8B5CF6]"
            />
            {fieldErrors.motDePasse?.[0] ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                {fieldErrors.motDePasse[0]}
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Entre 8 et 128 caractères.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED]"
          >
            {isSubmitting ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="font-medium text-[#6D28D9] hover:underline dark:text-violet-300"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
