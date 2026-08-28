import { Link } from "react-router-dom";
import { Heart, MapPin, Gauge, CalendarClock, ArrowRight } from "lucide-react";
import Logo from "../components/Logo";

const steps = [
  { icon: Gauge, title: "Match your level", text: "We line you up with players near your NTRP so every rally is worth it." },
  { icon: MapPin, title: "Right in your area", text: "Discover partners in your city so you're on court, not stuck in traffic." },
  { icon: CalendarClock, title: "When you actually play", text: "Weekday mornings or weekend sets \u2014 find people who share your schedule." },
  { icon: Heart, title: "See where it goes", text: "Great chemistry on court has a way of spilling into the after-match coffee." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="flex items-center justify-between px-6 md:px-10 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="px-4 py-2 rounded-full font-700 text-sm text-ink-soft hover:text-terracotta transition">
            Log in
          </Link>
          <Link to="/signup" className="px-5 py-2 rounded-full font-700 text-sm bg-terracotta text-cream hover:bg-clay transition shadow">
            Join free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 md:px-10 pt-8 md:pt-14 pb-16 max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-14 items-center">
        <div>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-court/40 text-court-deep font-700 text-sm mb-6">
            <span className="h-2 w-2 rounded-full bg-court-deep" /> Your game. Your match. Your way.
          </span>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-600 leading-[0.98] tracking-tight">
            Find your <span className="text-terracotta">hitting partner.</span> Maybe more.
          </h1>
          <p className="mt-6 text-lg text-ink-soft max-w-md leading-relaxed">
            LearnMatchupandPlay pairs you with trained players who match your level, your country, city and your calendar — whether you're looking for opposite-gender, same-gender, or any hitting partner.
            Rally hard, laugh often, and see where the game takes you.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/signup" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-800 bg-terracotta text-cream hover:bg-clay transition shadow-lg">
              Start matching <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/login" className="inline-flex items-center px-7 py-3.5 rounded-full font-800 bg-blush text-terracotta hover:bg-sand transition">
              I have an account
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 bg-court/30 rounded-[2.5rem] rotate-3" />
          <img
            src="/generated_6cb8cecd.webp"
            alt="Two tennis players shaking hands over the net after a friendly match"
            className="relative rounded-[2.25rem] shadow-2xl object-cover w-full aspect-[16/12]"
          />
          <div className="absolute -bottom-5 -left-5 bg-cream rounded-2xl shadow-xl px-5 py-3 flex items-center gap-3 rotate-[-4deg]">
            <span className="grid place-items-center h-10 w-10 rounded-full bg-terracotta text-cream">
              <Heart className="h-5 w-5 fill-cream" />
            </span>
            <div className="leading-tight">
              <p className="font-800 text-sm">It's a match!</p>
              <p className="text-xs text-ink-soft">Book a court together</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 md:px-10 py-16 bg-sand/60">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-600 text-center">How LearnMatchupandPlay works</h2>
          <p className="text-center text-ink-soft mt-3 max-w-xl mx-auto">
            No endless scrolling. Just the players who actually fit your game.
          </p>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-cream rounded-3xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition">
                <span className="grid place-items-center h-12 w-12 rounded-2xl bg-court/40 text-court-deep mb-4">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="font-800 text-lg">{title}</h3>
                <p className="text-sm text-ink-soft mt-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-10 py-20">
        <div className="max-w-4xl mx-auto text-center bg-terracotta text-cream rounded-[2.5rem] px-8 py-14 shadow-xl">
          <h2 className="font-display text-4xl md:text-5xl font-600 leading-tight">
            Your next great rally is one swipe away.
          </h2>
          <p className="mt-4 text-cream/85 max-w-md mx-auto">
            Free to join. Real players, real courts, real chemistry.
          </p>
          <Link to="/signup" className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full font-800 bg-cream text-terracotta hover:bg-court hover:text-ink transition shadow-lg">
            Create your profile <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="px-6 md:px-10 pb-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-4 justify-between bg-sand/60 rounded-3xl px-8 py-6">
          <div>
            <h3 className="font-800 text-lg">Are you a coach?</h3>
            <p className="text-sm text-ink-soft mt-1">Vouch for your students, build a professional profile, and get discovered by every player you coach.</p>
          </div>
          <Link to="/signup" className="shrink-0 inline-flex px-6 py-3 rounded-full font-800 bg-ink text-cream hover:bg-ink-soft transition">
            Join as a coach
          </Link>
        </div>
      </section>

      <footer className="px-6 md:px-10 py-10 text-center text-sm text-ink-soft border-t border-sand">
        <Logo />
        <p className="mt-3">Made for people who'd rather be on court.</p>
      </footer>
    </div>
  );
}
