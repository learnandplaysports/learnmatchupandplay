import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Gauge, Heart, CalendarClock, MessageCircle } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Match, Player } from "../lib/types";
import { ageFromBirthdate } from "../lib/types";
import { getPhoto } from "../lib/photo";
import NavBar from "../components/NavBar";

export default function Matches() {
  const { user } = useAuth();
  const me = user!;
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await pb.collection("matches").getFullList<Match>({
        filter: pb.filter("userA = {:me} || userB = {:me}", { me: me.id }),
        expand: "userA,userB",
        sort: "-created",
        requestKey: null,
      });
      setMatches(res);
      setLoading(false);
    })();
  }, [me.id]);

  const items = matches
    .map((m) => ({
      matchId: m.id,
      player: (m.expand?.userA?.id === me.id ? m.expand?.userB : m.expand?.userA) as Player | undefined,
    }))
    .filter((i) => i.player) as { matchId: string; player: Player }[];

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-10">
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 md:px-6 pt-6">
        <h1 className="font-display text-3xl md:text-4xl font-600">Your matches</h1>
        <p className="text-ink-soft mb-8">Players who want to rally with you too.</p>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-5">
            {[0, 1].map((i) => <div key={i} className="h-64 rounded-3xl bg-sand animate-pulse" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-sand/60 rounded-[2rem] p-10 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-court/40 grid place-items-center mb-4">
              <Heart className="h-8 w-8 text-court-deep" />
            </div>
            <h3 className="font-display text-2xl font-600">No matches yet</h3>
            <p className="text-ink-soft mt-2 mb-6 max-w-sm mx-auto">
              Head to Discover and start swiping. When someone rallies back, they'll show up here.
            </p>
            <Link to="/discover" className="inline-flex px-6 py-3 rounded-full bg-terracotta text-cream font-800 hover:bg-clay transition shadow">
              Find players
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {items.map(({ matchId, player: p }) => {
              const age = ageFromBirthdate(p.birthdate);
              return (
                <article key={matchId} className="bg-sand/50 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition">
                  <div className="relative h-56">
                    <img src={getPhoto(p)} alt={p.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-4 text-cream flex items-end justify-between">
                      <h2 className="font-display text-2xl font-600">
                        {p.name}{age ? `, ${age}` : ""}
                      </h2>
                      <span className="flex items-center gap-1 bg-court text-ink font-800 text-xs px-2.5 py-1 rounded-full">
                        <Gauge className="h-3 w-3" /> {p.ntrp}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="flex items-center gap-1.5 text-sm text-ink-soft">
                      <MapPin className="h-4 w-4" /> {p.city}
                    </p>
                    {p.availability?.length > 0 && (
                      <p className="flex items-center gap-1.5 text-sm text-ink-soft mt-1.5">
                        <CalendarClock className="h-4 w-4" /> {p.availability.join(", ")}
                      </p>
                    )}
                    {p.bio && <p className="text-sm text-ink mt-3 leading-relaxed line-clamp-2">{p.bio}</p>}
                    <Link
                      to={`/chat/${matchId}`}
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-terracotta text-cream font-800 py-3 hover:bg-clay transition shadow"
                    >
                      <MessageCircle className="h-4 w-4" /> Message {p.name}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
