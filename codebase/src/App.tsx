import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { homePath } from "./lib/nav";
import type { JSX } from "react";
import type { Player } from "./lib/types";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Pending from "./pages/Pending";
import Discover from "./pages/Discover";
import Matches from "./pages/Matches";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import CoachSetup from "./pages/CoachSetup";
import CoachDashboard from "./pages/CoachDashboard";
import CoachProfile from "./pages/CoachProfile";
import Subscription from "./pages/Subscription";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCoaches from "./pages/admin/AdminCoaches";
import AdminCoachDetail from "./pages/admin/AdminCoachDetail";
import AdminPlayers from "./pages/admin/AdminPlayers";
import AdminPlayerDetail from "./pages/admin/AdminPlayerDetail";
import AdminPlans from "./pages/admin/AdminPlans";
import AdminSetup from "./pages/admin/AdminSetup";
import NotFound from "./pages/NotFound";

function Splash() {
  return (
    <div className="min-h-screen grid place-items-center bg-cream">
      <div className="h-14 w-14 rounded-full bg-court animate-float shadow-lg" />
    </div>
  );
}

function Gate({ check, children }: { check: (u: Player) => boolean; children: JSX.Element }) {
  const { user, loading, enriching } = useAuth();
  if (loading || enriching) return <Splash />;
  if (!user) return <Navigate to="/login" replace />;
  if (!check(user)) return <Navigate to={homePath(user)} replace />;
  return children;
}

function PublicOnly({ children }: { children: JSX.Element }) {
  const { user, loading, enriching } = useAuth();
  if (loading || enriching) return <Splash />;
  if (user) return <Navigate to={homePath(user)} replace />;
  return children;
}

const isApprovedPlayer = (u: Player) => u.role === "player" && u.onboarded && u.status === "approved";
const isPlayer = (u: Player) => u.role === "player";
const isCoach = (u: Player) => u.role === "coach";
const isAdmin = (u: Player) => u.isAdmin === true;

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />

      {/* Player flow */}
      <Route path="/onboarding" element={<Gate check={(u) => u.role === "player" && !u.onboarded}><Onboarding /></Gate>} />
      <Route path="/pending" element={<Gate check={(u) => u.role === "player" && u.onboarded && u.status !== "approved"}><Pending /></Gate>} />
      <Route path="/discover" element={<Gate check={isApprovedPlayer}><Discover /></Gate>} />
      <Route path="/matches" element={<Gate check={isApprovedPlayer}><Matches /></Gate>} />
      <Route path="/chat/:matchId" element={<Gate check={isApprovedPlayer}><Chat /></Gate>} />
      <Route path="/profile" element={<Gate check={(u) => isPlayer(u) && u.onboarded}><Profile /></Gate>} />

      {/* Coach flow */}
      <Route path="/coach/setup" element={<Gate check={isCoach}><CoachSetup /></Gate>} />
      <Route path="/coach" element={<Gate check={(u) => isCoach(u) && u.onboarded}><CoachDashboard /></Gate>} />
      <Route path="/coach/subscription" element={<Gate check={(u) => isCoach(u) && u.onboarded}><Subscription /></Gate>} />

      {/* Shared */}
      <Route path="/coaches/:id" element={<Gate check={() => true}><CoachProfile /></Gate>} />

      {/* Admin */}
      <Route path="/admin/setup" element={<Gate check={() => true}><AdminSetup /></Gate>} />
      <Route path="/admin" element={<Gate check={isAdmin}><AdminDashboard /></Gate>} />
      <Route path="/admin/coaches" element={<Gate check={isAdmin}><AdminCoaches /></Gate>} />
      <Route path="/admin/coaches/:id" element={<Gate check={isAdmin}><AdminCoachDetail /></Gate>} />
      <Route path="/admin/players" element={<Gate check={isAdmin}><AdminPlayers /></Gate>} />
      <Route path="/admin/players/:id" element={<Gate check={isAdmin}><AdminPlayerDetail /></Gate>} />
      <Route path="/admin/plans" element={<Gate check={isAdmin}><AdminPlans /></Gate>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
