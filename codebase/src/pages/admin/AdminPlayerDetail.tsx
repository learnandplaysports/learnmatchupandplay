import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Clock, XCircle, MapPin, Gauge, GraduationCap } from "lucide-react";
import pb from "../../lib/pocketbase";
import type { Player } from "../../lib/types";
import { ageFromBirthdate } from "../../lib/types";
import { getPhoto } from "../../lib/photo";
import AdminShell from "../../components/AdminShell";

export default function AdminPlayerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState<Player | null>(null);
  const [coach, setCoach] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    pb.collection("users").getOne<Player>(id!, { expand: "coach", requestKey: null }).then((p) => {
      setPlayer(p);
      if (p.expand?.coach) setCoach(p.expand.coach);
    }).finally(() => setLoading(false));
  }, [id]);

  const changeStatus = async (status: "approved" | "rejected" | "pending") => {
    if (!player) return;
    setBusy(true);
    await pb.collection("users").update(player.id, { status });
    setPlayer((prev) => prev ? { ...prev, status } : prev);
    setBusy(false);
  };

  if (loading) return <AdminShell><div className="p-10 h-96 grid place-items-center"><div className="h-12 w-12 rounded-full bg-sand animate-pulse" /></div></AdminShell>;
  if (!player) return <AdminShell><div className="p-10 text-center text-ink-soft">Player not found.</div></AdminShell>;

  const age = ageFromBirthdate(player.birthdate);

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10 max-w-2xl">
        <button onClick={() => navigate("/admin/players")} className="flex items-center gap-2 text-sm font-700 text-ink-soft hover:text-terracotta mb-6 transition">
          <ArrowLeft className="h-4 w-4" /> Players
        </button>

        <div className="flex items-center gap-5 mb-8">
          <img src={getPhoto(player)} alt={player.name} className="h-24 w-24 rounded-2xl object-cover shadow-lg" />
          <div>
            <h1 className="font-display text-3xl font-600">{player.name}{age ? `, ${age}` : ""}</h1>
            <p className="text-ink-soft text-sm">{player.email}</p>
            <p className="text-ink-soft text-sm capitalize">{player.gender} · {player.ntrp && `NTRP ${player.ntrp}`}</p>
          </div>
        </div>

        {/* Status control */}
        <div className="bg-sand/50 rounded-3xl p-5 mb-5">
          <p className="font-800 mb-3">Approval status</p>
          <div className="flex gap-2">
            {(["approved", "pending", "rejected"] as const).map((s) => (
              <button
                key={s}
                disabled={busy || player.status === s}
                onClick={() => changeStatus(s)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-700 border transition capitalize disabled:opacity-50 ${
                  player.status === s ? "bg-terracotta text-cream border-terracotta" : "bg-cream text-ink-soft border-sand hover:border-terracotta"
                }`}
              >
                {s === "approved" && <BadgeCheck className="h-4 w-4" />}
                {s === "pending" && <Clock className="h-4 w-4" />}
                {s === "rejected" && <XCircle className="h-4 w-4" />}
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-sand/50 rounded-3xl p-5 mb-5 space-y-3">
          <Row label="City" value={[player.city, player.country].filter(Boolean).join(", ")} icon={<MapPin className="h-4 w-4" />} />
          <Row label="NTRP level" value={player.ntrp} icon={<Gauge className="h-4 w-4" />} />
          <Row label="Play style" value={player.playStyle?.join(", ")} />
          <Row label="Availability" value={player.availability?.join(", ")} />
          <Row label="Goal" value={player.goal} />
          <Row label="Match preference" value={player.matchPreference} />
        </div>

        {player.bio && (
          <div className="bg-sand/50 rounded-3xl p-5 mb-5">
            <p className="font-800 mb-1">Bio</p>
            <p className="text-sm text-ink leading-relaxed">{player.bio}</p>
          </div>
        )}

        {coach && (
          <div className="flex items-center gap-3 bg-court/20 rounded-3xl p-4">
            <span className="grid place-items-center h-10 w-10 rounded-full bg-court-deep text-cream shrink-0"><GraduationCap className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-700 text-court-deep uppercase tracking-wide">Coach</p>
              <p className="font-800">{coach.name}</p>
              <p className="text-xs text-ink-soft">{coach.headline}</p>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

function Row({ label, value, icon }: { label: string; value?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="flex items-center gap-1.5 text-sm text-ink-soft shrink-0">{icon}{label}</span>
      <span className="text-sm font-700 text-right">{value || "—"}</span>
    </div>
  );
}
