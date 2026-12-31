import rawQuestions from "../questions.json";

/* ------------------------------------------------------------------ */
/*  Вопросы — всегда берутся из questions.json в корне проекта         */
/* ------------------------------------------------------------------ */

export interface Question {
  id: number;
  event: string;
  year: number;
  answer: string;
}

function loadQuestions(): Question[] {
  const list: unknown[] = Array.isArray(rawQuestions) ? rawQuestions : [];
  const result: Question[] = [];
  for (const item of list) {
    const q = item as Partial<Question> | null;
    if (
      q &&
      typeof q.event === "string" &&
      q.event.trim() !== "" &&
      typeof q.year === "number" &&
      Number.isFinite(q.year)
    ) {
      result.push({
        id: result.length,
        event: q.event.trim(),
        year: q.year,
        answer: typeof q.answer === "string" ? q.answer.trim() : "",
      });
    }
  }
  return result;
}

export const QUESTIONS: Question[] = loadQuestions();

/* ------------------------------------------------------------------ */
/*  Игроки                                                             */
/* ------------------------------------------------------------------ */

export const MAX_PLAYERS = 10;

export const PLAYER_STYLES: { emoji: string; color: string }[] = [
  { emoji: "🎅", color: "#ef4444" },
  { emoji: "🎄", color: "#22c55e" },
  { emoji: "⛄", color: "#3b82f6" },
  { emoji: "🦌", color: "#f59e0b" },
  { emoji: "🤶", color: "#ec4899" },
  { emoji: "⭐", color: "#a855f7" },
  { emoji: "🎁", color: "#06b6d4" },
  { emoji: "🧝", color: "#f97316" },
  { emoji: "🐧", color: "#84cc16" },
  { emoji: "🔔", color: "#14b8a6" },
];

export interface PlayerConfig {
  name: string;
  emoji: string;
  color: string;
}

export interface Player extends PlayerConfig {
  id: number;
  score: number;
}

/* ------------------------------------------------------------------ */
/*  Подсчёт результата раунда                                          */
/* ------------------------------------------------------------------ */

export interface PlayerRow {
  /** Индекс «слота» на ленте, который выбрал игрок (0 — перед первой карточкой) */
  slot: number;
  correct: boolean;
  /** Получил ли игрок балл за этот раунд */
  awarded: boolean;
  /** Был ли ответ ближайшим (когда никто не угадал) */
  closest: boolean;
  slotDistance: number;
  /** Год карточки слева от выбранного слота (если есть) */
  after: number | null;
  /** Год карточки справа от выбранного слота (если есть) */
  before: number | null;
}

export type RoundMode = "correct" | "closest" | "none";

export interface RoundResult {
  insertedAt: number;
  rows: PlayerRow[];
  mode: RoundMode;
  note: string;
}

/** Слоты, в которые событие можно поставить правильно (их несколько при равных годах) */
export function correctSlots(timeline: Question[], year: number): number[] {
  const slots: number[] = [];
  for (let i = 0; i <= timeline.length; i++) {
    const leftOk = i === 0 || timeline[i - 1].year <= year;
    const rightOk = i === timeline.length || year <= timeline[i].year;
    if (leftOk && rightOk) slots.push(i);
  }
  return slots;
}

export function insertionIndex(timeline: Question[], year: number): number {
  const idx = timeline.findIndex((c) => c.year > year);
  return idx === -1 ? timeline.length : idx;
}

