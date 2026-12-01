import { Navigate, Outlet } from "react-router";

export default function PublicRoute({ user }) {
  return user ? <Navigate replace to="/" /> : <Outlet />;
}
