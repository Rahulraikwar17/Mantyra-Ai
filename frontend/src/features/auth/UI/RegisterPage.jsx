import { useNavigate } from "react-router";
import { AuthForm } from "./AuthForm.jsx";

export default function RegisterPage({ auth }) {
  const navigate = useNavigate();

  async function handleSubmit(details) {
    if (await auth.signUp(details)) navigate("/", { replace: true });
  }

  return (
    <AuthForm
      error={auth.error}
      mode="register"
      onSubmit={handleSubmit}
      submitting={auth.submitting}
    />
  );
}
