import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Users, BadgeCheck, Clock, ArrowRight } from "lucide-react";
import pb from "../../lib/pocketbase";
import AdminShell from "../../components/AdminShell";

interface Stats {
  totalCoaches: number;
  activeCoaches: number;
  totalPlayers: number;
  pendingPlayers: number;
  approvedPlayers: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    (async () => {
      const [coaches, activeCoaches, players, pending, approved] = await Promise.all([
        pb.collection("users").getList(1, 1, { filter: "role = 'coach'", skipTotal: false, requestKey: null }),
        pb.collection("users").getList(1, 1, { filter: "role = 'coach' && subscriptionActive = true", skipTotal: false, requestKey: null }),
        pb.collection("users").getList(1, 1, { filter: "role = 'player'", skipTotal: false, requestKey: null }),
        pb.collection("users").getList(1, 1, { filter: "role = 'player' && status = 'pending'", skipTotal: false, requestKey: null }),
        pb.collection("users").getList(1, 1, { filter: "role = 'player' && status = 'approved'", skipTotal: false, requestKey: null }),
      ]);
      setStats({
        totalCoaches: coaches.totalItems,
        activeCoaches: activeCoaches.totalItems,
        totalPlayers: players.totalItems,
        pendingPlayers: pending.totalItems,
        approvedPlayers: approved.totalItems,
      });
    })();
  }, []);

  const cards = stats ? [
    { icon: GraduationCap, label: "Total coaches", value: stats.totalCoaches, sub: `${stats.activeCoaches} subscribed`, to: "/admin/coaches", color: "bg-terracotta" },
    { icon: Users, label: "Total players", value: stats.totalPlayers, sub: `${stats.approvedPlayers} approved`, to: "/admin/players", color: "bg-court-deep" },
    { icon: BadgeCheck, label: "Active subscriptions", value: stats.activeCoaches, sub: "coaches subscribed", to: "/admin/plans", color: "bg-clay" },
    { icon: Clock, label: "Pending approvals", value: stats.pendingPlayers, sub: "players awaiting coach", to: "/admin/players", color: "bg-ink" },
  ] : [];

  return (
    <AdminShell>
      <div className="p-6 md:p-10 pb-28 md:pb-10">
        <h1 className="font-display text-3xl md:text-4xl font-600 mb-1">Dashboard</h1>
        <p className="text-ink-soft mb-8">Overview of LearnMatchupandPlay.</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats === null ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 rounded-3xl bg-sand animate-pulse" />
            ))
          ) : (
            cards.map(({ icon: Icon, label, value, sub, to, color }) => (
              <Link key={label} to={to} className="bg-sand/50 hover:bg-sand rounded-3xl p-5 flex flex-col gap-3 transition group">
                <span className={`grid place-items-center h-11 w-11 rounded-2xl ${color} text-cream`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-3xl font-800">{value}</p>
                  <p className="text-sm font-700 mt-0.5">{label}</p>
                  <p className="text-xs text-ink-soft mt-0.5">{sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-soft group-hover:text-terracotta transition ml-auto" />
              </Link>
            ))
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <QuickLink to="/admin/coaches/new" label="Add a coach" desc="Create a coach profile manually." icon={<GraduationCap className="h-5 w-5" />} />
          <QuickLink to="/admin/plans" label="Edit subscription plans" desc="Adjust pricing for coach memberships." icon={<BadgeCheck className="h-5 w-5" />} />
        </div>
      </div>
    </AdminShell>
  );
}

function QuickLink({ to, label, desc, icon }: { to: string; label: string; desc: string; icon: React.ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-4 bg-sand/50 hover:bg-sand rounded-3xl p-5 transition group">
      <span className="grid place-items-center h-11 w-11 rounded-2xl bg-terracotta text-cream shrink-0">{icon}</span>
      <span className="flex-1">
        <span className="block font-800">{label}</span>
        <span className="block text-sm text-ink-soft">{desc}</span>
      </span>
      <ArrowRight className="h-4 w-4 text-ink-soft group-hover:text-terracotta transition" />
    </Link>
  );
}
