import { ArrowUpRight, Check, LogOut } from "lucide-react";

export function WelcomePanel({ user, onSignOut, submitting, error }) {
  return (
    <section className="w-full max-w-[480px]">
      <div className="mt-14">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">Your space is ready</p>
        <h1 className="text-[38px] font-semibold leading-[1.12] tracking-[-0.06em]">
          Good to have<br />you here, {user.name.split(" ")[0]}.
        </h1>
        <p className="mt-4 max-w-[380px] text-[15px] leading-6 text-slate-600 dark:text-slate-400">
          Your Mantyra AI account is all set. When you&apos;re ready, this is where your AI conversations will begin.
        </p>
      </div>

      <div className="mt-9 flex items-center gap-3 rounded-2xl border border-[#DDD1BA] bg-[#FBF8F1]/70 p-4 dark:border-slate-700 dark:bg-slate-900">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-900 dark:bg-[#242023] dark:text-emerald-200">
          <Check size={18} strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Account connected</p>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
        </div>
        <ArrowUpRight className="text-slate-400" size={17} />
      </div>

      <button
        className="mt-8 inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-600 transition hover:text-slate-950 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
        disabled={submitting}
        onClick={onSignOut}
        type="button"
      >
        <LogOut size={16} />
        Sign out
      </button>
      {error && <p aria-live="polite" className="mt-2 text-[13px] text-red-700 dark:text-red-300">{error}</p>}
    </section>
  );
}
