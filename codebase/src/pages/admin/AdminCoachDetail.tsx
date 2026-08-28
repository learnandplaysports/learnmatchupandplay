import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Camera, Save, Trash2 } from "lucide-react";
import pb from "../../lib/pocketbase";
import type { Player } from "../../lib/types";
import { AVAILABILITY } from "../../lib/types";
import { getPhoto } from "../../lib/photo";
import AdminShell from "../../components/AdminShell";
import { Chips, Labeled, TextInput, TextArea } from "../../components/FormControls";

export default function AdminCoachDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [coach, setCoach] = useState<Player | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [headline, setHeadline] = useState("");
  const [credentials, setCredentials] = useState("");
  const [rate, setRate] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [subscriptionActive, setSubscriptionActive] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) return;
    pb.collection("users").getOne<Player>(id!, { requestKey: null }).then((c) => {
      setCoach(c);
      setName(c.name ?? "");
      setEmail(c.email ?? "");
      setCity(c.city ?? "");
      setCountry(c.country ?? "");
      setHeadline(c.headline ?? "");
      setCredentials(c.credentials ?? "");
      setRate(c.rate ? String(c.rate) : "");
      setAvailability(c.availability ?? []);
      setBio(c.bio ?? "");
      setSubscriptionActive(c.subscriptionActive ?? false);
    }).finally(() => setLoading(false));
  }, [id, isNew]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim()) { setError("Name and email are required."); return; }
    if (isNew && password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setBusy(true);
    try {
      const data = new FormData();
      data.set("name", name.trim());
      data.set("email", email.trim());
      if (password) { data.set("password", password); data.set("passwordConfirm", password); }
      data.set("city", city.trim());
      data.set("country", country.trim());
      data.set("headline", headline.trim());
      data.set("credentials", credentials.trim());
      if (rate) data.set("rate", rate);
      availability.forEach((a) => data.append("availability", a));
      data.set("bio", bio.trim());
      data.set("subscriptionActive", String(subscriptionActive));
      data.set("role", "coach");
      data.set("onboarded", "true");
      if (file) data.set("avatar", file);

      if (isNew) {
        await pb.collection("users").create(data);
        navigate("/admin/coaches");
      } else {
        await pb.collection("users").update(id!, data);
        navigate("/admin/coaches");
      }
    } catch (err) {
      setError("Save failed. Check all fields and try again.");
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  const deleteCoach = async () => {
    if (!confirm(`Delete ${coach?.name || "this coach"}? This cannot be undone.`)) return;
    await pb.collection("users").delete(id!);
    navigate("/admin/coaches");
  };

  if (loading) return <AdminShell><div className="p-10 h-96 grid place-items-center"><div className="h-12 w-12 rounded-full bg-sand animate-pulse" /></div></AdminShell>;

  const photo = preview || (coach ? getPhoto(coach) : "");

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10 max-w-2xl">
        <button onClick={() => navigate("/admin/coaches")} className="flex items-center gap-2 text-sm font-700 text-ink-soft hover:text-terracotta mb-6 transition">
          <ArrowLeft className="h-4 w-4" /> Coaches
        </button>
        <h1 className="font-display text-3xl font-600 mb-6">{isNew ? "Add coach" : "Edit coach"}</h1>

        <form onSubmit={save}>
          <div className="flex justify-center mb-8">
            <label className="relative cursor-pointer group">
              <div className="h-28 w-28 rounded-full overflow-hidden bg-blush grid place-items-center border-4 border-cream shadow-lg">
                {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <Camera className="h-8 w-8 text-terracotta/70" />}
              </div>
              <span className="absolute -bottom-1 -right-1 grid place-items-center h-9 w-9 rounded-full bg-terracotta text-cream shadow-md"><Camera className="h-4 w-4" /></span>
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>

          <Labeled label="Full name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sofia Marin" /></Labeled>
          <div className="grid grid-cols-2 gap-4">
            <Labeled label="Email"><TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="coach@example.com" /></Labeled>
            <Labeled label={isNew ? "Password" : "New password"} hint={isNew ? "" : "leave blank to keep current"}>
              <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isNew ? "Min 8 chars" : "Unchanged"} />
            </Labeled>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Labeled label="City"><TextInput value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Austin" /></Labeled>
            <Labeled label="Country"><TextInput value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. United States" /></Labeled>
          </div>
          <Labeled label="Headline"><TextInput value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. USPTA Elite Coach" maxLength={120} /></Labeled>
          <Labeled label="Credentials"><TextArea rows={3} value={credentials} onChange={(e) => setCredentials(e.target.value)} placeholder="Certifications, years coaching..." maxLength={400} /></Labeled>
          <Labeled label="Hourly rate (USD)"><TextInput type="number" min={0} value={rate} onChange={(e) => setRate(e.target.value)} placeholder="e.g. 65" /></Labeled>
          <Labeled label="Availability"><Chips options={AVAILABILITY} value={availability} onChange={setAvailability} multi /></Labeled>
          <Labeled label="Bio"><TextArea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} /></Labeled>

          <div className="flex items-center gap-3 mb-6 p-4 bg-sand/60 rounded-2xl">
            <button
              type="button"
              onClick={() => setSubscriptionActive((v) => !v)}
              className={`relative h-6 w-11 rounded-full transition ${subscriptionActive ? "bg-court-deep" : "bg-sand"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all ${subscriptionActive ? "left-5" : "left-0.5"}`} />
            </button>
            <span className="text-sm font-700">Subscription active {subscriptionActive ? "(coach can approve students)" : "(coach cannot approve students)"}</span>
          </div>

          {error && <p className="text-sm text-terracotta font-600 mb-4">{error}</p>}

          <div className="flex gap-3">
            <button type="submit" disabled={busy} className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-terracotta text-cream font-800 py-3.5 hover:bg-clay transition disabled:opacity-60">
              <Save className="h-4 w-4" /> {busy ? "Saving…" : "Save coach"}
            </button>
            {!isNew && (
              <button type="button" onClick={deleteCoach} className="inline-flex items-center gap-2 px-5 rounded-2xl border-2 border-sand text-clay font-800 hover:border-clay transition">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </AdminShell>
  );
}
