"use client";

import { useEffect, useMemo, useState } from "react";
import { CategoryFilters } from "@/components/CategoryFilters";
import { ColorDots } from "@/components/ColorDots";
import { FxToggle } from "@/components/FxToggle";
import { RoundTable } from "@/components/RoundTable";
import { RoomOptions, gameUsesCategories } from "@/components/RoomOptions";
import { ActiveGame } from "@/components/games/ActiveGame";
import { ClosestReveal, isClosestReveal } from "@/components/games/ClosestView";
import { GameResult } from "@/components/games/GameResult";
import { PassPhone } from "@/components/play/PassPhone";
import { playFx } from "@/lib/fx";
import { CATEGORIES, type Category } from "@/shared/games/closest/premise-types";
import { getGameMeta } from "@/shared/games/registry";
import type { GameId, GameOptions } from "@/shared/types";
import { MAX_LOCAL_PLAYERS, nextPlayerColor } from "@/shared/ui/colors";
import {
  advancePass,
  createLocalMatch,
  hydrateMatch,
  localAction,
  localStorageKey,
  localView,
  newLocalId,
  nextLocalRound,
  resetLocalToLobby,
  startLocalGame,
  type LocalMatch,
} from "@/lib/local-match";
import { loadRoster, saveRoster, type RosterPlayer } from "@/lib/local-roster";

const MIN_PLAYERS = 2;

type DraftPlayer = RosterPlayer;

function loadMatch(gameId: GameId): LocalMatch | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(localStorageKey(gameId));
    if (!raw) return null;
    const match = hydrateMatch(JSON.parse(raw) as LocalMatch);
    if (match.gameId && match.gameId !== gameId) return null;
    return match;
  } catch {
    return null;
  }
}

function whoamiBoard(match: LocalMatch | null): { character: string; hint: string } | null {
  if (!match || match.gameId !== "whoami" || !match.gameState || typeof match.gameState !== "object") return null;
  const state = match.gameState as { phase?: string; character?: string; hint?: string };
  if (state.phase !== "talk" && state.phase !== "verdict") return null;
  if (!state.character) return null;
  return { character: state.character, hint: state.hint ?? "" };
}

function save(gameId: GameId, match: LocalMatch | null) {
  if (!match) {
    localStorage.removeItem(localStorageKey(gameId));
    return;
  }
  localStorage.setItem(localStorageKey(gameId), JSON.stringify(match));
}

