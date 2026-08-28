import { forwardRef, useImperativeHandle } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { MapPin, Gauge, GraduationCap } from "lucide-react";
import type { Player } from "../lib/types";
import { ageFromBirthdate } from "../lib/types";
import { getPhoto } from "../lib/photo";

export interface SwipeCardHandle {
  swipe: (liked: boolean) => void;
}

interface Props {
  player: Player;
  active: boolean;
  onSwipe: (liked: boolean) => void;
}

const SwipeCard = forwardRef<SwipeCardHandle, Props>(({ player, active, onSwipe }, ref) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [40, 160], [0, 1]);
  const nopeOpacity = useTransform(x, [-160, -40], [1, 0]);
  const age = ageFromBirthdate(player.birthdate);

  const fling = (liked: boolean) => {
    animate(x, liked ? 700 : -700, { duration: 0.35 });
    setTimeout(() => onSwipe(liked), 180);
  };

  useImperativeHandle(ref, () => ({ swipe: fling }));

  const handleDragEnd = () => {
    const val = x.get();
    if (val > 130) fling(true);
    else if (val < -130) fling(false);
    else animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
  };

  return (
    <motion.div
      className="absolute inset-0"
      style={active ? { x, rotate } : undefined}
      drag={active ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      whileTap={active ? { cursor: "grabbing" } : undefined}
    >
      <div className="relative h-full w-full rounded-card overflow-hidden shadow-2xl bg-ink select-none">
        <img
          src={getPhoto(player)}
          alt={player.name}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />

        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute top-8 left-6 rotate-[-12deg] border-4 border-court rounded-2xl px-4 py-1.5"
        >
          <span className="font-display text-3xl font-700 text-court">RALLY</span>
        </motion.div>
        <motion.div
          style={{ opacity: nopeOpacity }}
          className="absolute top-8 right-6 rotate-[12deg] border-4 border-cream rounded-2xl px-4 py-1.5"
        >
          <span className="font-display text-3xl font-700 text-cream">PASS</span>
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-3xl font-600 leading-none">
              {player.name}{age ? <span className="font-500">, {age}</span> : null}
            </h2>
            <span className="shrink-0 flex items-center gap-1 bg-court text-ink font-800 text-sm px-3 py-1 rounded-full">
              <Gauge className="h-3.5 w-3.5" /> {player.ntrp}
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-cream/85 text-sm mt-2">
            <MapPin className="h-4 w-4" /> {player.city}{player.country ? `, ${player.country}` : ""}
          </p>
          {player.expand?.coach && (
            <p className="flex items-center gap-1.5 text-court text-sm font-700 mt-1">
              <GraduationCap className="h-4 w-4" /> Coached by {player.expand.coach.name}
            </p>
          )}
          {player.bio && <p className="text-cream/90 text-sm mt-3 leading-relaxed line-clamp-3">{player.bio}</p>}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {player.playStyle?.map((p) => (
              <span key={p} className="text-xs font-700 bg-cream/15 backdrop-blur px-3 py-1 rounded-full">{p}</span>
            ))}
            {player.availability?.map((a) => (
              <span key={a} className="text-xs font-700 bg-court/25 text-court px-3 py-1 rounded-full">{a}</span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

SwipeCard.displayName = "SwipeCard";
export default SwipeCard;
