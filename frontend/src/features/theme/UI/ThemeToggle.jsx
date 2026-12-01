import { Moon, Sun } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../State/themeSlice.js";

export default function ThemeToggle({ className = "" }) {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);
  const nextMode = mode === "dark" ? "light" : "dark";

  return (
    <button
      aria-label={`Switch to ${nextMode} mode`}
      className={`grid size-9 place-items-center rounded-lg border border-[#DDD1BA] bg-[#FBF8F1]/80 text-stone-500 transition hover:bg-[#F3EDE1] hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/30 dark:border-[#40343A] dark:bg-[#242023] dark:text-slate-300 dark:hover:bg-[#242023] dark:hover:text-white ${className}`}
      onClick={() => dispatch(toggleTheme())}
      title={`Switch to ${nextMode} mode`}
      type="button"
    >
      {mode === "dark" ? <Sun aria-hidden="true" size={16} /> : <Moon aria-hidden="true" size={16} />}
    </button>
  );
}
