import { NavLink, useNavigate } from "react-router-dom";
import { Flame, Heart, User, LogOut, LayoutDashboard, BadgeCheck, UserCog } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../lib/auth";

const playerLinks = [
  { to: "/discover", label: "Discover", icon: Flame },
  { to: "/matches", label: "Matches", icon: Heart },
  { to: "/profile", label: "Profile", icon: User },
];

const coachLinks = [
  { to: "/coach", label: "Students", icon: LayoutDashboard },
  { to: "/coach/subscription", label: "Membership", icon: BadgeCheck },
  { to: "/coach/setup", label: "Profile", icon: UserCog },
];

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === "coach" ? coachLinks : playerLinks;
  const home = user?.role === "coach" ? "/coach" : "/discover";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <header className="hidden md:flex sticky top-0 z-30 items-center justify-between px-8 py-4 bg-cream/85 backdrop-blur border-b border-sand">
        <Logo to={home} />
        <nav className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/coach"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-full font-600 text-sm transition ${
                  isActive ? "bg-terracotta text-cream shadow" : "text-ink-soft hover:bg-blush hover:text-terracotta"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <button onClick={handleLogout} className="ml-2 flex items-center gap-2 px-4 py-2 rounded-full font-600 text-sm text-ink-soft hover:bg-blush hover:text-terracotta transition">
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </nav>
      </header>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex items-center justify-around bg-cream/95 backdrop-blur border-t border-sand px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/coach"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-4 py-1.5 rounded-2xl text-xs font-700 transition ${isActive ? "text-terracotta" : "text-ink-soft"}`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 px-4 py-1.5 rounded-2xl text-xs font-700 text-ink-soft">
          <LogOut className="h-5 w-5" />
          Exit
        </button>
      </nav>
    </>
  );
}
