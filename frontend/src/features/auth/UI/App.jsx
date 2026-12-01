import { useEffect } from "react";
import { BrowserRouter } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../Hooks/useAuth.js";
import AppRoutes from "../../../routes/AppRoutes.jsx";

export default function App() {
  const auth = useAuth();
  const theme = useSelector((state) => state.theme.mode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("downbot-theme", theme);
  }, [theme]);

  if (auth.status === "loading") {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#F5EDE0] dark:bg-slate-950">
        <div
          aria-label="Restoring session"
          className="size-6 animate-spin rounded-full border-2 border-[#DDD1BA] border-t-emerald-800 dark:border-slate-700 dark:border-t-emerald-200"
          role="status"
        />
      </main>
    );
  }

  return (
    <BrowserRouter>
      <AppRoutes auth={auth} />
    </BrowserRouter>
  );
}
