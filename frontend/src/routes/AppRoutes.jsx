import { Route, Routes } from "react-router";
import AuthLayout from "../layouts/AuthLayout.jsx";
import MainLayout from "../layouts/MainLayout.jsx";
import ChatApp from "../features/chat/UI/ChatApp.jsx";
import LoginPage from "../features/auth/UI/LoginPage.jsx";
import RegisterPage from "../features/auth/UI/RegisterPage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

export default function AppRoutes({ auth }) {
  return (
    <Routes>
      <Route element={<PublicRoute user={auth.user} />}>
        <Route element={<AuthLayout />}>
          <Route element={<LoginPage auth={auth} />} path="/login" />
          <Route element={<RegisterPage auth={auth} />} path="/register" />
        </Route>
      </Route>

      <Route element={<PrivateRoute user={auth.user} />}>
        <Route element={<MainLayout />}>
          <Route element={<ChatApp auth={auth} />} path="/" />
        </Route>
      </Route>

      <Route element={<NotFoundPage authenticated={Boolean(auth.user)} />} path="*" />
    </Routes>
  );
}
