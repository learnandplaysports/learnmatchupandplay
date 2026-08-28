import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, BadgeCheck, Clock, XCircle } from "lucide-react";
import pb from "../../lib/pocketbase";
import type { Player } from "../../lib/types";
import { getPhoto } from "../../lib/photo";
import { ageFromBirthdate } from "../../lib/types";
import AdminShell from "../../components/AdminShell";

const statusBadge = (status: string) => {
  if (status === "approved") return <span className="flex items-center gap-1 text-xs font-700 text-court-deep bg-court/25 px-2.5 py-1 rounded-full"><BadgeCheck className="h-3.5 w-3.5" /> Approved</span>;
  if (status === "pending") return <span className="flex items-center gap-1 text-xs font-700 text-ink bg-court/20 px-2.5 py-1 rounded-full"><Clock className="h-3.5 w-3.5" /> Pending</span>;
  return <span className="flex items-center gap-1 text-xs font-700 text-clay bg-blush px-2.5 py-1 rounded-full"><XCircle className="h-3.5 w-3.5" /> Rejected</span>;
};

export default function AdminPlayers() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    pb.collection("users")
      .getFullList<Player>({ filter: "role = 'player'", sort: "-created", expand: "coach", requestKey: null })
      .then(setPlayers)
      .finally(() => setLoading(false));
  }, []);

  const filtered = players.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    const q = query.toLowerCase();
    return !q || p.name?.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q) || p.city?.toLowerCase().includes(q) || p.country?.toLowerCase().includes(q);
  });

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-600">Players</h1>
          <p className="text-ink-soft text-sm">{players.length} player{players.length !== 1 ? "s" : ""} registered</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or location…"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-sand/60 text-sm font-500 placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-terracotta/40" />
          </div>
          <div className="flex gap-2">
            {["all", "approved", "pending", "rejected"].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-full text-sm font-700 border transition capitalize ${statusFilter === s ? "bg-terracotta text-cream border-terracotta" : "bg-cream text-ink-soft border-sand hover:border-terracotta"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-sand animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-ink-soft py-12">No players found.</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((p) => {
              const age = ageFromBirthdate(p.birthdate);
              return (
                <Link key={p.id} to={`/admin/players/${p.id}`} className="flex items-center gap-4 bg-sand/50 hover:bg-sand rounded-2xl p-4 transition">
                  <img src={getPhoto(p)} alt={p.name} className="h-14 w-14 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-800 truncate">{p.name || "—"}{age ? `, ${age}` : ""}</p>
                    <p className="text-xs text-ink-soft truncate">{p.email}</p>
                    <p className="text-xs text-ink-soft">{[p.city, p.country].filter(Boolean).join(", ")} {p.ntrp ? `· NTRP ${p.ntrp}` : ""}</p>
                  </div>
                  <div className="shrink-0">{statusBadge(p.status)}</div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
