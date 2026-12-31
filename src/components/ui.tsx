import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "success";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 text-rose-950 shadow-lg shadow-rose-950/40 hover:scale-105 hover:brightness-110",
  secondary:
    "border border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25 hover:scale-105",
  success:
    "bg-gradient-to-r from-emerald-300 via-green-400 to-teal-400 text-emerald-950 shadow-lg shadow-emerald-950/40 hover:scale-105 hover:brightness-110",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg sm:text-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        sizes[size],
        className,
      )}
    />
  );
}

export function Modal({
  onClose,
  children,
  label,
}: {
  onClose: () => void;
  children: ReactNode;
  label: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-lg animate-pop overflow-y-auto rounded-3xl bg-white p-6 text-slate-800 shadow-2xl sm:p-8"
      >
        <div className="candy absolute inset-x-0 top-0 h-2" />
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-lg text-slate-500 transition hover:bg-rose-100 hover:text-rose-600"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

export function Rules() {
  const steps = [
    {
      icon: "🎁",
      title: "Читайте событие",
      text: "На экране появляется новогоднее событие — год его скрыт.",
    },
    {
      icon: "📍",
      title: "Ставьте на ленту",
      text: "По очереди выберите место между карточками, где событие должно быть по хронологии. Каждое следующее событие начинает следующий игрок по кругу.",
    },
    {
      icon: "🎆",
      title: "Узнайте год",
      text: "Показываем правильный год и рассказываем историю. Карточка попадает на общую ленту.",
    },
  ];
  return (
    <div>
      <h3 className="font-display text-3xl text-rose-600">Как играть</h3>
      <ul className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xl">
              {s.icon}
            </span>
            <span>
              <b className="block">{s.title}</b>
              <span className="text-sm text-slate-600">{s.text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
        <b>Баллы:</b>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Правильно поставили карточку — +1 балл.</li>
          <li>Если не угадал никто — балл получает тот, кто оказался ближе всех к верному месту.</li>
          <li>Побеждает тот, у кого больше баллов в конце игры.</li>
        </ul>
      </div>
    </div>
  );
}
