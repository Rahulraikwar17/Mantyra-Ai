import { Navigate, Outlet, useLocation } from "react-router";

export default function PrivateRoute({ user }) {
  const location = useLocation();

  return user
    ? <Outlet />
    : <Navigate replace state={{ from: location }} to="/login" />;
}
