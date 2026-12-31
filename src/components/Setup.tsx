import { useState } from "react";
import { cn } from "@/utils/cn";
import { Button, Modal, Rules } from "./ui";
import { Ornaments } from "./Decor";
import {
  MAX_PLAYERS,
  PLAYER_STYLES,
  QUESTIONS,
  maxRounds,
  roundOptions,
  type SetupState,
} from "@/game";

function roundLabel(n: number): { title: string; hint: string } {
  if (n === maxRounds() && n > 10) return { title: "Марафон", hint: "все события" };
  if (n >= 10) return { title: "Классика", hint: "около 15 минут" };
  return { title: "Быстрая", hint: "около 7 минут" };
}

export function Setup({
  setup,
  onChange,
  onStart,
}: {
  setup: SetupState;
  onChange: (next: SetupState) => void;
  onStart: () => void;
}) {
  const [rules, setRules] = useState(false);
  const options = roundOptions();
  const canStart = QUESTIONS.length >= 2;

  const setName = (i: number, value: string) => {
    const names = [...setup.names];
    names[i] = value.slice(0, 16);
    onChange({ ...setup, names });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 sm:pt-20">
      {/* Заголовок */}
      <header className="relative px-2 py-10 text-center sm:py-14">
        <Ornaments />
        <p className="relative animate-rise text-sm font-bold uppercase tracking-[0.35em] text-amber-200 sm:text-base">
          ✦ Новогодняя игра ✦
        </p>
        <div className="relative mt-2 animate-pop">
          <h1 className="animate-shine bg-[length:200%_auto] pb-2 font-display text-6xl leading-tight text-festive sm:text-8xl">
            Хронограф
          </h1>
        </div>
        <p
          className="relative mx-auto mt-3 max-w-xl animate-rise text-base text-white/90 sm:text-xl"
          style={{ animationDelay: "0.2s" }}
        >
          Расставьте праздничные события в правильном порядке на ленте времени и узнайте, когда это
          было на самом деле!
        </p>
      </header>

      {/* Настройки */}
      <section
        className="animate-rise rounded-[2rem] border border-white/25 bg-white/15 p-5 shadow-2xl shadow-indigo-950/40 backdrop-blur-xl sm:p-8"
        style={{ animationDelay: "0.3s" }}
      >
        {/* Количество игроков */}
        <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
          <span className="text-2xl">👥</span> Сколько игроков?
        </h2>
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {Array.from({ length: MAX_PLAYERS }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange({ ...setup, count: n })}
              aria-pressed={setup.count === n}
              className={cn(
                "aspect-square cursor-pointer rounded-2xl text-xl font-extrabold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70",
                setup.count === n
                  ? "scale-110 bg-gradient-to-br from-amber-300 to-rose-500 text-rose-950 shadow-lg shadow-rose-950/40"
                  : "bg-white/15 text-white hover:scale-105 hover:bg-white/30",
              )}
            >
              {n}
            </button>
          ))}
        </div>

        {/* Имена */}
        <h2 className="mt-7 flex items-center gap-2 text-lg font-bold sm:text-xl">
          <span className="text-2xl">✏️</span> {setup.count === 1 ? "Как вас зовут?" : "Имена игроков"}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: setup.count }, (_, i) => (
            <label
              key={i}
              className="flex animate-pop items-center gap-3 rounded-2xl bg-white/10 p-2 pr-3 ring-1 ring-white/15 transition focus-within:ring-2 focus-within:ring-amber-300"
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl shadow-inner"
                style={{ background: PLAYER_STYLES[i].color }}
              >
                {PLAYER_STYLES[i].emoji}
              </span>
              <input
                value={setup.names[i]}
                onChange={(e) => setName(i, e.target.value)}
                placeholder={`Игрок ${i + 1}`}
                maxLength={16}
                aria-label={`Имя игрока ${i + 1}`}
                className="w-full min-w-0 bg-transparent py-2 text-base font-semibold text-white outline-none placeholder:text-white/50"
              />
            </label>
          ))}
        </div>

        {/* Длительность */}
        <h2 className="mt-7 flex items-center gap-2 text-lg font-bold sm:text-xl">
          <span className="text-2xl">⏱️</span> Сколько событий?
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {options.map((n) => {
            const l = roundLabel(n);
            const active = setup.rounds === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...setup, rounds: n })}
                aria-pressed={active}
                className={cn(
                  "cursor-pointer rounded-2xl px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70",
                  active
                    ? "scale-[1.03] bg-gradient-to-br from-emerald-300 to-teal-400 text-emerald-950 shadow-lg shadow-emerald-950/30"
                    : "bg-white/15 hover:scale-[1.02] hover:bg-white/25",
                )}
              >
                <span className="block text-2xl font-extrabold">{n}</span>
                <span className="block text-sm font-bold">{l.title}</span>
                <span className={cn("block text-xs", active ? "text-emerald-900" : "text-white/70")}>
                  {l.hint}
                </span>
              </button>
            );
          })}
        </div>

        {/* Старт */}
        <div className="mt-9 flex flex-col items-center gap-3">
          <Button size="lg" className="animate-glow w-full sm:w-auto sm:min-w-72" onClick={onStart} disabled={!canStart}>
            🎁 Начать игру
          </Button>
          {!canStart && (
            <p className="text-sm text-amber-200">
              В файле questions.json должно быть минимум 2 события.
            </p>
          )}
          <button
            type="button"
            onClick={() => setRules(true)}
            className="cursor-pointer text-sm font-semibold text-white/80 underline decoration-dotted underline-offset-4 transition hover:text-amber-200"
          >
            Как играть и как считаются баллы?
          </button>
        </div>
      </section>

      {/* Мини-инструкция */}
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: "🎁", t: "Событие", d: "Появляется новогоднее событие без даты" },
          { icon: "📍", t: "Место на ленте", d: "Каждый выбирает, где оно по хронологии" },
          { icon: "🏆", t: "Баллы", d: "+1 за верный ответ или за самый близкий" },
        ].map((s, i) => (
          <div
            key={i}
            className="animate-rise rounded-2xl border border-white/20 bg-white/10 p-4 text-center backdrop-blur"
            style={{ animationDelay: `${0.5 + i * 0.12}s` }}
          >
            <div className="text-4xl animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
              {s.icon}
            </div>
            <div className="mt-1 font-bold">{s.t}</div>
            <div className="text-sm text-white/75">{s.d}</div>
          </div>
        ))}
      </section>

      <footer className="mt-10 text-center text-sm text-white/70">
        С Новым годом! 🎆 Пусть год будет счастливым и хронологически точным.
      </footer>

      {rules && (
        <Modal label="Правила игры" onClose={() => setRules(false)}>
          <Rules />
        </Modal>
      )}
    </div>
  );
}
