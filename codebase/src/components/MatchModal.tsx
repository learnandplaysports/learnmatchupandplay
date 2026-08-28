import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import type { Player } from "../lib/types";
import { getPhoto } from "../lib/photo";

interface Props {
  me: Player;
  other: Player;
  onClose: () => void;
}

export default function MatchModal({ me, other, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-6 bg-ink/70 backdrop-blur-sm">
      <div className="w-full max-w-sm text-center animate-bounce-in">
        <p className="font-display text-5xl font-700 text-court drop-shadow">Game on!</p>
        <p className="text-cream/90 mt-2 mb-8 font-600">
          You and {other.name} both want to rally.
        </p>

        <div className="flex items-center justify-center -space-x-6 mb-8">
          {[me, other].map((p, i) => (
            <img
              key={i}
              src={getPhoto(p)}
              alt={p.name}
              className="h-28 w-28 rounded-full object-cover border-4 border-cream shadow-xl"
            />
          ))}
          <span className="absolute grid place-items-center h-14 w-14 rounded-full bg-terracotta text-cream shadow-lg z-10">
            <Heart className="h-7 w-7 fill-cream" />
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to="/matches"
            className="w-full rounded-2xl bg-court text-ink font-800 py-3.5 hover:brightness-105 transition shadow-lg"
          >
            See your matches
          </Link>
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-cream/15 text-cream font-700 py-3 hover:bg-cream/25 transition"
          >
            Keep swiping
          </button>
        </div>
      </div>
    </div>
  );
}
