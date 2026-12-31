import { useEffect, useState } from "react";
import { Backdrop, Garland, Snow } from "@/components/Decor";
import { Setup } from "@/components/Setup";
import { Game } from "@/components/Game";
import { Final } from "@/components/Final";
import {
  buildPlayerConfigs,
  confirmGuess,
  loadGame,
  loadSetup,
  nextRound,
  saveGame,
  saveSetup,
  selectSlot,
  startGame,
  type GameState,
  type SetupState,
} from "@/game";

export default function App() {
  const [setup, setSetup] = useState<SetupState>(loadSetup);
  const [game, setGame] = useState<GameState | null>(loadGame);

  useEffect(() => saveSetup(setup), [setup]);

  // Прогресс игры сохраняется при каждом изменении и восстанавливается после перезагрузки
  useEffect(() => saveGame(game), [game]);

  // При смене экрана / раунда / игрока возвращаемся к началу страницы
  const scrollKey = game ? `${game.phase}-${game.round}-${game.turn}` : "setup";
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [scrollKey]);

  const start = () => setGame(startGame(buildPlayerConfigs(setup), setup.rounds));

  // «Сыграть ещё раз» — с теми же игроками и тем же числом событий
  const replay = () =>
    setGame((g) =>
      g
        ? startGame(
            g.players.map(({ name, emoji, color }) => ({ name, emoji, color })),
            g.totalRounds,
          )
        : g,
    );

  return (
    <div className="relative min-h-screen overflow-x-hidden font-sans text-white">
      <Backdrop />
      <Snow />
      <Garland />
      <main className="relative z-10">
        {!game ? (
          <Setup setup={setup} onChange={setSetup} onStart={start} />
        ) : game.phase === "final" ? (
          <Final game={game} onReplay={replay} onMenu={() => setGame(null)} />
        ) : (
          <Game
            game={game}
            onSelect={(slot) => setGame((g) => (g ? selectSlot(g, slot) : g))}
            onConfirm={() => setGame((g) => (g ? confirmGuess(g) : g))}
            onNext={() => setGame((g) => (g ? nextRound(g) : g))}
            onMenu={() => setGame(null)}
          />
        )}
      </main>
    </div>
  );
}