export function evaluateRound(
  timeline: Question[],
  question: Question,
  guesses: number[],
): RoundResult {
  const good = correctSlots(timeline, question.year);

  const base = guesses.map((slot) => {
    const after = slot > 0 ? timeline[slot - 1].year : null;
    const before = slot < timeline.length ? timeline[slot].year : null;
    const correct = good.includes(slot);
    const slotDistance = correct ? 0 : Math.min(...good.map((g) => Math.abs(g - slot)));
    let yearDistance = 0;
    if (!correct) {
      if (after !== null && question.year < after) yearDistance = after - question.year;
      else if (before !== null) yearDistance = question.year - before;
    }
    return { slot, correct, slotDistance, yearDistance, after, before };
  });

  const rows: PlayerRow[] = base.map((b) => ({
    slot: b.slot,
    correct: b.correct,
    awarded: b.correct,
    closest: false,
    slotDistance: b.slotDistance,
    after: b.after,
    before: b.before,
  }));

  const insertedAt = insertionIndex(timeline, question.year);
  const anyCorrect = base.some((b) => b.correct);

  if (anyCorrect) {
    return { insertedAt, rows, mode: "correct", note: "" };
  }

  if (guesses.length < 2) {
    return { insertedAt, rows, mode: "none", note: "В этот раз мимо — балл не засчитан." };
  }

  // Никто не угадал — балл тому, кто был ближе всех (сначала по числу позиций, затем по годам)
  let bestSlot = Infinity;
  let bestYear = Infinity;
  for (const b of base) {
    if (
      b.slotDistance < bestSlot ||
      (b.slotDistance === bestSlot && b.yearDistance < bestYear)
    ) {
      bestSlot = b.slotDistance;
      bestYear = b.yearDistance;
    }
  }
  const closestIdx = base
    .map((b, i) => (b.slotDistance === bestSlot && b.yearDistance === bestYear ? i : -1))
    .filter((i) => i >= 0);

  if (closestIdx.length === base.length) {
    return {
      insertedAt,
      rows,
      mode: "none",
      note: "Все ошиблись одинаково, поэтому баллы не начисляются.",
    };
  }

  for (const i of closestIdx) {
    rows[i].closest = true;
    rows[i].awarded = true;
  }
  return {
    insertedAt,
    rows,
    mode: "closest",
    note: "Никто не угадал — балл получает тот, кто оказался ближе всех.",
  };
}

/** Человекочитаемое описание места на ленте */
export function describePosition(after: number | null, before: number | null): string {
  if (after !== null && before !== null) return `между ${after} и ${before}`;
  if (after === null && before !== null) return `раньше ${before}`;
  if (after !== null) return `позже ${after}`;
  return "на ленту";
}

export function describeSlot(timeline: Question[], slot: number): string {
  return describePosition(
    slot > 0 ? timeline[slot - 1].year : null,
    slot < timeline.length ? timeline[slot].year : null,
  );
}

/* ------------------------------------------------------------------ */
/*  Состояние игры                                                     */
/* ------------------------------------------------------------------ */

export type Phase = "play" | "reveal" | "final";

export interface GameState {
  phase: Phase;
  players: Player[];
  totalRounds: number;
  round: number;
  deck: Question[];
  current: Question;
  /** Общая лента событий (в режиме reveal уже включает текущую карточку) */
  timeline: Question[];
  /** Случайная очередность ответов в текущем раунде: индексы игроков */
  order: number[];
  /** Позиция в очереди ответов (индекс в order) */
  turn: number;
  selected: number | null;
  /** Ответы по индексам игроков (null — ещё не отвечал) */
  guesses: (number | null)[];
  result: RoundResult | null;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function maxRounds(): number {
  return Math.max(0, QUESTIONS.length - 1);
}

function emptyGuesses(count: number): (number | null)[] {
  return Array.from({ length: count }, () => null);
}

function initialOrder(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i);
}

/** Сдвиг очереди на одного: следующее событие начинает следующий игрок по кругу */
function rotateOrder(order: number[]): number[] {
  if (order.length === 0) return order;
  return [...order.slice(1), order[0]];
}

export function startGame(configs: PlayerConfig[], rounds: number): GameState {
  const deck = shuffle(QUESTIONS);
  const first = deck.shift()!;
  const current = deck.shift()!;
  return {
    phase: "play",
    players: configs.map((c, i) => ({ ...c, id: i, score: 0 })),
    totalRounds: Math.max(1, Math.min(rounds, deck.length + 1)),
    round: 1,
    deck,
    current,
    timeline: [first],
    order: initialOrder(configs.length),
    turn: 0,
    selected: null,
    guesses: emptyGuesses(configs.length),
    result: null,
  };
}

