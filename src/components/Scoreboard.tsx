import { cn } from "@/utils/cn";
import type { GameState } from "@/game";

function pluralScore(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "балл";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "балла";
  return "баллов";
}

export function Scoreboard({ game }: { game: GameState }) {
  const { players, phase, turn, order, guesses, result } = game;
  const multi = players.length > 1;
  const compact = players.length > 5;

  return (
    <div
      className={cn(
        "flex flex-wrap items-stretch justify-center",
        compact ? "gap-1.5 sm:gap-2" : "gap-2 sm:gap-3",
      )}
    >
      {players.map((p, i) => {
        const active = phase === "play" && i === order[turn] && multi;
        const answered = phase === "play" && guesses[i] !== null;
        const gained = phase === "reveal" && result?.rows[i]?.awarded;
        return (
          <div
            key={p.id}
            className={cn(
              "relative flex items-center rounded-2xl border transition-all duration-300",
              compact ? "gap-1.5 px-2 py-1" : "gap-2 px-2.5 py-1.5 sm:gap-3 sm:px-3",
              active
                ? "scale-105 border-amber-300 bg-white/30 shadow-[0_0_24px_rgba(252,211,77,0.65)]"
                : "border-white/20 bg-white/10",
              answered && "opacity-70",
            )}
          >
            <span
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full shadow-inner",
                compact ? "h-7 w-7 text-base" : "h-9 w-9 text-xl sm:h-10 sm:w-10 sm:text-2xl",
                active && "animate-wiggle",
              )}
              style={{ background: p.color }}
            >
              {p.emoji}
            </span>
            <span className="min-w-0 leading-tight">
              <span
                className={cn(
                  "block truncate font-semibold text-white/90",
                  compact ? "max-w-[64px] text-[11px] sm:max-w-[90px] sm:text-xs" : "max-w-[88px] text-xs sm:max-w-[120px] sm:text-sm",
                )}
              >
                {p.name}
              </span>
              <span
                className={cn(
                  "block font-extrabold tabular-nums",
                  compact ? "text-base" : "text-lg sm:text-xl",
                )}
              >
                {p.score}
                <span className="ml-1 text-[11px] font-semibold text-white/60">
                  {pluralScore(p.score)}
                </span>
              </span>
            </span>
            {phase === "play" && multi && (
              <span
                title="Очередь ответа в этом раунде"
                className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-indigo-900 shadow"
              >
                {order.indexOf(i) + 1}
              </span>
            )}
            {answered && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-xs font-black text-emerald-950">
                ✓
              </span>
            )}
            {gained && (
              <span
                key={`${game.round}-${p.id}`}
                className="pointer-events-none absolute -top-2 right-1 animate-score text-xl font-black text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
              >
                +1
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
