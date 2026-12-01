import { Link } from "react-router";
import { ArrowLeft, CircleHelp } from "lucide-react";
import ThemeToggle from "../features/theme/UI/ThemeToggle.jsx";

export default function NotFoundPage({ authenticated }) {
  return (
    <main className="relative grid min-h-dvh place-items-center bg-[#F5EDE0] px-6 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <ThemeToggle className="absolute right-5 top-5 sm:right-8 sm:top-8" />
      <section className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-emerald-900/10 bg-emerald-50 text-emerald-800 dark:border-[#40343A] dark:bg-[#242023] dark:text-emerald-200">
          <CircleHelp size={25} />
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-300">
          404 · Page not found
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">This page isn’t here.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
          The address may be outdated, or the page may have moved.
        </p>
        <Link
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 dark:bg-emerald-200 dark:text-[#F5EDE8] dark:hover:bg-[#6B1636]"
          to={authenticated ? "/" : "/login"}
        >
          <ArrowLeft size={16} />
          {authenticated ? "Back to conversations" : "Go to sign in"}
        </Link>
      </section>
    </main>
  );
}