export function selectSlot(state: GameState, slot: number): GameState {
  if (state.phase !== "play") return state;
  return { ...state, selected: state.selected === slot ? null : slot };
}

export function confirmGuess(state: GameState): GameState {
  if (state.phase !== "play" || state.selected === null) return state;
  const playerIndex = state.order[state.turn];
  const guesses = state.guesses.map((g, i) => (i === playerIndex ? state.selected : g));

  if (state.turn + 1 < state.order.length) {
    return { ...state, guesses, turn: state.turn + 1, selected: null };
  }

  const result = evaluateRound(state.timeline, state.current, guesses as number[]);
  const players = state.players.map((p, i) => ({
    ...p,
    score: p.score + (result.rows[i].awarded ? 1 : 0),
  }));
  const timeline = [...state.timeline];
  timeline.splice(result.insertedAt, 0, state.current);

  return { ...state, phase: "reveal", guesses, players, timeline, result, selected: null };
}

export function nextRound(state: GameState): GameState {
  if (state.round >= state.totalRounds || state.deck.length === 0) {
    return { ...state, phase: "final" };
  }
  const [current, ...deck] = state.deck;
  return {
    ...state,
    phase: "play",
    round: state.round + 1,
    current,
    deck,
    order: rotateOrder(state.order),
    turn: 0,
    selected: null,
    guesses: emptyGuesses(state.players.length),
    result: null,
  };
}

/* ------------------------------------------------------------------ */
/*  Рейтинг                                                            */
/* ------------------------------------------------------------------ */

export interface RankedPlayer {
  player: Player;
  rank: number;
}

export function rankPlayers(players: Player[]): RankedPlayer[] {
  const sorted = [...players].sort((a, b) => b.score - a.score || a.id - b.id);
  let rank = 0;
  let prev = -1;
  return sorted.map((player, i) => {
    if (player.score !== prev) {
      rank = i + 1;
      prev = player.score;
    }
    return { player, rank };
  });
}

/* ------------------------------------------------------------------ */
/*  Настройки (сохраняются в localStorage)                             */
/* ------------------------------------------------------------------ */

export interface SetupState {
  count: number;
  names: string[];
  rounds: number;
}

const STORAGE_KEY = "chronograph-newyear-setup-v1";

export function roundOptions(): number[] {
  const max = maxRounds();
  return Array.from(new Set([5, 10, max].map((n) => Math.min(n, max)).filter((n) => n > 0)));
}

export function defaultSetup(): SetupState {
  const options = roundOptions();
  return {
    count: 2,
    names: Array.from({ length: MAX_PLAYERS }, () => ""),
    rounds: options.includes(10) ? 10 : options[options.length - 1] ?? 1,
  };
}

export function loadSetup(): SetupState {
  const fallback = defaultSetup();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SetupState>;
    const count =
      typeof parsed.count === "number" && parsed.count >= 1 && parsed.count <= MAX_PLAYERS
        ? Math.round(parsed.count)
        : fallback.count;
    const names = Array.isArray(parsed.names)
      ? Array.from({ length: MAX_PLAYERS }, (_, i) =>
          typeof parsed.names![i] === "string" ? parsed.names![i].slice(0, 16) : "",
        )
      : fallback.names;
    const rounds =
      typeof parsed.rounds === "number" && roundOptions().includes(parsed.rounds)
        ? parsed.rounds
        : fallback.rounds;
    return { count, names, rounds };
  } catch {
    return fallback;
  }
}

export function saveSetup(setup: SetupState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
  } catch {
    /* localStorage может быть недоступен — не страшно */
  }
}

export function buildPlayerConfigs(setup: SetupState): PlayerConfig[] {
  return Array.from({ length: setup.count }, (_, i) => ({
    name: setup.names[i].trim() || `Игрок ${i + 1}`,
    emoji: PLAYER_STYLES[i].emoji,
    color: PLAYER_STYLES[i].color,
  }));
}

/* ------------------------------------------------------------------ */
/*  Сохранение прогресса игры (localStorage)                           */
/* ------------------------------------------------------------------ */

