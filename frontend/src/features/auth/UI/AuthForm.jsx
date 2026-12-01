import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Link } from "react-router";

export function AuthForm({ mode, onSubmit, error, submitting }) {
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    await onSubmit(values);
  }

  return (
    <section className="w-full max-w-[410px]">
      <div className="mb-9">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">
          {isRegister ? "A clearer way to think" : "Welcome back"}
        </p>
        <h1 className="text-[34px] font-semibold leading-[1.14] tracking-[-0.055em]">
          {isRegister ? "Make room for ideas." : "Your mind, meet AI."}
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-slate-600 dark:text-slate-400">
          {isRegister
            ? "Create your account and bring every conversation together."
            : "One calm place for all the ways you like to think."}
        </p>
      </div>

      <form className="space-y-[18px]" onSubmit={handleSubmit}>
        {isRegister && (
          <label className="block">
            <span className="mb-2 block text-[13px] font-medium">Your name</span>
            <input
              autoComplete="name"
              className="block h-12 w-full rounded-[11px] border border-[#DDD1BA] bg-[#FBF8F1]/70 px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700/40 focus:bg-[#FBF8F1] focus:ring-4 focus:ring-emerald-800/10 dark:border-slate-700 dark:bg-[#242023] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#242023]"
              maxLength={50}
              minLength={2}
              name="name"
              placeholder="Ada Lovelace"
              required
            />
          </label>
        )}
        <label className="block">
          <span className="mb-2 block text-[13px] font-medium">Email address</span>
          <input
            autoComplete="email"
            className="block h-12 w-full rounded-[11px] border border-[#DDD1BA] bg-[#FBF8F1]/70 px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700/40 focus:bg-[#FBF8F1] focus:ring-4 focus:ring-emerald-800/10 dark:border-slate-700 dark:bg-[#242023] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#242023]"
            name="email"
            placeholder="you@example.com"
            required
            type="email"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[13px] font-medium">Password</span>
          <span className="relative block">
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className="block h-12 w-full rounded-[11px] border border-[#DDD1BA] bg-[#FBF8F1]/70 px-3.5 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700/40 focus:bg-[#FBF8F1] focus:ring-4 focus:ring-emerald-800/10 dark:border-slate-700 dark:bg-[#242023] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#242023]"
              minLength={isRegister ? 8 : undefined}
              name="password"
              placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
              required
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
          {isRegister && <span className="mt-2 block text-xs text-slate-500 dark:text-slate-400">Use at least 8 characters, including a letter and a number.</span>}
        </label>

        {error && (
          <p aria-live="polite" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] leading-5 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
            {error}
          </p>
        )}

        <button
          className="group flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-900/15 disabled:cursor-not-allowed disabled:opacity-65 dark:bg-emerald-200 dark:text-[#F5EDE8] dark:hover:bg-[#6B1636]"
          disabled={submitting}
          type="submit"
        >
          {submitting ? <LoaderCircle className="animate-spin" size={18} /> : <>{isRegister ? "Create account" : "Continue"}<ArrowRight className="transition-transform group-hover:translate-x-0.5" size={16} /></>}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-600 dark:text-slate-400">
        {isRegister ? "Already have an account?" : "New to Mantyra AI?"}{" "}
        <Link
          className="font-medium text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-950 dark:text-emerald-300 dark:decoration-emerald-700 dark:hover:text-emerald-200"
          to={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
