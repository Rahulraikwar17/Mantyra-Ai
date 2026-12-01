import { useNavigate } from "react-router";
import { AuthForm } from "./AuthForm.jsx";

export default function LoginPage({ auth }) {
  const navigate = useNavigate();

  async function handleSubmit(credentials) {
    if (await auth.signIn(credentials)) navigate("/", { replace: true });
  }

  return (
    <AuthForm
      error={auth.error}
      mode="login"
      onSubmit={handleSubmit}
      submitting={auth.submitting}
    />
  );
}