const GAME_KEY = "chronograph-newyear-game-v1";

/** Отпечаток списка вопросов: если questions.json изменился — старое сохранение не используется */
function questionsSignature(): string {
  const text = QUESTIONS.map((q) => `${q.year}|${q.event}`).join("\n");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${QUESTIONS.length}:${h}`;
}

export function saveGame(state: GameState | null) {
  try {
    if (!state) {
      localStorage.removeItem(GAME_KEY);
      return;
    }
    const data = {
      v: 1,
      sig: questionsSignature(),
      phase: state.phase,
      players: state.players,
      totalRounds: state.totalRounds,
      round: state.round,
      deck: state.deck.map((q) => q.id),
      current: state.current.id,
      timeline: state.timeline.map((q) => q.id),
      order: state.order,
      turn: state.turn,
      selected: state.selected,
      guesses: state.guesses,
      result: state.result,
    };
    localStorage.setItem(GAME_KEY, JSON.stringify(data));
  } catch {
    /* localStorage может быть недоступен — игра просто не будет сохраняться */
  }
}

const isInt = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n);

/** Восстанавливает игру после перезагрузки страницы. Возвращает null, если сохранения нет или оно повреждено. */
export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const d: any = JSON.parse(raw);
    if (!d || d.v !== 1 || d.sig !== questionsSignature()) return null;

    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const toQuestions = (ids: unknown): Question[] | null => {
      if (!Array.isArray(ids)) return null;
      const list: Question[] = [];
      for (const id of ids) {
        const q = isInt(id) ? byId.get(id) : undefined;
        if (!q) return null;
        list.push(q);
      }
      return list;
    };

    if (!Array.isArray(d.players) || d.players.length < 1 || d.players.length > MAX_PLAYERS) return null;
    const players: Player[] = [];
    for (const p of d.players) {
      if (
        !p ||
        !isInt(p.id) ||
        !isInt(p.score) ||
        typeof p.name !== "string" ||
        typeof p.emoji !== "string" ||
        typeof p.color !== "string"
      ) {
        return null;
      }
      players.push({ id: p.id, name: p.name, emoji: p.emoji, color: p.color, score: p.score });
    }
    const n = players.length;

    const timeline = toQuestions(d.timeline);
    const deck = toQuestions(d.deck);
    const currentList = toQuestions([d.current]);
    if (!timeline || timeline.length === 0 || !deck || !currentList) return null;

    const order: unknown = d.order;
    if (
      !Array.isArray(order) ||
      order.length !== n ||
      !order.every((i) => isInt(i) && i >= 0 && i < n) ||
      new Set(order).size !== n
    ) {
      return null;
    }

    const guesses: unknown = d.guesses;
    if (
      !Array.isArray(guesses) ||
      guesses.length !== n ||
      !guesses.every((g) => g === null || (isInt(g) && g >= 0 && g <= timeline.length))
    ) {
      return null;
    }

    const phase = d.phase as Phase;
    if (phase !== "play" && phase !== "reveal" && phase !== "final") return null;
    if (!isInt(d.turn) || d.turn < 0 || d.turn >= n) return null;
    if (!isInt(d.round) || !isInt(d.totalRounds) || d.round < 1 || d.round > d.totalRounds) return null;
    if (d.selected !== null && !(isInt(d.selected) && d.selected >= 0 && d.selected <= timeline.length)) {
      return null;
    }

    let result: RoundResult | null = null;
    if (d.result) {
      if (!Array.isArray(d.result.rows) || d.result.rows.length !== n || !isInt(d.result.insertedAt)) {
        return null;
      }
      result = d.result as RoundResult;
    }
    if (phase === "reveal" && !result) return null;

    return {
      phase,
      players,
      totalRounds: d.totalRounds,
      round: d.round,
      deck,
      current: currentList[0],
      timeline,
      order: order as number[],
      turn: d.turn,
      selected: d.selected,
      guesses: guesses as (number | null)[],
      result,
    };
  } catch {
    return null;
  }
}
