import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Check, GraduationCap } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import { NTRP_LEVELS, PLAY_STYLES, AVAILABILITY, GOALS } from "../lib/types";
import type { Player } from "../lib/types";
import { getPhoto } from "../lib/photo";
import NavBar from "../components/NavBar";
import { Chips, Labeled, TextInput, TextArea } from "../components/FormControls";

export default function Profile() {
  const { user, refresh } = useAuth();
  const me = user!;

  const [name, setName] = useState(me.name ?? "");
  const [city, setCity] = useState(me.city ?? "");
  const [country, setCountry] = useState(me.country ?? "");
  const [ntrp, setNtrp] = useState<string[]>(me.ntrp ? [me.ntrp] : ["3.0"]);
  const [playStyle, setPlayStyle] = useState<string[]>(me.playStyle ?? []);
  const [availability, setAvailability] = useState<string[]>(me.availability ?? []);
  const [goal, setGoal] = useState<string[]>(me.goal ? [me.goal] : ["Both"]);
  const [matchPreference, setMatchPreference] = useState<string[]>([me.matchPreference ?? "opposite"]);
  const [bio, setBio] = useState(me.bio ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [coach, setCoach] = useState<Player | null>(null);

  useEffect(() => {
    if (me.coach) {
      pb.collection("users").getOne<Player>(me.coach, { requestKey: null }).then(setCoach).catch(() => setCoach(null));
    }
  }, [me.coach]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      const data = new FormData();
      data.set("name", name.trim());
      data.set("city", city.trim());
      data.set("country", country.trim());
      data.set("ntrp", ntrp[0] ?? "3.0");
      playStyle.forEach((p) => data.append("playStyle", p));
      availability.forEach((a) => data.append("availability", a));
      data.set("goal", goal[0] ?? "Both");
      data.set("matchPreference", matchPreference[0] ?? "opposite");
      data.set("bio", bio.trim());
      if (file) data.set("avatar", file);
      await pb.collection("users").update(me.id, data);
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setBusy(false);
    }
  };

  const currentPhoto = preview || getPhoto(me);

  return (
    <div className="min-h-screen bg-cream pb-24 md:pb-10">
      <NavBar />
      <main className="max-w-lg mx-auto px-6 pt-6">
        <h1 className="font-display text-3xl md:text-4xl font-600">Your profile</h1>
        <p className="text-ink-soft mb-8">Keep it fresh so the right players find you.</p>

        <form onSubmit={submit}>
          <div className="flex justify-center mb-8">
            <label className="relative cursor-pointer group">
              <div className="h-32 w-32 rounded-full overflow-hidden bg-blush grid place-items-center border-4 border-cream shadow-lg">
                {currentPhoto ? (
                  <img src={currentPhoto} alt="You" className="h-full w-full object-cover" />
                ) : (
                  <Camera className="h-9 w-9 text-terracotta/70" />
                )}
              </div>
              <span className="absolute -bottom-1 -right-1 grid place-items-center h-10 w-10 rounded-full bg-terracotta text-cream shadow-md group-hover:bg-clay transition">
                <Camera className="h-5 w-5" />
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>

          {coach && (
            <Link to={`/coaches/${coach.id}`} className="flex items-center gap-3 rounded-2xl bg-court/25 p-3 mb-6 hover:bg-court/35 transition">
              <span className="grid place-items-center h-10 w-10 rounded-full bg-court-deep text-cream shrink-0"><GraduationCap className="h-5 w-5" /></span>
              <span className="flex-1">
                <span className="block text-xs font-700 text-court-deep uppercase tracking-wide">Coached by</span>
                <span className="block font-800">{coach.name}</span>
              </span>
              <span className="text-sm font-800 text-terracotta">View</span>
            </Link>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Labeled label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Labeled>
            <Labeled label="City"><TextInput value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} /></Labeled>
          </div>
          <Labeled label="Country"><TextInput value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. United States" maxLength={100} /></Labeled>

          <Labeled label="Your level" hint="NTRP rating">
            <Chips options={NTRP_LEVELS} value={ntrp} onChange={setNtrp} />
          </Labeled>
          <Labeled label="How you like to play" hint="pick any">
            <Chips options={PLAY_STYLES} value={playStyle} onChange={setPlayStyle} multi />
          </Labeled>
          <Labeled label="When you play" hint="pick any">
            <Chips options={AVAILABILITY} value={availability} onChange={setAvailability} multi />
          </Labeled>
          <Labeled label="What you're after">
            <Chips options={GOALS} value={goal} onChange={setGoal} />
          </Labeled>
          <Labeled label="Who you want to match with">
            <Chips
              options={["Opposite gender", "Same gender", "Any gender"]}
              value={matchPreference.map((v) => v === "opposite" ? "Opposite gender" : v === "same" ? "Same gender" : "Any gender")}
              onChange={(labels) => setMatchPreference(labels.map((l) => l === "Opposite gender" ? "opposite" : l === "Same gender" ? "same" : "any"))}
            />
          </Labeled>
          <Labeled label="About you">
            <TextArea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} />
          </Labeled>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-terracotta text-cream font-800 py-4 hover:bg-clay transition shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saved ? <><Check className="h-5 w-5" /> Saved!</> : busy ? "Saving\u2026" : "Save changes"}
          </button>
        </form>
      </main>
    </div>
  );
}
