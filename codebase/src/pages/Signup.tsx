import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, GraduationCap } from "lucide-react";
import { useAuth } from "../lib/auth";
import type { Role } from "../lib/types";
import AuthShell, { Field, SubmitButton, AuthLink } from "../components/AuthShell";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("player");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password needs at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await signup(email.trim(), password, role);
      navigate(role === "coach" ? "/coach/setup" : "/onboarding");
    } catch (err) {
      const msg = (err as { response?: { data?: { email?: unknown } } })?.response?.data?.email
        ? "That email is already registered."
        : "Something went wrong. Please try again.";
      setError(msg);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Join LearnMatchupandPlay"
      subtitle="Are you here to play, or to coach?"
      footer={<>Already a member? <AuthLink to="/login">Log in</AuthLink></>}
    >
      <div className="grid grid-cols-2 gap-3 mb-6">
        <RoleCard active={role === "player"} onClick={() => setRole("player")} icon={<User className="h-6 w-6" />} label="Player" desc="Find hitting partners" />
        <RoleCard active={role === "coach"} onClick={() => setRole("coach")} icon={<GraduationCap className="h-6 w-6" />} label="Coach" desc="Vouch for your students" />
      </div>

      <form onSubmit={submit}>
        <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@court.com" />
        <Field label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        {error && <p className="text-sm text-terracotta font-600 mb-4 -mt-1">{error}</p>}
        <SubmitButton disabled={busy}>{busy ? "Creating account\u2026" : `Continue as ${role}`}</SubmitButton>
      </form>
    </AuthShell>
  );
}

function RoleCard({ active, onClick, icon, label, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-2xl border-2 p-4 transition ${
        active ? "border-terracotta bg-cream shadow" : "border-sand bg-cream/50 hover:border-terracotta/50"
      }`}
    >
      <span className={`grid place-items-center h-11 w-11 rounded-xl mb-3 ${active ? "bg-terracotta text-cream" : "bg-blush text-terracotta"}`}>
        {icon}
      </span>
      <p className="font-800">{label}</p>
      <p className="text-xs text-ink-soft mt-0.5">{desc}</p>
    </button>
  );
}
