import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import { NTRP_LEVELS, PLAY_STYLES, AVAILABILITY, GOALS } from "../lib/types";
import type { Player } from "../lib/types";
import { getPhoto } from "../lib/photo";
import Logo from "../components/Logo";
import { Chips, Labeled, TextInput, TextArea } from "../components/FormControls";

export default function Onboarding() {
  const { user, refresh } = useAuth();
  const me = user!;
  const navigate = useNavigate();

  const [coaches, setCoaches] = useState<Player[]>([]);
  const [name, setName] = useState(me.name ?? "");
  const [gender, setGender] = useState<string[]>(me.gender ? [me.gender] : []);
  const [birthdate, setBirthdate] = useState(me.birthdate ? me.birthdate.slice(0, 10) : "");
  const [city, setCity] = useState(me.city ?? "");
  const [country, setCountry] = useState(me.country ?? "");
  const [ntrp, setNtrp] = useState<string[]>(me.ntrp ? [me.ntrp] : ["3.0"]);
  const [playStyle, setPlayStyle] = useState<string[]>(me.playStyle ?? []);
  const [availability, setAvailability] = useState<string[]>(me.availability ?? []);
  const [goal, setGoal] = useState<string[]>(me.goal ? [me.goal] : ["Both"]);
  const [matchPreference, setMatchPreference] = useState<string[]>([me.matchPreference ?? "opposite"]);
  const [bio, setBio] = useState(me.bio ?? "");
  const [coach, setCoach] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    pb.collection("users")
      .getFullList<Player>({
        filter: pb.filter("role = 'coach' && subscriptionActive = true && onboarded = true"),
        sort: "name",
        requestKey: null,
      })
      .then(setCoaches);
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || gender.length === 0 || !birthdate || !city.trim() || playStyle.length === 0 || availability.length === 0) {
      setError("Fill in your name, gender, birthday, city, play style and availability so we can match you well.");
      return;
    }
    if (!coach) {
      setError("Choose the coach you've taken a lesson from \u2014 they'll approve your profile.");
      return;
    }
    setBusy(true);
    try {
      const data = new FormData();
      data.set("name", name.trim());
      data.set("gender", gender[0]);
      data.set("birthdate", `${birthdate} 00:00:00.000Z`);
      data.set("city", city.trim());
      data.set("country", country.trim());
      data.set("ntrp", ntrp[0] ?? "3.0");
      playStyle.forEach((p) => data.append("playStyle", p));
      availability.forEach((a) => data.append("availability", a));
      data.set("goal", goal[0] ?? "Both");
      data.set("matchPreference", matchPreference[0] ?? "opposite");
      data.set("bio", bio.trim());
      data.set("coach", coach);
      data.set("status", "pending");
      data.set("onboarded", "true");
      if (file) data.set("avatar", file);
      await pb.collection("users").update(me.id, data);
      await refresh();
      navigate("/pending");
    } catch {
      setError("Couldn't save your profile. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="px-6 md:px-10 py-5"><Logo to="/" /></div>
      <div className="max-w-lg mx-auto px-6 pb-16">
        <h1 className="font-display text-4xl font-600">Build your profile</h1>
        <p className="text-ink-soft mt-2 mb-8">This is what other players see. Make it you.</p>

        <form onSubmit={submit}>
          <div className="flex justify-center mb-8">
            <label className="relative cursor-pointer group">
              <div className="h-32 w-32 rounded-full overflow-hidden bg-blush grid place-items-center border-4 border-cream shadow-lg">
                {preview ? <img src={preview} alt="Your profile" className="h-full w-full object-cover" /> : <Camera className="h-9 w-9 text-terracotta/70" />}
              </div>
              <span className="absolute -bottom-1 -right-1 grid place-items-center h-10 w-10 rounded-full bg-terracotta text-cream shadow-md group-hover:bg-clay transition">
                <Camera className="h-5 w-5" />
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>

          <Labeled label="Your name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="First name" maxLength={80} /></Labeled>
          <Labeled label="I am a" hint="you'll be matched with the opposite">
            <Chips options={["woman", "man"]} value={gender} onChange={setGender} />
          </Labeled>
          <div className="grid grid-cols-2 gap-4">
            <Labeled label="Birthday"><TextInput type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} max={new Date().toISOString().slice(0, 10)} /></Labeled>
            <Labeled label="City"><TextInput value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Austin" maxLength={80} /></Labeled>
          </div>
          <Labeled label="Country"><TextInput value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. United States" maxLength={100} /></Labeled>
          <Labeled label="Your level" hint="NTRP rating"><Chips options={NTRP_LEVELS} value={ntrp} onChange={setNtrp} /></Labeled>
          <Labeled label="How you like to play" hint="pick any"><Chips options={PLAY_STYLES} value={playStyle} onChange={setPlayStyle} multi /></Labeled>
          <Labeled label="When you play" hint="pick any"><Chips options={AVAILABILITY} value={availability} onChange={setAvailability} multi /></Labeled>
          <Labeled label="What you're after"><Chips options={GOALS} value={goal} onChange={setGoal} /></Labeled>
          <Labeled label="Who you want to match with">
            <Chips
              options={["Opposite gender", "Same gender", "Any gender"]}
              value={matchPreference.map((v) => v === "opposite" ? "Opposite gender" : v === "same" ? "Same gender" : "Any gender")}
              onChange={(labels) => setMatchPreference(labels.map((l) => l === "Opposite gender" ? "opposite" : l === "Same gender" ? "same" : "any"))}
            />
          </Labeled>
          <Labeled label="About you" hint="a line or two">
            <TextArea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your game, your vibe, what a great match looks like to you." maxLength={500} />
          </Labeled>

          <Labeled label="Your coach" hint="who can vouch you've taken a lesson">
            {coaches.length === 0 ? (
              <p className="text-sm text-ink-soft bg-sand/60 rounded-2xl p-4">
                No coaches are active on LearnMatchupandPlay yet. Check back soon, or ask your coach to join.
              </p>
            ) : (
              <div className="space-y-2.5">
                {coaches.map((c) => {
                  const active = coach === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setCoach(c.id)}
                      className={`w-full flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                        active ? "border-terracotta bg-cream shadow" : "border-sand bg-cream/50 hover:border-terracotta/50"
                      }`}
                    >
                      <img src={getPhoto(c)} alt={c.name} className="h-12 w-12 rounded-full object-cover" />
                      <span className="flex-1">
                        <span className="block font-800">{c.name}</span>
                        <span className="block text-xs text-ink-soft">{c.headline}</span>
                      </span>
                      {active && <span className="grid place-items-center h-6 w-6 rounded-full bg-terracotta text-cream"><Check className="h-4 w-4" /></span>}
                    </button>
                  );
                })}
              </div>
            )}
          </Labeled>

          {error && <p className="text-sm text-terracotta font-600 mb-4">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-2xl bg-terracotta text-cream font-800 py-4 hover:bg-clay transition shadow-lg disabled:opacity-60">
            {busy ? "Saving\u2026" : "Submit for approval"}
          </button>
        </form>
      </div>
    </div>
  );
}
