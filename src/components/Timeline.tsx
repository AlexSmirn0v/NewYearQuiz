import { Fragment, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";
import type { Player, Question } from "@/game";

const HEADERS = [
  "from-rose-500 to-red-600",
  "from-emerald-500 to-green-700",
  "from-sky-500 to-indigo-600",
  "from-amber-400 to-orange-500",
];

export function EventTile({
  card,
  isNew,
  onOpen,
  innerRef,
  className,
}: {
  card: Question;
  isNew?: boolean;
  onOpen?: (card: Question) => void;
  innerRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}) {
  const header = HEADERS[card.event.length % HEADERS.length];
  return (
    <div
      ref={innerRef}
      className={cn(
        "relative z-10 flex w-44 shrink-0 flex-col sm:w-52",
        isNew && "animate-card-drop",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onOpen?.(card)}
        aria-label={`${card.year}: ${card.event}. Нажмите, чтобы узнать подробнее`}
        className={cn(
          "group flex flex-1 cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left text-slate-800 shadow-xl shadow-indigo-950/40 transition duration-200 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300",
          isNew && "ring-4 ring-amber-300 shadow-[0_0_44px_rgba(251,191,36,0.85)]",
        )}
      >
        <div
          className={cn(
            "bg-gradient-to-br px-3 py-2 text-center font-display text-3xl leading-9 text-white",
            header,
          )}
        >
          {card.year}
        </div>
        <div className="flex-1 p-3 text-[13px] font-medium leading-snug">{card.event}</div>
        <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 transition group-hover:text-rose-500">
          Подробнее ›
        </div>
      </button>
      {isNew && (
        <span className="absolute -right-2 -top-3 z-20 animate-pop rounded-full bg-amber-300 px-2.5 py-0.5 text-xs font-extrabold text-amber-950 shadow-lg">
          НОВАЯ ✨
        </span>
      )}
    </div>
  );
}

interface TimelineProps {
  cards: Question[];
  mode: "pick" | "view";
  selected?: number | null;
  onSelect?: (slot: number) => void;
  onOpen?: (card: Question) => void;
  /** Индекс только что добавленной карточки */
  newIndex?: number | null;
  picker?: Player;
}

export function Timeline({
  cards,
  mode,
  selected = null,
  onSelect,
  onOpen,
  newIndex = null,
  picker,
}: TimelineProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const selectedEl = useRef<HTMLButtonElement | null>(null);
  const newEl = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selected !== null) {
      selectedEl.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [selected]);

  useEffect(() => {
    if (newIndex === null) return;
    const t = window.setTimeout(() => {
      newEl.current?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }, 250);
    return () => window.clearTimeout(t);
  }, [newIndex, cards.length]);

  const scrollBy = (dir: number) =>
    scroller.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  const slot = (index: number) => {
    if (mode !== "pick") return <div className="w-4 shrink-0 sm:w-6" aria-hidden />;
    const active = selected === index;
    const left = index > 0 ? cards[index - 1].year : null;
    const right = index < cards.length ? cards[index].year : null;
    const label =
      left !== null && right !== null
        ? `Поставить между ${left} и ${right}`
        : left === null
          ? `Поставить раньше ${right}`
          : `Поставить позже ${left}`;
    return (
      <button
        type="button"
        ref={(el) => {
          if (active) selectedEl.current = el;
        }}
        onClick={() => onSelect?.(index)}
        aria-label={label}
        aria-pressed={active}
        className={cn(
          "group relative z-10 mx-1 flex shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300",
          active
            ? "w-36 border-solid border-amber-300 bg-amber-300/25 shadow-[0_0_30px_rgba(252,211,77,0.55)] sm:w-44"
            : "w-12 border-dashed border-white/60 bg-white/10 hover:w-16 hover:border-amber-300 hover:bg-amber-300/20",
        )}
      >
        {active ? (
          <div className="flex animate-pop flex-col items-center gap-1 px-2 text-center">
            <span className="text-4xl animate-bounce-soft">{picker?.emoji ?? "🎁"}</span>
            <span className="font-display text-3xl text-amber-200">????</span>
            <span className="text-xs font-bold leading-tight text-white">Вот сюда!</span>
          </div>
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-2xl font-black leading-none text-rose-600 shadow transition group-hover:scale-125 group-hover:bg-amber-300">
            +
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="relative">
      <div className="mb-2 flex items-center justify-between px-1 text-xs font-bold uppercase tracking-widest text-white/80">
        <span>◀ раньше</span>
        <span className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Прокрутить ленту влево"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-base transition hover:bg-white/35"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Прокрутить ленту вправо"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-base transition hover:bg-white/35"
          >
            ›
          </button>
        </span>
        <span>позже ▶</span>
      </div>

      <div
        ref={scroller}
        className="thin-scroll overflow-x-auto rounded-3xl border border-white/20 bg-white/10 px-3 pb-5 pt-5 backdrop-blur-sm"
      >
        <div className="relative mx-auto flex w-max min-w-full items-stretch justify-center">
          {/* Гирлянда-лента, на которую «нанизаны» карточки */}
          <div className="absolute inset-x-0 top-[26px] h-1.5 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400 opacity-90 shadow-[0_0_14px_rgba(252,211,77,0.8)]" />
          {cards.map((card, i) => (
            <Fragment key={card.id}>
              {slot(i)}
              <EventTile
                card={card}
                isNew={newIndex === i}
                onOpen={onOpen}
                innerRef={newIndex === i ? (el) => (newEl.current = el) : undefined}
              />
            </Fragment>
          ))}
          {slot(cards.length)}
        </div>
      </div>
    </div>
  );
}
