import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, CalendarClock, AlertCircle } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import NavBar from "../components/NavBar";

interface SubStatus {
  status: string;
  start: number | null;
  currentPeriodEnd: number | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: number | null;
}

function fmt(ts: number | null): string {
  if (!ts) return "\u2014";
  return new Date(ts * 1000).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function Subscription() {
  const { user, refresh } = useAuth();
  const me = user!;
  const [sub, setSub] = useState<SubStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    if (!me.subscriptionActive) { setLoading(false); return; }
    (async () => {
      try {
        const res = await pb.send<SubStatus>("/api/coach/subscription-status", { method: "GET" });
        setSub(res);
      } catch (err) {
        const msg = (err as { response?: { error?: string } })?.response?.error || "Couldn't load your subscription.";
        setError(msg.includes("not configured") ? "Payments aren't set up yet." : msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [me.subscriptionActive]);

  const cancel = async () => {
    setCanceling(true);
    setError("");
    try {
      const res = await pb.send<SubStatus>("/api/coach/subscription-cancel", { method: "POST", body: {} });
      setSub(res);
      await refresh();
    } catch (err) {
      const msg = (err as { response?: { error?: string } })?.response?.error || "Couldn't cancel right now.";
      setError(msg);
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-10">
      <NavBar />
      <main className="max-w-lg mx-auto px-6 pt-6">
        <h1 className="font-display text-3xl md:text-4xl font-600">Membership</h1>
        <p className="text-ink-soft mb-8">Manage your Coach Pro subscription.</p>

        {!me.subscriptionActive ? (
          <div className="bg-sand/60 rounded-3xl p-8 text-center">
            <AlertCircle className="h-10 w-10 text-terracotta mx-auto mb-3" />
            <h2 className="font-display text-2xl font-600">No active membership</h2>
            <p className="text-ink-soft mt-2 mb-6">Activate Coach Pro to approve students and get your professional profile.</p>
            <Link to="/coach" className="inline-flex px-6 py-3 rounded-full bg-terracotta text-cream font-800 hover:bg-clay transition shadow">
              Go to dashboard
            </Link>
          </div>
        ) : loading ? (
          <div className="h-64 rounded-3xl bg-sand animate-pulse" />
        ) : error ? (
          <div className="bg-blush rounded-3xl p-6 text-center text-terracotta font-600">{error}</div>
        ) : sub ? (
          <div className="bg-sand/50 rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <span className="grid place-items-center h-12 w-12 rounded-full bg-court/40 text-court-deep"><BadgeCheck className="h-6 w-6" /></span>
              <div>
                <p className="font-800 capitalize">{sub.status}</p>
                <p className="text-xs text-ink-soft">Coach Pro membership</p>
              </div>
            </div>

            <dl className="divide-y divide-sand">
              <Row label="Started" value={fmt(sub.start)} />
              <Row label={sub.cancelAtPeriodEnd ? "Access ends" : "Next payment"} value={fmt(sub.currentPeriodEnd)} />
              {sub.cancelAtPeriodEnd && <Row label="Canceled on" value={fmt(sub.canceledAt)} />}
            </dl>

            {sub.cancelAtPeriodEnd ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-ink-soft bg-cream rounded-2xl p-4">
                <CalendarClock className="h-5 w-5 shrink-0 text-terracotta" />
                Your membership is set to cancel. You keep access until {fmt(sub.currentPeriodEnd)}.
              </div>
            ) : (
              <button
                onClick={cancel}
                disabled={canceling}
                className="mt-6 w-full rounded-2xl border-2 border-sand text-clay font-800 py-3 hover:border-clay transition disabled:opacity-60"
              >
                {canceling ? "Canceling\u2026" : "Cancel subscription"}
              </button>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="text-sm font-700">{value}</dd>
    </div>
  );
}
