import type { ChainPublicView } from "../games/chain/logic";
import type { EmojiPublicView } from "../games/emoji/logic";
import { EMOJI_DIFFICULTY_LABEL, EMOJI_KIND_LABEL } from "../games/emoji/puzzles";
import type { HigherLowerPublicView } from "../games/higherlower/logic";
import type { ImpostorPublicView } from "../games/impostor/logic";
import type { LiePublicView } from "../games/lie/logic";
import type { NeverPublicView } from "../games/never/logic";
import type { PhrasePublicView } from "../games/phrase/logic";
import type { ReflexPublicView } from "../games/reflex/logic";
import type { SpyPublicView } from "../games/spy/logic";
import type { StopPublicView } from "../games/stop/logic";
import type { TriviaPublicView } from "../games/trivia/logic";
import type { VotePublicView } from "../games/vote/logic";
import type { WhoAmIPublicView } from "../games/whoami/logic";
import type { WouldPublicView } from "../games/would/logic";
import { podiumScores } from "../scoring";
import type { GameId } from "../types";
import { formatNameList } from "./format";

export interface ResultPlayer {
  id: string;
  name: string;
}

export interface GameResultRow {
  playerId: string;
  secondary?: string;
  label: string;
  value: string;
  points: number;
  best: boolean;
}

export interface GameResultPiece {
  playerId: string;
  text: string;
  author: string;
}

export interface GameResultModel {
  kicker: string;
  prompt?: string;
  hero: string;
  caption?: string;
  headline: string;
  rows: GameResultRow[];
  pieces?: GameResultPiece[];
}

function nameOf(players: ResultPlayer[], id: string): string {
  return players.find((p) => p.id === id)?.name ?? "alguien";
}

function amount(value: number): string {
  return new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(value);
}

function tookIt(rows: { playerId: string; points: number }[], players: ResultPlayer[]): string {
  const max = Math.max(0, ...rows.map((row) => row.points));
  if (max <= 0) return "Nadie sumó";
  const names = rows.filter((row) => row.points === max).map((row) => nameOf(players, row.playerId));
  if (names.length === 1) return `¡${names[0]} se la lleva!`;
  return `¡Empate entre ${formatNameList(names)}!`;
}

function finish(rows: Omit<GameResultRow, "best">[], players: ResultPlayer[], headline?: string): GameResultRow[] {
  const max = Math.max(0, ...rows.map((row) => row.points));
  return [...rows]
    .map((row) => ({ ...row, best: max > 0 && row.points === max }))
    .sort((a, b) => b.points - a.points || nameOf(players, a.playerId).localeCompare(nameOf(players, b.playerId)));
}

function pack(
  partial: Omit<GameResultModel, "rows" | "headline"> & { headline?: string },
  rows: Omit<GameResultRow, "best">[],
  players: ResultPlayer[],
): GameResultModel {
  return {
    ...partial,
    headline: partial.headline ?? tookIt(rows, players),
    rows: finish(rows, players),
  };
}

function reflexResult(view: ReflexPublicView, players: ResultPlayer[]): GameResultModel {
  const results = view.results ?? [];
  const points = podiumScores(results.map((row) => ({ id: row.playerId, key: row.distance })));
  return pack(
    { kicker: "El objetivo", hero: amount(view.target), caption: "segundos" },
    players.map((player) => {
      const row = results.find((item) => item.playerId === player.id);
      return {
        playerId: player.id,
        label: "Frenó",
        value: row ? amount(row.elapsed) : "—",
        secondary: !row ? "No frenó" : row.distance === 0 ? "Le pegó justo" : `A ${amount(row.distance)} s`,
        points: points[player.id] ?? 0,
      };
    }),
    players,
  );
}

function higherResult(view: HigherLowerPublicView, players: ResultPlayer[]): GameResultModel {
  const secret = view.secret ?? 0;
  const best = new Map<string, { value: number; distance: number; result: string }>();
  for (const guess of view.guesses) {
    const distance = Math.abs(guess.value - secret);
    const previous = best.get(guess.playerId);
    if (!previous || distance < previous.distance) {
      best.set(guess.playerId, { value: guess.value, distance, result: guess.result });
    }
  }
  const points = podiumScores([...best].map(([id, row]) => ({ id, key: row.distance })));
  const copy: Record<string, string> = {
    justo: "Le pegó justo",
    mas: "Quedó alto",
    menos: "Quedó corto",
    pasado: "Se pasó",
  };
  return pack(
    { kicker: "La respuesta", prompt: view.prompt, hero: amount(secret), caption: view.blurb },
    players.map((player) => {
      const row = best.get(player.id);
      return {
        playerId: player.id,
        label: "Tiró",
        value: row ? amount(row.value) : "—",
        secondary: row ? copy[row.result] ?? "Tiró" : "No tiró",
        points: points[player.id] ?? 0,
      };
    }),
    players,
  );
}

