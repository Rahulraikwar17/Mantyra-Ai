import { Outlet } from "react-router";

export default function MainLayout() {
  return (
    <div className="min-h-dvh bg-[#FBF8F1] text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <Outlet />
    </div>
  );
}
