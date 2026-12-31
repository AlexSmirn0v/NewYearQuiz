import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { Button, Modal } from "./ui";
import { EventTile } from "./Timeline";
import { CardDetails } from "./Game";
import { finale } from "@/utils/confetti";
import { rankPlayers, type GameState, type Question } from "@/game";

const MEDALS = ["🥇", "🥈", "🥉"];

function verdict(score: number, total: number) {
  const ratio = total ? score / total : 0;
  if (ratio >= 0.9) return "Вы — настоящий хронограф! Время подчиняется вам ⏳";
  if (ratio >= 0.6) return "Отличный результат! Новогодняя история у вас в кармане 🎄";
  if (ratio >= 0.3) return "Неплохо! Ещё одна партия — и вы станете экспертом 🎁";
  return "Это только разогрев — попробуйте ещё раз! ❄️";
}

export function Final({
  game,
  onReplay,
  onMenu,
}: {
  game: GameState;
  onReplay: () => void;
  onMenu: () => void;
}) {
  const [openCard, setOpenCard] = useState<Question | null>(null);
  const ranked = rankPlayers(game.players);
  const multi = game.players.length > 1;
  const topScore = ranked[0].player.score;
  const winners = ranked.filter((r) => r.player.score === topScore);
  const total = game.totalRounds;

  useEffect(() => finale(4200), []);

  const podium = ranked.slice(0, Math.min(3, ranked.length));
  // порядок на пьедестале: 2-е место, 1-е, 3-е
  const podiumOrder = podium.length >= 3 ? [1, 0, 2] : podium.length === 2 ? [1, 0] : [0];
  const heights = ["h-44", "h-32", "h-24"];
  const rest = ranked.slice(3);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-16 sm:pt-20">
      <header className="text-center">
        <div className="animate-bounce-soft text-7xl sm:text-8xl">🏆</div>
        <h1 className="mt-2 animate-pop font-display text-5xl text-festive sm:text-7xl">
          Игра окончена!
        </h1>
        {multi ? (
          <p className="mt-3 animate-rise text-xl font-bold sm:text-2xl">
            {winners.length === 1 ? (
              <>
                Победитель — <span className="text-amber-300">{winners[0].player.name}</span>{" "}
                {winners[0].player.emoji}
              </>
            ) : (
              <>
                Ничья! Победители:{" "}
                <span className="text-amber-300">{winners.map((w) => w.player.name).join(", ")}</span>
              </>
            )}
          </p>
        ) : (
          <p className="mt-3 animate-rise text-lg font-semibold sm:text-xl">
            {verdict(topScore, total)}
          </p>
        )}
      </header>

      {/* Пьедестал / результат */}
      {multi ? (
        <section className="mt-10">
          <div className="flex items-end justify-center gap-2 sm:gap-5">
            {podiumOrder.map((idx) => {
              const { player, rank } = podium[idx];
              return (
                <div key={player.id} className="flex w-28 flex-col items-center sm:w-40">
                  <div
                    className="animate-bounce-soft text-5xl sm:text-6xl"
                    style={{ animationDelay: `${idx * 0.3}s` }}
                  >
                    {player.emoji}
                  </div>
                  <div className="mt-1 max-w-full truncate text-base font-extrabold sm:text-lg">
                    {player.name}
                  </div>
                  <div className="text-sm font-semibold text-amber-200">
                    {player.score} из {total}
                  </div>
                  <div
                    className={cn(
                      "mt-2 flex w-full origin-bottom animate-podium items-start justify-center rounded-t-2xl pt-3 text-4xl shadow-2xl",
                      heights[Math.min(rank - 1, 2)],
                    )}
                    style={{
                      background: `linear-gradient(180deg, ${player.color}, ${player.color}88)`,
                      animationDelay: `${0.3 + idx * 0.2}s`,
                    }}
                  >
                    {MEDALS[Math.min(rank - 1, 2)]}
                  </div>
                </div>
              );
            })}
          </div>

          {rest.length > 0 && (
            <ul className="mx-auto mt-5 max-w-xl space-y-2">
              {rest.map(({ player, rank }) => (
                <li
                  key={player.id}
                  className="flex animate-rise items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur"
                >
                  <span className="w-6 text-center font-extrabold text-white/70">{rank}</span>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xl"
                    style={{ background: player.color }}
                  >
                    {player.emoji}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-bold">{player.name}</span>
                  <span className="font-extrabold tabular-nums">{player.score}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="mx-auto mt-10 max-w-sm animate-pop rounded-3xl bg-white p-6 text-center text-slate-800 shadow-2xl">
          <div className="text-sm font-extrabold uppercase tracking-widest text-rose-500">
            Ваш результат
          </div>
          <div className="mt-1 font-display text-8xl leading-none text-rose-600">
            {topScore}
            <span className="text-4xl text-slate-400"> / {total}</span>
          </div>
        </section>
      )}

      {/* Итоговая лента */}
      <section className="mt-12">
        <h2 className="text-center font-display text-4xl text-amber-200">Лента событий</h2>
        <p className="mt-1 text-center text-sm text-white/80">
          Вся история, которую вы собрали вместе. Нажмите на карточку, чтобы вспомнить подробности.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {game.timeline.map((card, i) => (
            <div
              key={card.id}
              className="animate-rise"
              style={{ animationDelay: `${Math.min(i, 12) * 0.06}s` }}
            >
              <EventTile card={card} onOpen={setOpenCard} />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button size="lg" onClick={onReplay} className="w-full animate-glow sm:w-auto">
          🔁 Сыграть ещё раз
        </Button>
        <Button size="lg" variant="secondary" onClick={onMenu} className="w-full sm:w-auto">
          ⚙️ Изменить игроков
        </Button>
      </div>

      {openCard && (
        <Modal label={`Событие ${openCard.year}`} onClose={() => setOpenCard(null)}>
          <CardDetails card={openCard} />
        </Modal>
      )}
    </div>
  );
}
