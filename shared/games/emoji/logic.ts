import type { GameEngine, ScoreMap } from "../../types";
import { pickRandom } from "../../rng";
import {
  EMOJI_PUZZLES,
  type EmojiDifficulty,
  type EmojiDifficultyChoice,
  type EmojiKind,
  type EmojiPuzzle,
} from "./puzzles";

export type EmojiPhase = "guess" | "reveal";

export interface EmojiState {
  phase: EmojiPhase;
  puzzle: EmojiPuzzle;
  guesses: Record<string, string>;
}

export interface EmojiGuessRow {
  playerId: string;
  text: string;
  correct: boolean;
}

export interface EmojiPublicView {
  phase: EmojiPhase;
  puzzle: string;
  guessedIds: string[];
  kind: EmojiKind;
  difficulty: EmojiDifficulty;
  answer?: string;
  rows?: EmojiGuessRow[];
}

export interface EmojiPrivateView {
  seen: boolean;
}

const MAX_GUESS_LENGTH = 60;

export function emojiDifficultyChoice(value: unknown): EmojiDifficultyChoice {
  if (value === "facil" || value === "media" || value === "dificil" || value === "todas") return value;
  return "todas";
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !["el", "la", "los", "las", "un", "una", "de", "del", "a"].includes(word))
    .join("");
}

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]!;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]!;
      prev[j] = Math.min(prev[j]! + 1, prev[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length]!;
}

export function emojiGuessMatches(guess: string, answer: string): boolean {
  const g = normalize(guess);
  const a = normalize(answer);
  if (g.length < 2 || !a) return false;
  if (g === a) return true;
  return distance(g, a) <= Math.floor(a.length / 6);
}

function pickPuzzle(ctx: Parameters<GameEngine<EmojiState>["createState"]>[0]): EmojiPuzzle {
  if (ctx.seed?.prompt && ctx.seed.answer) {
    return {
      id: ctx.seed.questionId ?? "seeded",
      puzzle: ctx.seed.prompt,
      answer: ctx.seed.answer,
      kind: "peli",
      difficulty: "facil",
    };
  }
  const choice = emojiDifficultyChoice(ctx.options?.difficulty);
  const pool = choice === "todas" ? EMOJI_PUZZLES : EMOJI_PUZZLES.filter((puzzle) => puzzle.difficulty === choice);
  return pickRandom(pool.length ? pool : EMOJI_PUZZLES, ctx.rng, ctx.usedContentIds ?? [], (puzzle) => puzzle.id);
}

function guessText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const text = (payload as { text?: unknown }).text;
  if (typeof text !== "string") return null;
  const clean = text.trim().slice(0, MAX_GUESS_LENGTH);
  return clean.length >= 1 ? clean : null;
}

export const emojiEngine: GameEngine<EmojiState> = {
  id: "emoji",

  createState(ctx) {
    return { phase: "guess", puzzle: pickPuzzle(ctx), guesses: {} };
  },

  reduce(state, action, playerId, ctx) {
    if (state.phase === "reveal") return state;
    if (action.type === "guess") {
      if (!ctx.playerIds.includes(playerId) || playerId in state.guesses) return state;
      const text = guessText(action.payload);
      if (!text) return state;
      const guesses = { ...state.guesses, [playerId]: text };
      if (ctx.playerIds.every((id) => id in guesses)) return { ...state, guesses, phase: "reveal" };
      return { ...state, guesses };
    }
    if (action.type === "timeout" || action.type === "reveal") {
      return { ...state, phase: "reveal" };
    }
    return state;
  },

  publicView(state): EmojiPublicView {
    const view: EmojiPublicView = {
      phase: state.phase,
      puzzle: state.puzzle.puzzle,
      guessedIds: Object.keys(state.guesses),
      kind: state.puzzle.kind,
      difficulty: state.puzzle.difficulty,
    };
    if (state.phase === "reveal") {
      view.answer = state.puzzle.answer;
      view.rows = Object.entries(state.guesses).map(([playerId, text]) => ({
        playerId,
        text,
        correct: emojiGuessMatches(text, state.puzzle.answer),
      }));
    }
    return view;
  },

  privateView(state, playerId): EmojiPrivateView {
    return { seen: playerId in state.guesses };
  },

  isFinished(state) {
    return state.phase === "reveal";
  },

  scores(state): ScoreMap {
    const out: ScoreMap = {};
    for (const [playerId, text] of Object.entries(state.guesses)) {
      if (emojiGuessMatches(text, state.puzzle.answer)) out[playerId] = 1;
    }
    return out;
  },

  usedContentId(state) {
    return state.puzzle.id;
  },
};
