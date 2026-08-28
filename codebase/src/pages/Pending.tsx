import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, RefreshCw, LogOut, XCircle } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Player } from "../lib/types";
import { getPhoto } from "../lib/photo";
import Logo from "../components/Logo";

export default function Pending() {
  const { user, logout, refresh } = useAuth();
  const me = user!;
  const navigate = useNavigate();
  const [coach, setCoach] = useState<Player | null>(null);
  const [coaches, setCoaches] = useState<Player[]>([]);
  const [checking, setChecking] = useState(false);
  const rejected = me.status === "rejected";

  useEffect(() => {
    if (me.coach) {
      pb.collection("users").getOne<Player>(me.coach, { requestKey: null }).then(setCoach).catch(() => setCoach(null));
    }
    if (rejected) {
      pb.collection("users")
        .getFullList<Player>({ filter: pb.filter("role = 'coach' && subscriptionActive = true && onboarded = true"), sort: "name", requestKey: null })
        .then(setCoaches);
    }
  }, [me.coach, rejected]);

  const recheck = async () => {
    setChecking(true);
    await refresh();
    setChecking(false);
    if (pb.authStore.record?.status === "approved") navigate("/discover");
  };

  const reapply = async (coachId: string) => {
    await pb.collection("users").update(me.id, { coach: coachId, status: "pending" });
    await refresh();
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <header className="flex items-center justify-between px-6 md:px-10 py-5">
        <Logo to="/" />
        <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 text-sm font-700 text-ink-soft hover:text-terracotta transition">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </header>

      <div className="flex-1 grid place-items-center px-6 pb-12">
        <div className="w-full max-w-md text-center">
          <div className={`mx-auto grid place-items-center h-20 w-20 rounded-full mb-6 ${rejected ? "bg-blush" : "bg-court/40"}`}>
            {rejected ? <XCircle className="h-10 w-10 text-terracotta" /> : <Clock className="h-10 w-10 text-court-deep" />}
          </div>

          <h1 className="font-display text-3xl font-600">
            {rejected ? "Not approved yet" : "Awaiting approval"}
          </h1>
          <p className="text-ink-soft mt-3">
            {rejected
              ? "Your coach couldn't confirm your lessons. You can request approval from a different coach below."
              : "Your profile is with your coach for approval. Once they confirm you've taken a lesson, you'll go live and can start matching."}
          </p>

          {coach && !rejected && (
            <button
              onClick={() => navigate(`/coaches/${coach.id}`)}
              className="mt-7 w-full flex items-center gap-3 rounded-2xl bg-sand/60 p-4 hover:bg-sand transition text-left"
            >
              <img src={getPhoto(coach)} alt={coach.name} className="h-14 w-14 rounded-full object-cover" />
              <span className="flex-1">
                <span className="block text-xs font-700 text-ink-soft uppercase tracking-wide">Pending with</span>
                <span className="block font-800">{coach.name}</span>
                <span className="block text-xs text-ink-soft">{coach.headline}</span>
              </span>
            </button>
          )}

          {!rejected && (
            <button
              onClick={recheck}
              disabled={checking}
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-terracotta text-cream font-800 hover:bg-clay transition shadow disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} /> Check status
            </button>
          )}

          {rejected && coaches.length > 0 && (
            <div className="mt-7 space-y-2.5 text-left">
              {coaches.map((c) => (
                <button
                  key={c.id}
                  onClick={() => reapply(c.id)}
                  className="w-full flex items-center gap-3 rounded-2xl border-2 border-sand bg-cream/50 p-3 hover:border-terracotta/60 transition"
                >
                  <img src={getPhoto(c)} alt={c.name} className="h-12 w-12 rounded-full object-cover" />
                  <span className="flex-1 text-left">
                    <span className="block font-800">{c.name}</span>
                    <span className="block text-xs text-ink-soft">{c.headline}</span>
                  </span>
                  <span className="text-sm font-700 text-terracotta">Ask</span>
                </button>
              ))}
            </div>
          )}

          <p className="text-xs text-ink-soft mt-8">
            Tip: for this demo you can log in as your coach (e.g. sofia@demo.court) to approve yourself.
          </p>
        </div>
      </div>
    </div>
  );
}
