import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, GraduationCap, Users, BadgeCheck, LogOut } from "lucide-react";
import { useAuth } from "../lib/auth";
import Logo from "./Logo";

const links = [
  { to: "/admin", end: true, icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/coaches", end: false, icon: GraduationCap, label: "Coaches" },
  { to: "/admin/players", end: false, icon: Users, label: "Players" },
  { to: "/admin/plans", end: false, icon: BadgeCheck, label: "Plans" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-sand bg-cream/90 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-sand">
          <Logo to="/admin" />
          <span className="mt-2 inline-block text-xs font-800 tracking-widest uppercase text-terracotta bg-blush px-2 py-0.5 rounded-full">Admin</span>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map(({ to, end, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl font-700 text-sm transition ${
                  isActive ? "bg-terracotta text-cream shadow-sm" : "text-ink-soft hover:bg-blush hover:text-terracotta"
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-6 py-4 text-sm font-700 text-ink-soft hover:text-terracotta border-t border-sand transition"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-sand bg-cream sticky top-0 z-20">
        <Logo to="/admin" />
        <span className="text-xs font-800 tracking-widest uppercase text-terracotta bg-blush px-2 py-0.5 rounded-full">Admin</span>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 flex items-center justify-around bg-cream/95 backdrop-blur border-t border-sand px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-20">
        {links.map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 text-xs font-700 ${isActive ? "text-terracotta" : "text-ink-soft"}`
            }
          >
            <Icon className="h-5 w-5" />{label}
          </NavLink>
        ))}
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 px-3 py-1 text-xs font-700 text-ink-soft">
          <LogOut className="h-5 w-5" />Exit
        </button>
      </nav>
    </div>
  );
}
