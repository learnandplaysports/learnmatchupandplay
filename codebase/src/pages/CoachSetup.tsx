import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import { AVAILABILITY } from "../lib/types";
import Logo from "../components/Logo";
import { Chips, Labeled, TextInput, TextArea } from "../components/FormControls";

export default function CoachSetup() {
  const { user, refresh } = useAuth();
  const me = user!;
  const navigate = useNavigate();

  const [name, setName] = useState(me.name ?? "");
  const [city, setCity] = useState(me.city ?? "");
  const [country, setCountry] = useState(me.country ?? "");
  const [headline, setHeadline] = useState(me.headline ?? "");
  const [credentials, setCredentials] = useState(me.credentials ?? "");
  const [rate, setRate] = useState(me.rate ? String(me.rate) : "");
  const [availability, setAvailability] = useState<string[]>(me.availability ?? []);
  const [bio, setBio] = useState(me.bio ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !city.trim() || !headline.trim() || !credentials.trim()) {
      setError("Add your name, city, headline and credentials so players can trust you.");
      return;
    }
    setBusy(true);
    try {
      const data = new FormData();
      data.set("name", name.trim());
      data.set("city", city.trim());
      data.set("country", country.trim());
      data.set("headline", headline.trim());
      data.set("credentials", credentials.trim());
      if (rate) data.set("rate", rate);
      availability.forEach((a) => data.append("availability", a));
      data.set("bio", bio.trim());
      data.set("onboarded", "true");
      if (file) data.set("avatar", file);
      await pb.collection("users").update(me.id, data);
      await refresh();
      navigate("/coach");
    } catch {
      setError("Couldn't save your profile. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="px-6 md:px-10 py-5"><Logo to="/" /></div>
      <div className="max-w-lg mx-auto px-6 pb-16">
        <h1 className="font-display text-4xl font-600">Your coaching profile</h1>
        <p className="text-ink-soft mt-2 mb-8">Players will see this before choosing you as their coach.</p>

        <form onSubmit={submit}>
          <div className="flex justify-center mb-8">
            <label className="relative cursor-pointer group">
              <div className="h-32 w-32 rounded-full overflow-hidden bg-blush grid place-items-center border-4 border-cream shadow-lg">
                {preview ? <img src={preview} alt="You" className="h-full w-full object-cover" /> : <Camera className="h-9 w-9 text-terracotta/70" />}
              </div>
              <span className="absolute -bottom-1 -right-1 grid place-items-center h-10 w-10 rounded-full bg-terracotta text-cream shadow-md group-hover:bg-clay transition">
                <Camera className="h-5 w-5" />
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Labeled label="Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Labeled>
            <Labeled label="City"><TextInput value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Austin" maxLength={80} /></Labeled>
          </div>
          <Labeled label="Country"><TextInput value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. United States" maxLength={100} /></Labeled>
          <Labeled label="Headline" hint="your one-line pitch">
            <TextInput value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. USPTA Elite Performance Coach" maxLength={120} />
          </Labeled>
          <Labeled label="Credentials & experience">
            <TextArea rows={3} value={credentials} onChange={(e) => setCredentials(e.target.value)} placeholder="Certifications, years coaching, specialties." maxLength={400} />
          </Labeled>
          <Labeled label="Hourly rate" hint="optional, USD">
            <TextInput type="number" min={0} value={rate} onChange={(e) => setRate(e.target.value)} placeholder="e.g. 60" />
          </Labeled>
          <Labeled label="Lesson availability" hint="pick any"><Chips options={AVAILABILITY} value={availability} onChange={setAvailability} multi /></Labeled>
          <Labeled label="About your coaching">
            <TextArea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your philosophy and what a lesson with you feels like." maxLength={500} />
          </Labeled>

          {error && <p className="text-sm text-terracotta font-600 mb-4">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-2xl bg-terracotta text-cream font-800 py-4 hover:bg-clay transition shadow-lg disabled:opacity-60">
            {busy ? "Saving\u2026" : "Save & continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
