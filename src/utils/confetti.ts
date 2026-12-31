import confetti from "canvas-confetti";

const COLORS = ["#ff3b5c", "#ffd23f", "#2ee59d", "#3fa7ff", "#ff7bd5", "#ffffff"];

/** Разовый салют из конфетти */
export function burst(power: "small" | "big" = "big") {
  const big = power === "big";
  confetti({
    particleCount: big ? 130 : 60,
    spread: big ? 85 : 60,
    startVelocity: big ? 48 : 36,
    origin: { y: 0.35 },
    colors: COLORS,
    disableForReducedMotion: true,
  });
  if (big) {
    window.setTimeout(() => {
      confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.6 }, colors: COLORS, disableForReducedMotion: true });
      confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.6 }, colors: COLORS, disableForReducedMotion: true });
    }, 220);
  }
}

/** Продолжительный праздничный салют для финала. Возвращает функцию остановки. */
export function finale(durationMs = 4000) {
  const end = Date.now() + durationMs;
  let raf = 0;
  const frame = () => {
    confetti({ particleCount: 4, angle: 60, spread: 65, origin: { x: 0, y: 0.75 }, colors: COLORS, disableForReducedMotion: true });
    confetti({ particleCount: 4, angle: 120, spread: 65, origin: { x: 1, y: 0.75 }, colors: COLORS, disableForReducedMotion: true });
    if (Date.now() < end) raf = requestAnimationFrame(frame);
  };
  frame();
  return () => cancelAnimationFrame(raf);
}
