import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import pb from "../../lib/pocketbase";
import type { SubscriptionPlan } from "../../lib/types";
import AdminShell from "../../components/AdminShell";
import { Labeled, TextInput, TextArea } from "../../components/FormControls";

export default function AdminPlans() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    pb.collection("subscription_plans").getFullList<SubscriptionPlan>({ requestKey: null }).then(setPlans).finally(() => setLoading(false));
  }, []);

  const edit = (p: SubscriptionPlan) => setEditing({ ...p });

  const savePlan = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const updated = await pb.collection("subscription_plans").update<SubscriptionPlan>(editing.id, {
        name: editing.name,
        amount: editing.amount,
        currency: editing.currency,
        interval: editing.interval,
        description: editing.description,
        active: editing.active,
      });
      setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditing(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setBusy(false);
    }
  };

  const field = (key: keyof SubscriptionPlan, value: string | number | boolean) =>
    setEditing((prev) => prev ? { ...prev, [key]: value } : prev);

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10 max-w-2xl">
        <h1 className="font-display text-3xl font-600 mb-1">Subscription plans</h1>
        <p className="text-ink-soft mb-8">Manage the pricing coaches see when they subscribe.</p>

        {loading ? (
          <div className="h-48 rounded-3xl bg-sand animate-pulse" />
        ) : plans.length === 0 ? (
          <p className="text-ink-soft">No plans found.</p>
        ) : (
          <div className="space-y-4">
            {plans.map((p) => (
              <div key={p.id} className="bg-sand/50 rounded-3xl p-6">
                {editing?.id === p.id ? (
                  <div>
                    <Labeled label="Plan name"><TextInput value={editing.name} onChange={(e) => field("name", e.target.value)} /></Labeled>
                    <div className="grid grid-cols-3 gap-3">
                      <Labeled label="Amount (USD)"><TextInput type="number" min={1} value={String(editing.amount)} onChange={(e) => field("amount", Number(e.target.value))} /></Labeled>
                      <Labeled label="Currency"><TextInput value={editing.currency} onChange={(e) => field("currency", e.target.value)} /></Labeled>
                      <Labeled label="Interval">
                        <select value={editing.interval} onChange={(e) => field("interval", e.target.value)}
                          className="w-full px-4 py-3 rounded-2xl bg-cream border-2 border-sand text-sm font-500 focus:outline-none focus:border-terracotta">
                          <option value="month">Monthly</option>
                          <option value="year">Yearly</option>
                        </select>
                      </Labeled>
                    </div>
                    <Labeled label="Description"><TextArea rows={2} value={editing.description} onChange={(e) => field("description", e.target.value)} /></Labeled>
                    <div className="flex items-center gap-3 mb-4">
                      <button type="button" onClick={() => field("active", !editing.active)}
                        className={`relative h-6 w-11 rounded-full transition ${editing.active ? "bg-court-deep" : "bg-sand"}`}>
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all ${editing.active ? "left-5" : "left-0.5"}`} />
                      </button>
                      <span className="text-sm font-700">{editing.active ? "Active (shown to coaches)" : "Inactive"}</span>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={savePlan} disabled={busy}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-terracotta text-cream font-800 hover:bg-clay transition disabled:opacity-60">
                        <Save className="h-4 w-4" /> {busy ? "Saving…" : "Save changes"}
                      </button>
                      <button onClick={() => setEditing(null)} className="px-6 py-3 rounded-2xl border-2 border-sand text-ink-soft font-800 hover:border-terracotta transition">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-800 text-lg">{p.name}</h2>
                      <p className="text-3xl font-display font-600 text-terracotta mt-1">
                        ${p.amount}<span className="text-base text-ink-soft font-500">/{p.interval}</span>
                      </p>
                      <p className="text-sm text-ink-soft mt-2">{p.description}</p>
                      <span className={`inline-block mt-2 text-xs font-700 px-2.5 py-0.5 rounded-full ${p.active ? "bg-court/25 text-court-deep" : "bg-blush text-clay"}`}>
                        {p.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <button onClick={() => edit(p)} className="px-4 py-2 rounded-full text-sm font-800 bg-cream border-2 border-sand hover:border-terracotta text-terracotta transition">
                      Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {saved && <p className="mt-4 text-sm font-700 text-court-deep">Changes saved.</p>}
      </div>
    </AdminShell>
  );
}
