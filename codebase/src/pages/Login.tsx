import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import AuthShell, { Field, SubmitButton, AuthLink } from "../components/AuthShell";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate("/discover");
    } catch {
      setError("Those details didn't match. Give it another go.");
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see who's ready to rally."
      footer={<>New to LearnMatchupandPlay? <AuthLink to="/signup">Create an account</AuthLink></>}
    >
      <form onSubmit={submit}>
        <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@court.com" />
        <Field label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        {error && <p className="text-sm text-terracotta font-600 mb-4 -mt-1">{error}</p>}
        <SubmitButton disabled={busy}>{busy ? "Logging in\u2026" : "Log in"}</SubmitButton>
      </form>
    </AuthShell>
  );
}