function emojiResult(view: EmojiPublicView, players: ResultPlayer[]): GameResultModel {
  const rows = view.rows ?? [];
  return pack(
    {
      kicker: `${EMOJI_KIND_LABEL[view.kind]} · ${EMOJI_DIFFICULTY_LABEL[view.difficulty]}`,
      prompt: view.puzzle,
      hero: view.answer ?? "Sin respuesta",
    },
    players.map((player) => {
      const row = rows.find((item) => item.playerId === player.id);
      return {
        playerId: player.id,
        label: "Dijo",
        value: row?.text ?? "—",
        secondary: !row ? "No escribió" : row.correct ? "Le pegó" : "No era",
        points: row?.correct ? 1 : 0,
      };
    }),
    players,
  );
}

function triviaResult(view: TriviaPublicView, players: ResultPlayer[]): GameResultModel {
  const correct = view.correct ?? 0;
  const picks = view.picks ?? {};
  return pack(
    { kicker: "La respuesta", prompt: view.prompt, hero: view.options[correct] ?? "—" },
    players.map((player) => {
      const pick = picks[player.id];
      const hit = pick === correct;
      return {
        playerId: player.id,
        label: "Eligió",
        value: pick == null ? "—" : (view.options[pick] ?? "—"),
        secondary: pick == null ? "No eligió" : hit ? "Le pegó" : "No era",
        points: hit ? 2 : 0,
      };
    }),
    players,
  );
}

function voteResult(view: VotePublicView, players: ResultPlayer[]): GameResultModel {
  const totals = view.totals ?? [];
  const best = totals[0]?.count ?? 0;
  return pack(
    { kicker: "La votación", prompt: view.prompt, hero: best ? `${best}` : "0", caption: "votos al primero" },
    players.map((player) => {
      const count = totals.find((row) => row.playerId === player.id)?.count ?? 0;
      return {
        playerId: player.id,
        label: "Votos",
        value: String(count),
        secondary: count === best && best > 0 ? "Se la llevó" : "Quedó atrás",
        points: count === best && best > 0 ? 1 : 0,
      };
    }),
    players,
  );
}

function spyResult(view: SpyPublicView, players: ResultPlayer[]): GameResultModel {
  const spies = new Set(view.spyIds ?? []);
  const scores = view.scores ?? {};
  return pack(
    {
      kicker: "El lugar",
      hero: view.location ?? "—",
      caption: view.locationGuess ? `El espía dijo: ${view.locationGuess}` : undefined,
    },
    players.map((player) => ({
      playerId: player.id,
      label: "Votos",
      value: String(view.totals?.find((row) => row.playerId === player.id)?.votes ?? 0),
      secondary: spies.has(player.id) ? "Espía" : "Civil",
      points: scores[player.id] ?? 0,
    })),
    players,
  );
}

function impostorResult(view: ImpostorPublicView, players: ResultPlayer[]): GameResultModel {
  const impostors = new Set(view.impostorIds ?? []);
  const scores = view.scores ?? {};
  const names = [...impostors].map((id) => nameOf(players, id));
  return pack(
    {
      kicker: "La palabra",
      hero: view.word ?? "—",
      caption: names.length ? `Impostor: ${formatNameList(names)}` : undefined,
    },
    players.map((player) => ({
      playerId: player.id,
      label: "Votos",
      value: String(view.totals?.find((row) => row.playerId === player.id)?.count ?? 0),
      secondary: impostors.has(player.id) ? "Impostor" : "Del grupo",
      points: scores[player.id] ?? 0,
    })),
    players,
  );
}

function phraseResult(view: PhrasePublicView, players: ResultPlayer[]): GameResultModel {
  const answers = view.answers ?? [];
  const votesOf = (id: string) => view.totals?.find((row) => row.id === id)?.count ?? 0;
  const top = [...answers].sort((a, b) => votesOf(b.id) - votesOf(a.id))[0];
  return pack(
    { kicker: "La frase", prompt: view.prompt, hero: top?.text ?? view.prompt },
    players.map((player) => {
      const answer = answers.find((item) => item.playerId === player.id);
      const votes = answer ? votesOf(answer.id) : 0;
      return {
        playerId: player.id,
        label: "Votos",
        value: String(votes),
        secondary: answer?.text ?? "No escribió",
        points: votes,
      };
    }),
    players,
  );
}

