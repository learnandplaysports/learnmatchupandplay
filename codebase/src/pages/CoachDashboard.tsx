import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, X, Gauge, MapPin, BadgeCheck, Sparkles, Users } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Player, SubscriptionPlan } from "../lib/types";
import { ageFromBirthdate } from "../lib/types";
import { getPhoto } from "../lib/photo";
import NavBar from "../components/NavBar";

export default function CoachDashboard() {
  const { user } = useAuth();
  const me = user!;
  const [students, setStudents] = useState<Player[]>([]);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [subBusy, setSubBusy] = useState(false);
  const [subError, setSubError] = useState("");

  useEffect(() => {
    (async () => {
      const [list, plans] = await Promise.all([
        pb.collection("users").getFullList<Player>({
          filter: pb.filter("coach = {:me}", { me: me.id }),
          sort: "-updated",
          requestKey: null,
        }),
        pb.collection("subscription_plans").getFullList<SubscriptionPlan>({
          filter: "active = true",
          requestKey: null,
        }),
      ]);
      setStudents(list);
      setPlan(plans[0] ?? null);
      setLoading(false);
    })();
  }, [me.id]);

  const pending = students.filter((s) => s.status === "pending");
  const approved = students.filter((s) => s.status === "approved");

  const decide = async (student: Player, decision: "approved" | "rejected") => {
    setStudents((prev) => prev.map((s) => (s.id === student.id ? { ...s, status: decision } : s)));
    try {
      await pb.send("/api/coach/decide", { method: "POST", body: { studentId: student.id, decision } });
    } catch (err) {
      console.error("decide failed", err);
      setStudents((prev) => prev.map((s) => (s.id === student.id ? { ...s, status: "pending" } : s)));
    }
  };

  const subscribe = async () => {
    setSubBusy(true);
    setSubError("");
    try {
      const res = await pb.send<{ url: string }>("/api/coach/subscribe", { method: "POST", body: {} });
      window.location.href = res.url;
    } catch (err) {
      const data = (err as { response?: { error?: string } })?.response;
      const msg = data?.error || "Couldn't start checkout.";
      setSubError(msg.includes("not configured") ? "Payments aren't set up yet. Please try again shortly." : msg);
      setSubBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-10">
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 md:px-6 pt-6">
        <h1 className="font-display text-3xl md:text-4xl font-600">Coach dashboard</h1>
        <p className="text-ink-soft mb-6">Approve the players you've coached and manage your membership.</p>

        {/* Membership */}
        {me.subscriptionActive ? (
          <div className="flex items-center gap-3 bg-court/30 rounded-2xl px-5 py-4 mb-8">
            <BadgeCheck className="h-6 w-6 text-court-deep shrink-0" />
            <p className="text-sm font-700 flex-1">Your Coach Pro membership is active.</p>
            <Link to="/coach/subscription" className="text-sm font-800 text-terracotta hover:text-clay">Manage</Link>
          </div>
        ) : (
          <div className="bg-terracotta text-cream rounded-[1.75rem] p-6 mb-8 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5" />
              <h2 className="font-display text-2xl font-600">Activate your membership</h2>
            </div>
            <p className="text-cream/85 text-sm">
              {plan
                ? `${plan.description} ${plan.currency.toUpperCase()} $${plan.amount}/${plan.interval}.`
                : "Subscribe to approve your students and unlock your professional profile."}
            </p>
            {subError && <p className="text-sm bg-cream/15 rounded-xl px-3 py-2 mt-3">{subError}</p>}
            <button
              onClick={subscribe}
              disabled={subBusy}
              className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-cream text-terracotta font-800 hover:bg-court hover:text-ink transition shadow disabled:opacity-60"
            >
              {subBusy ? "Starting checkout\u2026" : plan ? `Subscribe \u2014 $${plan.amount}/${plan.interval}` : "Subscribe"}
            </button>
          </div>
        )}

        {/* Pending */}
        <section className="mb-10">
          <h3 className="font-800 text-lg mb-3 flex items-center gap-2">
            Awaiting your approval
            {pending.length > 0 && <span className="text-xs bg-terracotta text-cream rounded-full px-2 py-0.5">{pending.length}</span>}
          </h3>
          {!me.subscriptionActive && pending.length > 0 && (
            <p className="text-sm text-ink-soft bg-sand/60 rounded-2xl p-4 mb-4">
              Activate your membership above to approve these players.
            </p>
          )}
          {loading ? (
            <div className="h-28 rounded-3xl bg-sand animate-pulse" />
          ) : pending.length === 0 ? (
            <EmptyRow icon={<Users className="h-6 w-6" />} text="No players are waiting right now." />
          ) : (
            <div className="space-y-3">
              {pending.map((s) => (
                <StudentRow key={s.id} s={s}>
                  <button
                    onClick={() => decide(s, "rejected")}
                    disabled={!me.subscriptionActive}
                    className="grid place-items-center h-11 w-11 rounded-full bg-cream border-2 border-sand text-clay hover:border-clay transition disabled:opacity-40"
                    aria-label="Reject"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => decide(s, "approved")}
                    disabled={!me.subscriptionActive}
                    className="grid place-items-center h-11 w-11 rounded-full bg-court-deep text-cream hover:brightness-110 transition disabled:opacity-40"
                    aria-label="Approve"
                  >
                    <Check className="h-5 w-5" />
                  </button>
                </StudentRow>
              ))}
            </div>
          )}
        </section>

        {/* Approved */}
        <section>
          <h3 className="font-800 text-lg mb-3">Your players</h3>
          {approved.length === 0 ? (
            <EmptyRow icon={<Users className="h-6 w-6" />} text="Approved players will appear here." />
          ) : (
            <div className="space-y-3">
              {approved.map((s) => (
                <StudentRow key={s.id} s={s}>
                  <span className="flex items-center gap-1 text-sm font-700 text-court-deep">
                    <BadgeCheck className="h-4 w-4" /> Approved
                  </span>
                </StudentRow>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StudentRow({ s, children }: { s: Player; children: React.ReactNode }) {
  const age = ageFromBirthdate(s.birthdate);
  return (
    <div className="flex items-center gap-3 bg-sand/50 rounded-2xl p-3">
      <img src={getPhoto(s)} alt={s.name} className="h-14 w-14 rounded-xl object-cover" />
      <div className="flex-1 min-w-0">
        <p className="font-800 truncate">{s.name}{age ? `, ${age}` : ""}</p>
        <p className="text-xs text-ink-soft flex items-center gap-2 mt-0.5">
          <span className="flex items-center gap-1"><Gauge className="h-3 w-3" /> {s.ntrp}</span>
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {s.city}</span>
        </p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

function EmptyRow({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-3 bg-sand/40 rounded-2xl p-5 text-ink-soft">
      <span className="grid place-items-center h-11 w-11 rounded-full bg-court/30 text-court-deep">{icon}</span>
      <p className="text-sm">{text}</p>
    </div>
  );
}
