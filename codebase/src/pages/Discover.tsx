import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, X, SlidersHorizontal, RotateCcw } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Player } from "../lib/types";
import { NTRP_LEVELS, PLAY_STYLES, AVAILABILITY } from "../lib/types";
import NavBar from "../components/NavBar";
import SwipeCard, { type SwipeCardHandle } from "../components/SwipeCard";
import MatchModal from "../components/MatchModal";
import { Chips } from "../components/FormControls";

export default function Discover() {
  const { user } = useAuth();
  const me = user!;
  const [pool, setPool] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [matched, setMatched] = useState<Player | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [fNtrp, setFNtrp] = useState<string[]>([]);
  const [fStyle, setFStyle] = useState<string[]>([]);
  const [fAvail, setFAvail] = useState<string[]>([]);
  const [sameCity, setSameCity] = useState(false);
  const [sameCountry, setSameCountry] = useState(false);
  const cardRef = useRef<SwipeCardHandle>(null);

  const pref = me.matchPreference ?? "opposite";
  const targetGender =
    pref === "same" ? me.gender : pref === "any" ? null : me.gender === "woman" ? "man" : "woman";

  useEffect(() => {
    (async () => {
      setLoading(true);
      const baseFilter = "onboarded = true && status = 'approved' && role = 'player' && id != {:me}";
      const filterExpr = targetGender
        ? pb.filter(`gender = {:g} && ${baseFilter}`, { g: targetGender, me: me.id })
        : pb.filter(baseFilter, { me: me.id });
      const [candidates, swipes] = await Promise.all([
        pb.collection("users").getFullList<Player>({
          filter: filterExpr,
          expand: "coach",
          requestKey: null,
        }),
        pb.collection("swipes").getFullList({
          filter: pb.filter("swiper = {:me}", { me: me.id }),
          fields: "swiped",
          requestKey: null,
        }),
      ]);
      const seen = new Set(swipes.map((s) => (s as { swiped: string }).swiped));
      setPool(candidates.filter((c) => !seen.has(c.id)));
      setLoading(false);
    })();
  }, [me.id, targetGender]);

  const visible = useMemo(() => {
    return pool.filter((p) => {
      if (fNtrp.length && !fNtrp.includes(p.ntrp)) return false;
      if (fStyle.length && !fStyle.some((s) => p.playStyle?.includes(s))) return false;
      if (fAvail.length && !fAvail.some((a) => p.availability?.includes(a))) return false;
      if (sameCity && p.city?.trim().toLowerCase() !== me.city?.trim().toLowerCase()) return false;
      if (sameCountry && p.country?.trim().toLowerCase() !== me.country?.trim().toLowerCase()) return false;
      return true;
    });
  }, [pool, fNtrp, fStyle, fAvail, sameCity, sameCountry, me.city, me.country]);

  const decide = async (player: Player, liked: boolean) => {
    setPool((prev) => prev.filter((p) => p.id !== player.id));
    try {
      await pb.collection("swipes").create({ swiper: me.id, swiped: player.id, liked });
      if (!liked) return;
      let isMatch = false;
      try {
        await pb.collection("swipes").getFirstListItem(
          pb.filter("swiper = {:o} && swiped = {:me} && liked = true", { o: player.id, me: me.id }),
          { requestKey: null }
        );
        isMatch = true;
      } catch {
        // no reciprocal swipe yet; simulate likelihood for a lively demo
        isMatch = Math.random() < 0.65;
      }
      if (isMatch) {
        await pb.collection("matches").create({ userA: me.id, userB: player.id });
        setMatched(player);
      }
    } catch (err) {
      console.error("swipe failed", err);
    }
  };

  const resetFilters = () => {
    setFNtrp([]); setFStyle([]); setFAvail([]); setSameCity(false); setSameCountry(false);
  };

  const top = visible[0];
  const activeFilters = fNtrp.length + fStyle.length + fAvail.length + (sameCity ? 1 : 0) + (sameCountry ? 1 : 0);

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-10">
      <NavBar />
      <main className="max-w-md mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-3xl font-600">Discover</h1>
            <p className="text-ink-soft text-sm">Players ready to hit the court.</p>
          </div>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-blush text-terracotta font-700 text-sm hover:bg-sand transition"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
            {activeFilters > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 grid place-items-center text-xs rounded-full bg-terracotta text-cream">{activeFilters}</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="bg-sand/60 rounded-3xl p-5 mb-5 animate-pop">
            <FilterGroup label="Skill level"><Chips options={NTRP_LEVELS} value={fNtrp} onChange={setFNtrp} multi /></FilterGroup>
            <FilterGroup label="Play style"><Chips options={PLAY_STYLES} value={fStyle} onChange={setFStyle} multi /></FilterGroup>
            <FilterGroup label="Availability"><Chips options={AVAILABILITY} value={fAvail} onChange={setFAvail} multi /></FilterGroup>
            <button
              onClick={() => setSameCity((v) => !v)}
              className={`px-4 py-2 rounded-full text-sm font-700 border transition ${sameCity ? "bg-terracotta text-cream border-terracotta" : "bg-cream text-ink-soft border-sand hover:border-terracotta"}`}
            >
              Only in {me.city || "my city"}
            </button>
            <button
              onClick={() => setSameCountry((v) => !v)}
              className={`ml-2 px-4 py-2 rounded-full text-sm font-700 border transition ${sameCountry ? "bg-terracotta text-cream border-terracotta" : "bg-cream text-ink-soft border-sand hover:border-terracotta"}`}
            >
              Only in {me.country || "my country"}
            </button>
            {activeFilters > 0 && (
              <button onClick={resetFilters} className="ml-2 inline-flex items-center gap-1 text-sm font-700 text-terracotta hover:text-clay">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            )}
          </div>
        )}

        {/* Deck */}
        <div className="relative aspect-[3/4.2] w-full">
          {loading ? (
            <div className="absolute inset-0 rounded-card bg-sand animate-pulse" />
          ) : top ? (
            visible.slice(0, 2).reverse().map((p) => {
              const isTop = p.id === top.id;
              return (
                <div key={p.id} className={`absolute inset-0 ${isTop ? "" : "scale-[0.96] translate-y-3"} transition`}>
                  <SwipeCard
                    ref={isTop ? cardRef : undefined}
                    player={p}
                    active={isTop}
                    onSwipe={(liked) => decide(p, liked)}
                  />
                </div>
              );
            })
          ) : (
            <EmptyState hasFilters={activeFilters > 0} onReset={resetFilters} />
          )}
        </div>

        {/* Action buttons */}
        {!loading && top && (
          <div className="flex items-center justify-center gap-6 mt-6">
            <button
              aria-label="Pass"
              onClick={() => cardRef.current?.swipe(false)}
              className="grid place-items-center h-16 w-16 rounded-full bg-cream text-clay border-2 border-sand hover:border-clay hover:scale-105 transition shadow-lg"
            >
              <X className="h-7 w-7" />
            </button>
            <button
              aria-label="Rally"
              onClick={() => cardRef.current?.swipe(true)}
              className="grid place-items-center h-20 w-20 rounded-full bg-terracotta text-cream hover:bg-clay hover:scale-105 transition shadow-xl"
            >
              <Heart className="h-9 w-9 fill-cream" />
            </button>
          </div>
        )}
      </main>

      {matched && <MatchModal me={me} other={matched} onClose={() => setMatched(null)} />}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="text-sm font-800 mb-2">{label}</p>
      {children}
    </div>
  );
}

function EmptyState({ hasFilters, onReset }: { hasFilters: boolean; onReset: () => void }) {
  return (
    <div className="absolute inset-0 rounded-card bg-sand/60 grid place-items-center text-center p-8">
      <div>
        <div className="mx-auto h-16 w-16 rounded-full bg-court/40 grid place-items-center mb-4">
          <Heart className="h-8 w-8 text-court-deep" />
        </div>
        <h3 className="font-display text-2xl font-600">That's everyone for now</h3>
        <p className="text-ink-soft text-sm mt-2 max-w-xs mx-auto">
          {hasFilters ? "Try loosening your filters to see more players." : "Check back soon \u2014 new players join all the time."}
        </p>
        {hasFilters && (
          <button onClick={onReset} className="mt-5 px-5 py-2.5 rounded-full bg-terracotta text-cream font-700 hover:bg-clay transition">
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
