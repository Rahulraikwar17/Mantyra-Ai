import { Sparkles } from "lucide-react";
import { Outlet } from "react-router";
import { BrandMark } from "../features/auth/UI/BrandMark.jsx";
import ThemeToggle from "../features/theme/UI/ThemeToggle.jsx";
import MantyraLogo from "../components/MantyraLogo.jsx";

export default function AuthLayout() {
  return (
    <main className="relative min-h-dvh bg-[#F5EDE0] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <ThemeToggle className="absolute right-5 top-5 z-10 sm:right-8 sm:top-8" />
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-6 sm:px-10 lg:flex-row lg:px-14">
        <div className="flex min-h-[92px] items-center justify-between lg:hidden">
          <BrandMark />
          <div className="mr-12 flex items-center gap-1.5 rounded-full border border-[#DDD1BA] bg-[#FBF8F1] px-3 py-1.5 text-[11px] font-medium text-emerald-800 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-200">
            <Sparkles size={13} />A little more clarity
          </div>
        </div>

        <aside className="relative hidden min-h-dvh flex-1 flex-col justify-between overflow-hidden py-12 pr-12 lg:flex">
          <BrandMark />
          <div className="relative z-10 mb-6 max-w-[510px]">
            <div className="mb-7 flex size-12 items-center justify-center rounded-2xl border border-[#DDD1BA] bg-[#FBF8F1] text-emerald-900 dark:border-slate-700 dark:bg-slate-900 dark:text-emerald-200">
              <Sparkles size={20} strokeWidth={1.7} />
            </div>
            <h2 className="max-w-[510px] text-[48px] font-medium leading-[1.13] tracking-[-0.06em] xl:text-[56px]">
              One thoughtful
              <br />
              space for{" "}
              <span className="text-slate-400 dark:text-slate-500">every</span>
              <br />
              big idea.
            </h2>
            <p className="mt-5 max-w-[360px] text-[15px] leading-7 text-slate-600 dark:text-slate-400">
              Meet the AI models you love, without losing the thread of what
              matters.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="size-1.5 rounded-full bg-emerald-700 dark:bg-[#801B40]" />
            Built for curiosity. Ready when you are.
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-44 size-[520px] rounded-full border border-[#DDD1BA] dark:border-slate-800"
          >
            <div className="absolute inset-9 rounded-full border border-[#DDD1BA] dark:border-slate-800" />
            <div className="absolute inset-[76px] rounded-full border border-[#DDD1BA] dark:border-slate-800" />
            <div className="absolute inset-[143px] rounded-full border border-[#DDD1BA] dark:border-slate-800" />
            <div className="absolute right-[110px] top-[35px] size-2 rounded-full bg-emerald-100 dark:bg-[#801B40]" />
          </div>
        </aside>

        <section className="flex flex-1 items-center justify-center pb-16 pt-6 lg:py-12 lg:pl-12">
          <Outlet />
        </section>
        <footer className="pb-6 text-center text-[11px] text-slate-400 dark:text-slate-500 lg:hidden">
          A little more clarity, one conversation at a time.
        </footer>
      </div>
    </main>
  );
}
