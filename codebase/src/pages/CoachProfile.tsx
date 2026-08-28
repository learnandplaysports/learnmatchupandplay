import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, MapPin, DollarSign, CalendarClock, Award } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Player } from "../lib/types";
import { getPhoto } from "../lib/photo";

export default function CoachProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [coach, setCoach] = useState<Player | null>(null);
  const [students, setStudents] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const c = await pb.collection("users").getOne<Player>(id, { requestKey: null });
        setCoach(c);
        const list = await pb.collection("users").getFullList<Player>({
          filter: pb.filter("coach = {:id} && status = 'approved'", { id }),
          sort: "name",
          requestKey: null,
        });
        setStudents(list);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-cream"><div className="h-12 w-12 rounded-full bg-court animate-float" /></div>;
  }
  if (!coach || coach.role !== "coach") {
    return (
      <div className="min-h-screen grid place-items-center bg-cream text-center px-6">
        <div>
          <p className="font-display text-2xl font-600">Coach not found</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-5 py-2.5 rounded-full bg-terracotta text-cream font-700">Go back</button>
        </div>
      </div>
    );
  }

  const isSelf = user?.id === coach.id;

  return (
    <div className="min-h-screen bg-cream">
      <header className="flex items-center justify-between px-4 md:px-8 py-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-700 text-ink-soft hover:text-terracotta transition">
          <ArrowLeft className="h-5 w-5" /> Back
        </button>
        {isSelf && <Link to="/coach/setup" className="text-sm font-800 text-terracotta hover:text-clay">Edit profile</Link>}
      </header>

      <main className="max-w-2xl mx-auto px-6 pb-16">
        <div className="flex flex-col items-center text-center">
          <img src={getPhoto(coach)} alt={coach.name} className="h-32 w-32 rounded-full object-cover border-4 border-cream shadow-xl" />
          <h1 className="font-display text-3xl font-600 mt-4">{coach.name}</h1>
          <p className="text-terracotta font-800 mt-1">{coach.headline}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-ink-soft mt-3">
            {coach.city && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {coach.city}{coach.country ? `, ${coach.country}` : ""}</span>}
            {coach.rate ? <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" /> {coach.rate}/hr</span> : null}
          </div>
          {coach.availability?.length > 0 && (
            <p className="flex items-center gap-1.5 text-sm text-ink-soft mt-1">
              <CalendarClock className="h-4 w-4" /> {coach.availability.join(", ")}
            </p>
          )}
        </div>

        <div className="bg-sand/50 rounded-3xl p-6 mt-8">
          <h2 className="font-800 flex items-center gap-2 mb-2"><Award className="h-5 w-5 text-terracotta" /> Credentials</h2>
          <p className="text-sm text-ink leading-relaxed">{coach.credentials}</p>
          {coach.bio && <p className="text-sm text-ink-soft leading-relaxed mt-4">{coach.bio}</p>}
        </div>

        <div className="mt-8">
          <h2 className="font-800 mb-3">Players coached ({students.length})</h2>
          {students.length === 0 ? (
            <p className="text-sm text-ink-soft bg-sand/40 rounded-2xl p-4">No approved players yet.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {students.map((s) => (
                <div key={s.id} className="text-center">
                  <img src={getPhoto(s)} alt={s.name} className="aspect-square w-full rounded-2xl object-cover" />
                  <p className="text-xs font-700 mt-1.5 truncate">{s.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
