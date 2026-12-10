import type { GameContext, GameEngine, ScoreMap } from "../../types";
import { pickRandom } from "../../rng";
import { filterWhoAmI, WHOAMI_CHARACTERS } from "./characters";

export type WhoAmIPhase = "place" | "talk" | "verdict" | "done";

export interface WhoAmITurn {
  playerId: string;
  character: string;
  guessed: boolean;
}

export interface WhoAmIState {
  phase: WhoAmIPhase;
  order: string[];
  index: number;
  currentId: string;
  targetId: string;
  characterId: string;
  character: string;
  hint: string;
  usedIds: string[];
  turns: WhoAmITurn[];
}

export interface WhoAmIPublicView {
  phase: WhoAmIPhase;
  currentId: string;
  targetId: string;
  index: number;
  total: number;
  turns?: WhoAmITurn[];
}

export interface WhoAmIPrivateView {
  isTurn: boolean;
  character: string | null;
  hint: string | null;
}

function pickCharacter(ctx: GameContext, used: string[]) {
  if (ctx.seed?.character && used.length === 0) {
    return {
      id: "seeded",
      name: ctx.seed.character,
      hint: ctx.seed.hint ?? "pista de prueba",
    };
  }
  const pool = filterWhoAmI(ctx.options?.packs ?? ctx.categories);
  return pickRandom(pool.length ? pool : WHOAMI_CHARACTERS, ctx.rng, used, (c) => c.id);
}

export function guessMatches(guess: string, character: string): boolean {
  const g = guess
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const c = character
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!g || g.length < 3) return false;
  if (c === g) return true;
  const last = c.split(" ").pop() ?? c;
  if (last.length >= 4 && (g === last || g.endsWith(last) || last.endsWith(g))) return true;
  return c.includes(g) && g.length >= 5;
}

export const whoamiEngine: GameEngine<WhoAmIState> = {
  id: "whoami",

  createState(ctx) {
    const order = ctx.playerIds;
    const character = pickCharacter(ctx, []);
    const currentId = order[0]!;
    return {
      phase: "place",
      order,
      index: 0,
      currentId,
      targetId: currentId,
      characterId: character.id,
      character: character.name,
      hint: character.hint,
      usedIds: [character.id],
      turns: [],
    };
  },

  reduce(state, action, playerId, ctx) {
    if (state.phase === "done") return state;

    if (action.type === "ready" && state.phase === "place") {
      if (playerId !== state.currentId) return state;
      return { ...state, phase: "talk" };
    }

    if (action.type === "timeout" && state.phase === "talk") {
      return { ...state, phase: "verdict" };
    }

    if (action.type === "verdict" && state.phase === "verdict") {
      const guessed = Boolean(
        action.payload && typeof action.payload === "object" && (action.payload as { guessed?: unknown }).guessed,
      );
      const turns = [
        ...state.turns,
        { playerId: state.currentId, character: state.character, guessed },
      ];
      const next = state.index + 1;
      if (next >= state.order.length) {
        return { ...state, turns, phase: "done" };
      }
      const nextCharacter = pickCharacter(ctx, state.usedIds);
      const currentId = state.order[next]!;
      return {
        ...state,
        turns,
        index: next,
        currentId,
        targetId: currentId,
        characterId: nextCharacter.id,
        character: nextCharacter.name,
        hint: nextCharacter.hint,
        usedIds: [...state.usedIds, nextCharacter.id],
        phase: "place",
      };
    }

    return state;
  },

  publicView(state): WhoAmIPublicView {
    const view: WhoAmIPublicView = {
      phase: state.phase,
      currentId: state.currentId,
      targetId: state.currentId,
      index: state.index,
      total: state.order.length,
    };
    if (state.phase === "done") view.turns = state.turns;
    return view;
  },

  privateView(state, playerId): WhoAmIPrivateView {
    const isTurn = playerId === state.currentId;
    const hide = isTurn && (state.phase === "place" || state.phase === "talk");
    return {
      isTurn,
      character: hide ? null : state.character,
      hint: hide ? null : state.hint,
    };
  },

  isFinished(state) {
    return state.phase === "done";
  },

  scores(state): ScoreMap {
    if (state.phase !== "done") return {};
    const out: ScoreMap = {};
    for (const turn of state.turns) {
      if (turn.guessed) out[turn.playerId] = 1;
    }
    return out;
  },

  usedContentId(state) {
    return state.characterId;
  },
};