function lieResult(view: LiePublicView, players: ResultPlayer[]): GameResultModel {
  const lie = view.lieIndex ?? 0;
  const statement = view.statements?.[lie] ?? "—";
  const picks = view.picks ?? [];
  let fooled = 0;
  const points: Record<string, number> = {};
  for (const pick of picks) {
    if (pick.index === lie) points[pick.playerId] = 2;
    else fooled += 1;
  }
  if (fooled) points[view.storytellerId] = fooled;
  return pack(
    { kicker: "La mentira", hero: statement },
    players.map((player) => {
      const pick = picks.find((item) => item.playerId === player.id);
      const mine = player.id === view.storytellerId;
      return {
        playerId: player.id,
        label: mine ? "Zafó" : "Votó",
        value: mine ? String(fooled) : pick ? (view.statements?.[pick.index] ?? "—") : "—",
        secondary: mine ? "Se la creyeron" : pick?.index === lie ? "La encontró" : "Se la creyó",
        points: points[player.id] ?? 0,
      };
    }),
    players,
  );
}

function chainResult(view: ChainPublicView, players: ResultPlayer[]): GameResultModel {
  const chain = view.chain ?? [];
  const pieces = chain.map((word) => ({
    playerId: word.playerId,
    text: word.text,
    author: word.playerId === "mesa" ? "Arranque" : nameOf(players, word.playerId),
  }));
  return {
    kicker: "La cadena",
    hero: view.phrase ?? "—",
    headline: "",
    pieces,
    rows: pieces
      .filter((piece) => piece.playerId !== "mesa")
      .map((piece) => ({
        playerId: piece.playerId,
        label: "Dijo",
        value: piece.text,
        points: 1,
        best: false,
      })),
  };
}

function whoResult(view: WhoAmIPublicView, players: ResultPlayer[]): GameResultModel {
  const hit = view.guesses.find((guess) => guess.correct)?.text;
  return pack(
    {
      kicker: "Era",
      hero: view.character ?? "—",
      caption: view.hint,
      headline: view.winnerId ? `¡${nameOf(players, view.winnerId)} se la lleva!` : "Nadie le pegó",
    },
    players.map((player) => ({
      playerId: player.id,
      label: player.id === view.winnerId ? "Acertó" : "Sumó",
      value: player.id === view.winnerId ? "3" : "0",
      secondary: player.id === view.targetId ? "Tenía la frente" : player.id === view.winnerId ? hit : undefined,
      points: player.id === view.winnerId ? 3 : 0,
    })),
    players,
  );
}

function neverResult(view: NeverPublicView, players: ResultPlayer[]): GameResultModel {
  return pack(
    { kicker: "Última carta", hero: view.prompt, headline: "Esta no suma" },
    players.map((player) => ({
      playerId: player.id,
      label: "Puntos",
      value: "0",
      points: 0,
    })),
    players,
  );
}

function stopResult(view: StopPublicView, players: ResultPlayer[]): GameResultModel {
  const points = view.points ?? {};
  return pack(
    { kicker: "La letra", hero: view.letter },
    players.map((player) => {
      const answers = view.answers?.[player.id] ?? {};
      const written = Object.values(answers).filter(Boolean).length;
      return {
        playerId: player.id,
        label: "Sumó",
        value: String(points[player.id] ?? 0),
        secondary: written ? `${written} palabras` : "En blanco",
        points: points[player.id] ?? 0,
      };
    }),
    players,
  );
}

function wouldResult(view: WouldPublicView, players: ResultPlayer[]): GameResultModel {
  const left = view.totals?.left ?? 0;
  const right = view.totals?.right ?? 0;
  const headline =
    left === right ? "Quedó empatado" : left > right ? `Se quedó ${view.left}` : `Se quedó ${view.right}`;
  return pack(
    { kicker: "Preferís", hero: `${left} a ${right}`, caption: `${view.left} · ${view.right}`, headline },
    (view.picks ?? []).map((pick) => ({
      playerId: pick.playerId,
      label: "Eligió",
      value: pick.side === "left" ? view.left : view.right,
      points: 0,
    })),
    players,
  );
}

export function buildGameResult(gameId: GameId, view: unknown, players: ResultPlayer[]): GameResultModel | null {
  if (!view || typeof view !== "object") return null;
  switch (gameId) {
    case "reflejos":
      return reflexResult(view as ReflexPublicView, players);
    case "mas-o-menos":
      return higherResult(view as HigherLowerPublicView, players);
    case "emoji":
      return emojiResult(view as EmojiPublicView, players);
    case "trivia":
      return triviaResult(view as TriviaPublicView, players);
    case "votacion":
      return voteResult(view as VotePublicView, players);
    case "espia":
      return spyResult(view as SpyPublicView, players);
    case "impostor":
      return impostorResult(view as ImpostorPublicView, players);
    case "completa-frase":
      return phraseResult(view as PhrasePublicView, players);
    case "mentira":
      return lieResult(view as LiePublicView, players);
    case "cadena":
      return chainResult(view as ChainPublicView, players);
    case "whoami":
      return whoResult(view as WhoAmIPublicView, players);
    case "yo-nunca":
      return neverResult(view as NeverPublicView, players);
    case "tutti":
      return stopResult(view as StopPublicView, players);
    case "preferis":
      return wouldResult(view as WouldPublicView, players);
    default:
      return null;
  }
}