export function LocalMatchApp({ gameId }: { gameId: GameId }) {
  const meta = getGameMeta(gameId);
  const [players, setPlayers] = useState<DraftPlayer[]>([]);
  const [draft, setDraft] = useState("");
  const [categories, setCategories] = useState<string[]>([...CATEGORIES]);
  const [picante, setPicante] = useState(false);
  const [options, setOptions] = useState<GameOptions>({ timerSec: 0, rounds: 1 });
  const [match, setMatch] = useState<LocalMatch | null>(null);
  const [unlocked, setUnlocked] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setMatch(loadMatch(gameId));
    setPlayers(loadRoster(window.localStorage));
    setHydrated(true);
  }, [gameId]);

  useEffect(() => {
    if (!hydrated) return;
    saveRoster(players, window.localStorage);
  }, [hydrated, players]);

  useEffect(() => {
    const onExit = () => {
      save(gameId, null);
      setMatch(null);
      setUnlocked(null);
    };
    window.addEventListener("previa:local-exit", onExit);
    return () => window.removeEventListener("previa:local-exit", onExit);
  }, [gameId]);

  const readyPlayers = players.filter((p) => p.name.trim().length >= 2);
  const minNeeded = Math.max(MIN_PLAYERS, meta?.minPlayers ?? MIN_PLAYERS);
  const canStart =
    Boolean(meta) &&
    readyPlayers.length >= minNeeded &&
    readyPlayers.length <= MAX_LOCAL_PLAYERS &&
    (!gameUsesCategories(gameId) || categories.length > 0);

  const currentPlayer = useMemo(() => {
    if (!match || match.revealQueue.length === 0) return null;
    const id = match.revealQueue[match.passIndex] ?? null;
    return match.players.find((p) => p.id === id) ?? null;
  }, [match]);

  function persist(next: LocalMatch) {
    setMatch(next);
    save(gameId, next);
  }

  function addPlayer() {
    const clean = draft.trim();
    if (clean.length < 2) return;
    if (players.length >= MAX_LOCAL_PLAYERS) return;
    if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return;
    setPlayers([
      ...players,
      { id: newLocalId(), name: clean, color: nextPlayerColor(players.map((p) => p.color)) },
    ]);
    setDraft("");
  }

  function setPlayerColor(id: string, color: string) {
    const taken = players.filter((p) => p.id !== id).map((p) => p.color);
    if (taken.includes(color)) return;
    setPlayers(players.map((p) => (p.id === id ? { ...p, color } : p)));
  }

  function begin() {
    if (!canStart) return;
    const created = createLocalMatch(readyPlayers);
    const started = startLocalGame(created, gameId, {
      categories: gameUsesCategories(gameId) ? categories : [],
      picante: gameUsesCategories(gameId) ? picante : false,
      options,
    });
    if (typeof started === "string") return;
    setUnlocked(null);
    persist(started);
  }

  function exitToLobby() {
    const next = resetLocalToLobby(readyPlayers);
    save(gameId, null);
    setMatch(null);
    setUnlocked(null);
    return next;
  }

  if (!hydrated || !meta) {
    return <p className="lead">Acomodando la mesa…</p>;
  }

  if (!match) {
    const roundsOnly = gameId === "yo-nunca";
    return (
      <div className="stack lobby-local">
        <h1>Lobby</h1>
        {roundsOnly ? (
          <p className="lead">Un celu para todos. Elegí cuántas rondas.</p>
        ) : (
          <p className="lead">
            Mínimo {minNeeded}, máximo {MAX_LOCAL_PLAYERS}. El color se asigna solo.
          </p>
        )}

        <div className="card stack">
          {roundsOnly ? null : (
          <>
          <div className="lobby-roster">
            <div className="lobby-roster-top">
              <p className="lobby-roster-title">Jugadores</p>
              <p className="lobby-roster-count" aria-label={`${players.length} de ${MAX_LOCAL_PLAYERS}`}>
                <b>{players.length}</b>
                <span>/{MAX_LOCAL_PLAYERS}</span>
              </p>
            </div>
            <div
              className="lobby-roster-meter"
              role="meter"
              aria-valuenow={players.length}
              aria-valuemin={0}
              aria-valuemax={MAX_LOCAL_PLAYERS}
              aria-label={`${players.length} de ${MAX_LOCAL_PLAYERS} jugadores`}
            >
              <span style={{ width: `${(players.length / MAX_LOCAL_PLAYERS) * 100}%` }} />
            </div>
          </div>
          {players.map((p) => {
            const taken = players.filter((x) => x.id !== p.id).map((x) => x.color);
            return (
              <div className="player player-row" key={p.id}>
                <ColorDots
                  value={p.color}
                  name={p.name}
                  taken={taken}
                  onChange={(color) => setPlayerColor(p.id, color)}
                />
                <input
                  className="player-name-input"
                  value={p.name}
                  onChange={(e) =>
                    setPlayers(players.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))
                  }
                  aria-label={`Nombre de ${p.name}`}
                />
                <button
                  className="btn btn-ghost btn-fuiste"
                  type="button"
                  onClick={() => setPlayers(players.filter((x) => x.id !== p.id))}
                >
                  fuiste
                </button>
              </div>
            );
          })}
          <form
            className="player player-row"
            onSubmit={(e) => {
              e.preventDefault();
              addPlayer();
            }}
          >
            <input
              className="player-name-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nombre o apodo"
              aria-label="Sumá a alguien"
              disabled={players.length >= MAX_LOCAL_PLAYERS}
            />
            <button className="btn btn-ghost btn-fuiste" type="submit" disabled={players.length >= MAX_LOCAL_PLAYERS}>
              Agregar
            </button>
          </form>
          </>
          )}
          {readyPlayers.length < minNeeded ? (
            <p className="lobby-need" role="status">
              <b>Faltan jugadores para arrancar</b>
              <span>
                {readyPlayers.length}/{minNeeded}
              </span>
            </p>
          ) : null}
          {gameUsesCategories(gameId) ? (
            <CategoryFilters
              selected={categories}
              picante={picante}
              onToggle={(id: Category) =>
                setCategories((cur) => (cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id]))
              }
              onPicante={() => setPicante((v) => !v)}
            />
          ) : null}
          <RoomOptions value={options} onChange={setOptions} gameId={gameId} roundsOnly={roundsOnly} />
          {roundsOnly ? null : <FxToggle />}
        </div>

        <button className="btn btn-primary" type="button" disabled={!canStart} onClick={begin}>
          Empezar {meta.name}
        </button>
      </div>
    );
  }

  const viewer = currentPlayer ?? match.players[0]!;
  const view = localView(match, viewer.id);
  const needsGate = match.status === "playing" && match.revealQueue.length > 0 && unlocked !== viewer.id;

  if (needsGate && currentPlayer) {
    return <PassPhone name={currentPlayer.name} color={currentPlayer.color} onReady={() => setUnlocked(currentPlayer.id)} />;
  }

  const impostorPlay = match.gameId === "impostor";
  const closestPlay = match.gameId === "closest" && match.status === "playing";
  const reflexPlay = match.gameId === "reflejos" && match.status === "playing";
  const neverPlay = match.gameId === "yo-nunca" && match.status === "playing";
  const higherPlay = match.gameId === "mas-o-menos" && match.status === "playing";
  const emojiPlay = match.gameId === "emoji" && match.status === "playing";
  const bleedPlay = closestPlay || reflexPlay || neverPlay || higherPlay || emojiPlay;
  const finished = match.status === "finished";
  const closestResult = finished && match.gameId === "closest" && isClosestReveal(view.public);

  return (
    <div
      className={
        bleedPlay
          ? `stack play-fill play-fill-bleed${neverPlay ? " never-screen" : ""}${emojiPlay ? " emoji-screen" : ""}`
          : finished
            ? "stack closest-result"
            : impostorPlay
              ? "stack play-fill"
              : "stack"
      }
    >
      {closestResult && isClosestReveal(view.public) ? (
        <div className="play-bleed">
          <div className="play-stage-root">
            <ClosestReveal publicView={view.public} players={match.players} />
          </div>
        </div>
      ) : null}

      {finished && !closestResult && match.gameId ? (
        <GameResult gameId={match.gameId} publicView={view.public} players={match.players} />
      ) : null}

      {finished &&
      match.roundLog.length > 0 &&
      match.gameId !== "cadena" &&
      (match.gameId === "whoami" || (match.options.rounds ?? 1) > 1) ? (
        <RoundTable players={match.players} rounds={match.roundLog} />
      ) : null}

      {finished ? null : (
      <div className={bleedPlay ? "play-bleed" : match.gameId === "votacion" ? "card stack vote-card" : match.gameId === "trivia" ? "card stack trivia-card" : match.gameId === "whoami" ? "card stack whoami-card" : match.gameId === "impostor" ? "card stack impostor-card" : match.gameId === "espia" ? "card stack spy-card" : match.gameId === "mentira" ? "card stack lie-card" : match.gameId === "completa-frase" ? "card stack phrase-card" : match.gameId === "tutti" ? "card stack stop-card" : match.gameId === "cadena" ? "card stack chain-card" : "card stack"}>
        {match.status !== "finished" ? (
          <ActiveGame
            gameId={match.gameId!}
            publicView={view.public}
            privateView={view.private}
            isHost
            youId={viewer.id}
            players={match.players}
            timerSec={match.options.timerSec}
            local
            whoamiBoard={whoamiBoard(match)}
            onAction={(type, payload) => {
              if (type === "pass-phone") {
                const nextIndex = (match.passIndex + 1) % Math.max(1, match.revealQueue.length);
                setUnlocked(null);
                persist({ ...match, passIndex: nextIndex });
                return;
              }
              const applied = localAction(match, viewer.id, { type, payload });
              if (applied.gameId === "yo-nunca" && applied.status === "finished") {
                exitToLobby();
                return;
              }
              if (applied.status === "finished" && match.status !== "finished") playFx("reveal");
              const next = advancePass(match, applied, type);
              if (next.passIndex !== match.passIndex) setUnlocked(null);
              persist(next);
            }}
          />
        ) : null}
        {match.status === "playing" &&
        match.revealQueue.length > 1 &&
        match.gameId &&
        !["mentira", "impostor", "emoji", "completa-frase", "votacion", "trivia", "espia", "closest", "mas-o-menos", "reflejos", "yo-nunca", "whoami"].includes(
          match.gameId,
        ) ? (
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              const next = (match.passIndex + 1) % match.revealQueue.length;
              setUnlocked(null);
              persist({ ...match, passIndex: next });
            }}
          >
            Pasar celu
          </button>
        ) : null}
      </div>
      )}

      {match.status === "finished" ? (
        <div className="row">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              if (!match.gameId) return;
              const next = nextLocalRound({ ...match, passIndex: 0 });
              if (typeof next === "string") return;
              setUnlocked(null);
              persist(next);
            }}
          >
            {match.options.night
              ? "Siguiente de la noche"
              : (match.options.rounds ?? 1) > 1 && match.roundLog.length < (match.options.rounds ?? 1)
                ? "Siguiente ronda"
                : "Otra ronda"}
          </button>
          <button className="btn btn-ghost" type="button" onClick={exitToLobby}>
            Al lobby
          </button>
        </div>
      ) : null}
    </div>
  );
}
