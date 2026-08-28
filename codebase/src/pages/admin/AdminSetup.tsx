import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import pb from "../../lib/pocketbase";
import { useAuth } from "../../lib/auth";
import Logo from "../../components/Logo";

export default function AdminSetup() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const promote = async () => {
    setBusy(true);
    setError("");
    try {
      await pb.send("/api/admin/setup", { method: "POST", body: {} });
      await refresh();
      navigate("/admin");
    } catch (err) {
      const msg = (err as { response?: { error?: string } })?.response?.error || "Setup failed. You may already have an admin.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream grid place-items-center px-6">
      <div className="max-w-sm w-full text-center">
        <Logo />
        <div className="mt-8 grid place-items-center h-20 w-20 rounded-full bg-terracotta mx-auto mb-5">
          <Shield className="h-10 w-10 text-cream" />
        </div>
        <h1 className="font-display text-3xl font-600">First-time admin setup</h1>
        <p className="text-ink-soft mt-3 mb-8">
          This page is only available when no administrator exists yet. Click below to make your account the admin.
        </p>
        {error && <p className="text-sm text-terracotta font-600 mb-4">{error}</p>}
        <button
          onClick={promote}
          disabled={busy}
          className="w-full rounded-2xl bg-terracotta text-cream font-800 py-4 hover:bg-clay transition shadow-lg disabled:opacity-60"
        >
          {busy ? "Setting up…" : "Make me admin"}
        </button>
        <p className="text-xs text-ink-soft mt-6">
          After setup this page becomes inaccessible.
        </p>
      </div>
    </div>
  );
}
