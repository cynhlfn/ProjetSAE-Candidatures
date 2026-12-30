import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Suivi Candidatures — SAE DDAW",
  description:
    "Application de suivi de candidatures, lettres de motivation et tags avec authentification JWT.",
};

const themeInitScript = `
  (function () {
    try {
      var saved = window.localStorage.getItem("sae_theme_mode");
      var mode = saved === "dark" ? "dark" : "light";
      var root = document.documentElement;
      root.classList.toggle("dark", mode === "dark");
      root.dataset.theme = mode;
    } catch (_) {}
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#F8F7FC] font-sans text-[#1E1B4B] antialiased dark:bg-[#0F0D1A] dark:text-slate-100">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
