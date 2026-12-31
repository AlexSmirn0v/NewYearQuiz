import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { Button, Modal, Rules } from "./ui";
import { Scoreboard } from "./Scoreboard";
import { Timeline } from "./Timeline";
import { burst } from "@/utils/confetti";
import { describePosition, describeSlot, type GameState, type Question } from "@/game";

/** Год, который «прокручивается» до правильного значения */
function YearCounter({ year, duration = 1500 }: { year: number; duration?: number }) {
  const [value, setValue] = useState(year - 160);

  useEffect(() => {
    const from = year - 160;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (year - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [year, duration]);

  return <>{value}</>;
}

export function CardDetails({ card }: { card: Question }) {
  return (
    <div>
      <div className="font-display text-6xl leading-none text-rose-600">{card.year}</div>
      <h3 className="mt-3 pr-8 text-lg font-bold leading-snug">{card.event}</h3>
      {card.answer && <p className="mt-3 leading-relaxed text-slate-600">{card.answer}</p>}
    </div>
  );
}

interface GameProps {
  game: GameState;
  onSelect: (slot: number) => void;
  onConfirm: () => void;
  onNext: () => void;
  onMenu: () => void;
}

export function Game({ game, onSelect, onConfirm, onNext, onMenu }: GameProps) {
  const { phase, players, timeline, current, round, totalRounds, turn, order, selected, result } = game;
  const [openCard, setOpenCard] = useState<Question | null>(null);
  const [rules, setRules] = useState(false);

  const isReveal = phase === "reveal" && result !== null;
  const multi = players.length > 1;
  const player = players[order[turn]];
  const isLastPlayer = turn === players.length - 1;
  const resultMode = result?.mode;

  useEffect(() => {
    if (!isReveal) return;
    const t = window.setTimeout(() => {
      if (resultMode === "correct") burst("big");
      else if (resultMode === "closest") burst("small");
    }, 800);
    return () => window.clearTimeout(t);
  }, [isReveal, round, resultMode]);

  const askExit = () => {
    if (window.confirm("Вернуться в меню? Текущая игра будет потеряна.")) onMenu();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-36 pt-14">
      {/* Шапка */}
      <header className="flex items-center justify-between gap-3">
        <Button variant="secondary" size="sm" onClick={askExit}>
          ← Меню
        </Button>
        <div className="font-display text-3xl leading-none text-festive sm:text-4xl">Хронограф</div>
        <Button variant="secondary" size="sm" onClick={() => setRules(true)}>
          ? <span className="hidden sm:inline">Правила</span>
        </Button>
      </header>

      {/* Прогресс */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-white/80">
          Событие {round} из {totalRounds}
        </div>
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: totalRounds }, (_, i) => {
            const n = i + 1;
            const done = n < round || (n === round && isReveal);
            const cur = n === round && !isReveal;
            return (
              <span
                key={n}
                className={cn(
                  "h-3 w-3 rounded-full transition-all duration-500",
                  done && "bg-amber-300 shadow-[0_0_10px_#fcd34d]",
                  cur && "scale-125 animate-pulse bg-white",
                  !done && !cur && "bg-white/25",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Табло */}
      <div className="mt-3">
        <Scoreboard game={game} />
      </div>

      {/* Событие */}
      <section
        key={round}
        className="relative mt-4 animate-pop overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 p-4 pt-6 shadow-2xl shadow-rose-950/50 sm:p-5 sm:pt-7"
      >
        <div className="candy absolute inset-x-0 top-0 h-2" />
        <div className="pointer-events-none absolute -right-6 -top-6 text-9xl opacity-15">🎁</div>
        <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/25 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest">
              🎁 Событие
            </span>
            <p className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl">{current.event}</p>
          </div>
          {isReveal ? (
            <div
              key={`year-${round}`}
              className="shrink-0 animate-pop rounded-2xl bg-white px-6 py-2 text-center text-rose-600 shadow-xl"
            >
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                Это было в
              </div>
              <div className="font-display text-5xl leading-none tabular-nums sm:text-6xl">
                <YearCounter year={current.year} />
              </div>
            </div>
          ) : (
            <div className="shrink-0 rounded-2xl border-2 border-dashed border-white/60 bg-white/15 px-6 py-2 text-center">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-white/80">
                Какой год?
              </div>
              <div className="font-display text-5xl leading-none sm:text-6xl">????</div>
            </div>
          )}
        </div>
      </section>

      {/* Чей ход */}
      {!isReveal && (
        <div
          key={`turn-${round}-${turn}`}
          className="mt-3 flex animate-rise items-center gap-3 rounded-2xl px-4 py-2 shadow-lg"
          style={{ background: `linear-gradient(90deg, ${player.color}, ${player.color}55)` }}
        >
          <span className="animate-wiggle text-3xl">{player.emoji}</span>
          <div className="min-w-0 flex-1">
            <div className="text-base font-extrabold leading-tight sm:text-lg">
              {multi ? `${player.name}, ваш ход!` : "Ваш ход!"}
            </div>
            <div className="text-xs text-white/90 sm:text-sm">
              Нажмите на «+» между карточками — туда, где событие стоит по хронологии.
            </div>
          </div>
          {multi && (
            <span className="shrink-0 rounded-full bg-black/25 px-3 py-1 text-xs font-bold">
              Ответ {turn + 1} из {order.length}
            </span>
          )}
        </div>
      )}

      {/* Лента */}
      <div className="mt-4">
        <Timeline
          cards={timeline}
          mode={isReveal ? "view" : "pick"}
          selected={selected}
          onSelect={onSelect}
          onOpen={setOpenCard}
          newIndex={isReveal ? result.insertedAt : null}
          picker={player}
        />
      </div>

      {/* Результаты раунда */}
      {isReveal && (
        <section className="mt-7 grid gap-5 lg:grid-cols-5">
          <div
            className="animate-rise rounded-3xl bg-white p-5 text-slate-800 shadow-xl lg:col-span-3 sm:p-6"
            style={{ animationDelay: "0.4s" }}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-rose-500">
              📜 Правильный ответ — {current.year}
            </div>
            <p className="mt-3 text-base leading-relaxed sm:text-lg">
              {current.answer || "Подробности об этом событии скоро появятся."}
            </p>
          </div>

          <div
            className="animate-rise rounded-3xl border border-white/25 bg-white/15 p-5 backdrop-blur-md lg:col-span-2"
            style={{ animationDelay: "0.55s" }}
          >
            <ResultHeadline game={game} />
            <ul className="mt-4 space-y-2">
              {result.rows.map((row, i) => {
                const p = players[i];
                return (
                  <li
                    key={p.id}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl p-2.5",
                      row.correct
                        ? "bg-emerald-400/30"
                        : row.awarded
                          ? "bg-amber-300/30"
                          : "bg-white/10",
                    )}
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl"
                      style={{ background: p.color }}
                    >
                      {p.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{p.name}</div>
                      <div className="text-xs text-white/80">
                        Ответ: {describePosition(row.after, row.before)}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-xs font-extrabold",
                        row.correct
                          ? "bg-emerald-300 text-emerald-950"
                          : row.awarded
                            ? "bg-amber-300 text-amber-950"
                            : "bg-rose-950/50 text-rose-200",
                      )}
                    >
                      {row.correct ? "✓ Верно +1" : row.awarded ? "★ Ближе всех +1" : "✗ Мимо"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Нижняя панель действий */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/20 bg-night px-4 py-3 shadow-[0_-10px_30px_rgba(10,5,50,0.45)]">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 sm:flex-row sm:gap-4">
          {isReveal ? (
            <>
              <p className="text-center text-sm font-semibold text-white/90 sm:text-left">
                ✨ Карточка добавлена на ленту.
                <span className="hidden sm:inline"> Нажмите на любую, чтобы узнать подробности.</span>
              </p>
              <Button
                variant="success"
                size="lg"
                onClick={onNext}
                className="w-full shrink-0 whitespace-nowrap sm:w-auto"
              >
                {round >= totalRounds ? "🏆 Показать итоги" : "Следующее событие ▶"}
              </Button>
            </>
          ) : (
            <>
              <p className="text-center text-sm font-semibold text-white/90 sm:text-left">
                {selected === null ? (
                  "👆 Выберите место на ленте"
                ) : (
                  <>
                    Ваш выбор:{" "}
                    <b className="text-amber-200">{describeSlot(timeline, selected)}</b>
                  </>
                )}
              </p>
              <Button
                size="lg"
                onClick={onConfirm}
                disabled={selected === null}
                className="w-full shrink-0 whitespace-nowrap sm:w-auto"
              >
                {isLastPlayer ? "🎆 Показать год" : "✔ Ответить и передать ход"}
              </Button>
            </>
          )}
        </div>
      </div>

      {openCard && (
        <Modal label={`Событие ${openCard.year}`} onClose={() => setOpenCard(null)}>
          <CardDetails card={openCard} />
        </Modal>
      )}
      {rules && (
        <Modal label="Правила игры" onClose={() => setRules(false)}>
          <Rules />
        </Modal>
      )}
    </div>
  );
}

function ResultHeadline({ game }: { game: GameState }) {
  const { result, players } = game;
  if (!result) return null;
  const names = (pick: (i: number) => boolean) =>
    players
      .filter((_, i) => pick(i))
      .map((p) => p.name)
      .join(", ");
  const multi = players.length > 1;

  if (result.mode === "correct") {
    return (
      <div>
        <div className="text-xl font-extrabold">🎉 Верно!</div>
        <div className="mt-1 text-sm text-white/90">
          {multi
            ? `Угадали: ${names((i) => result.rows[i].correct)} — по +1 баллу.`
            : "Вы поставили карточку правильно — +1 балл."}
        </div>
      </div>
    );
  }
  if (result.mode === "closest") {
    return (
      <div>
        <div className="text-xl font-extrabold">🤔 Никто не угадал</div>
        <div className="mt-1 text-sm text-white/90">
          Ближе всех: <b className="text-amber-200">{names((i) => result.rows[i].closest)}</b> — получает +1 балл.
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="text-xl font-extrabold">😅 Баллов нет</div>
      <div className="mt-1 text-sm text-white/90">{result.note}</div>
    </div>
  );
}
