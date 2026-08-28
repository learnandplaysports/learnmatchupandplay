import { Link } from "react-router-dom";
import Logo from "../components/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="px-6 md:px-10 py-5"><Logo to="/" /></div>
      <div className="flex-1 grid place-items-center px-6 text-center">
        <div>
          <p className="font-display text-7xl md:text-8xl font-700 text-terracotta">Out</p>
          <h1 className="font-display text-3xl font-600 mt-2">This ball landed out of bounds</h1>
          <p className="text-ink-soft mt-3 max-w-sm mx-auto">
            The page you're looking for isn't here. Let's get you back in the game.
          </p>
          <Link to="/" className="mt-7 inline-flex px-7 py-3.5 rounded-full bg-terracotta text-cream font-800 hover:bg-clay transition shadow-lg">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
