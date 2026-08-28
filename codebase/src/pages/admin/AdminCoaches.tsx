import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, BadgeCheck, AlertCircle, Search } from "lucide-react";
import pb from "../../lib/pocketbase";
import type { Player } from "../../lib/types";
import { getPhoto } from "../../lib/photo";
import AdminShell from "../../components/AdminShell";

export default function AdminCoaches() {
  const [coaches, setCoaches] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    pb.collection("users")
      .getFullList<Player>({ filter: "role = 'coach'", sort: "name", requestKey: null })
      .then(setCoaches)
      .finally(() => setLoading(false));
  }, []);

  const filtered = coaches.filter((c) => {
    const q = query.toLowerCase();
    return !q || c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.city?.toLowerCase().includes(q) || c.country?.toLowerCase().includes(q);
  });

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-600">Coaches</h1>
            <p className="text-ink-soft text-sm">{coaches.length} coach{coaches.length !== 1 ? "es" : ""} registered</p>
          </div>
          <Link to="/admin/coaches/new" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta text-cream font-800 hover:bg-clay transition shadow">
            <Plus className="h-4 w-4" /> Add coach
          </Link>
        </div>

        <div className="relative mb-5">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or location..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-sand/60 text-sm font-500 placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-terracotta/40"
          />
        </div>

        {loading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-sand animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-ink-soft py-12">No coaches found.</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => (
              <Link key={c.id} to={`/admin/coaches/${c.id}`} className="flex items-center gap-4 bg-sand/50 hover:bg-sand rounded-2xl p-4 transition">
                <img src={getPhoto(c)} alt={c.name} className="h-14 w-14 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-800 truncate">{c.name || "—"}</p>
                  <p className="text-xs text-ink-soft truncate">{c.email}</p>
                  <p className="text-xs text-ink-soft">{[c.city, c.country].filter(Boolean).join(", ")}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {c.subscriptionActive
                    ? <span className="flex items-center gap-1 text-xs font-700 text-court-deep bg-court/25 px-2.5 py-1 rounded-full"><BadgeCheck className="h-3.5 w-3.5" /> Active</span>
                    : <span className="flex items-center gap-1 text-xs font-700 text-clay bg-blush px-2.5 py-1 rounded-full"><AlertCircle className="h-3.5 w-3.5" /> Inactive</span>
                  }
                  <p className="text-xs text-ink-soft">{c.headline?.slice(0, 32) || "No headline"}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
