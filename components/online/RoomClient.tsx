"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { CategoryFilters } from "@/components/CategoryFilters";
import { FxToggle } from "@/components/FxToggle";
import { PlayerList } from "@/components/PlayerList";
import { RoundTable } from "@/components/RoundTable";
import { QrCard } from "@/components/QrCard";
import { ReactionsBar } from "@/components/ReactionsBar";
import { RoomOptions, gameUsesCategories } from "@/components/RoomOptions";
import { ActiveGame } from "@/components/games/ActiveGame";
import { ClosestReveal, isClosestReveal } from "@/components/games/ClosestView";
import { GameResult } from "@/components/games/GameResult";
import { playFx } from "@/lib/fx";
import { CATEGORIES, type Category } from "@/shared/games/closest/premise-types";
import { supportsMode } from "@/shared/games/browse";
import { getGameMeta } from "@/shared/games/registry";
import type { ClientRoomState, GameId, GameOptions } from "@/shared/types";
import { currentShareOrigin } from "@/lib/online-access";
import { roomPagePath, roomShareUrl } from "@/lib/room-url";
import { socketUrl, writeSession } from "@/lib/session";
import {
  ORIGIN_FAIL_MESSAGE,
  WAKE_FAIL_MESSAGE,
  WAKE_MESSAGE,
  WAKE_WINDOW_MS,
  connectFailureStatus,
} from "@/lib/wake";

export function RoomClient({
  code,
  name,
  token,
  preferredGame = null,
  registerLeave,
  onRoomClosed,
  onGameName,
}: {
  code?: string;
  name: string;
  token?: string;
  preferredGame?: GameId | null;
  registerLeave?: (fn: () => void) => void;
  onRoomClosed?: (text?: string) => void;
  onGameName?: (name: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [waking, setWaking] = useState(false);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<ClientRoomState | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [categories, setCategories] = useState<string[]>([...CATEGORIES]);
  const [picante, setPicante] = useState(false);
  const [options, setOptions] = useState<GameOptions>({ timerSec: 0, rounds: 1 });
  const closedRef = useRef(onRoomClosed);
  closedRef.current = onRoomClosed;

  useEffect(() => {
    const startedAt = Date.now();
    const s = io(socketUrl(), {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 8,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 4000,
      timeout: 10_000,
    });
    setSocket(s);

    const hello = {
      intent: code ? "join" : "create",
      name,
      code,
      token,
    } as const;

    s.on("state", (view: ClientRoomState) => {
      setState((prev) => {
        if (prev && prev.status !== "finished" && view.status === "finished") playFx("reveal");
        return view;
      });
    });
    s.on("roomClosed", (payload: { text?: string }) => {
      closedRef.current?.(payload?.text);
    });
    s.on("connect_error", (err) => {
      const status = connectFailureStatus(Date.now() - startedAt, err);
      if (status.kind === "origin") {
        s.io.opts.reconnection = false;
        setWaking(false);
        setError(ORIGIN_FAIL_MESSAGE);
        return;
      }
      if (status.kind === "waking") {
        setWaking(true);
        setError(null);
        return;
      }
      s.io.opts.reconnection = false;
      setWaking(false);
      setError(status.message);
    });
    const failTimer = window.setTimeout(() => {
      if (s.connected) return;
      s.io.opts.reconnection = false;
      setWaking(false);
      setError(WAKE_FAIL_MESSAGE);
    }, WAKE_WINDOW_MS);
    s.on("connect", () => {
      setWaking(false);
      setError(null);
      s.emit("hello", hello, (res: { ok: boolean; error?: string; code?: string; playerId?: string; token?: string }) => {
        if (!res.ok) {
          setError(res.error ?? "No se pudo entrar.");
          return;
        }
        writeSession({
          code: res.code!,
          playerId: res.playerId!,
          token: res.token!,
          name,
        });
        if (!code && res.code) {
          window.history.replaceState(null, "", roomPagePath({ code: res.code, game: preferredGame }));
        }
      });
    });

    return () => {
      window.clearTimeout(failTimer);
      s.disconnect();
    };
  }, [code, name, token, preferredGame, retry]);

  useEffect(() => {
    registerLeave?.(() => {
      socket?.emit("leaveRoom");
    });
  }, [registerLeave, socket]);

  const joinUrl = useMemo(() => {
    if (!state) return "";
    const origin = currentShareOrigin();
    return origin ? roomShareUrl(state.code, origin, preferredGame) : "";
  }, [state, preferredGame]);

  useEffect(() => {
    const id = state?.gameId ?? preferredGame;
    const label = id ? getGameMeta(id)?.name : null;
    onGameName?.(label ?? "Sala");
  }, [state?.gameId, preferredGame, onGameName]);

  function send(
    type: "startGame" | "action" | "nextRound" | "toLobby" | "react" | "leaveRoom" | "kick",
    payload?: unknown,
  ) {
    if (!socket) return;
    const onAck = (res?: { ok?: boolean; error?: string }) => {
      if (res && res.ok === false && res.error) setError(res.error);
    };
    if (type === "action") {
      socket.emit("action", payload, onAck);
      return;
    }
    if (type === "startGame" || type === "react" || type === "kick") {
      socket.emit(type, payload, onAck);
      return;
    }
    socket.emit(type, onAck);
  }

  const selectedGame = state?.gameId ?? preferredGame;
  const selectedMeta = selectedGame ? getGameMeta(selectedGame) : null;

  function startSelected() {
    if (!selectedGame || (selectedGame && !supportsMode(selectedGame, "online"))) return;
    if (gameUsesCategories(selectedGame) && categories.length === 0) return;
    send("startGame", {
      gameId: selectedGame,
      categories: gameUsesCategories(selectedGame) ? categories : [],
      picante: gameUsesCategories(selectedGame) ? picante : false,
      options,
    });
  }

  if (!state) {
    return (
      <div className="stack">
        {error ? (
          <div className="card error stack">
            <b>Se pudrió</b>
            <p>{error}</p>
            <button
              className="btn btn-primary"
              type="button"
              data-testid="socket-retry"
              onClick={() => {
                setError(null);
                setWaking(false);
                setRetry((n) => n + 1);
              }}
            >
              Reintentar
            </button>
          </div>
        ) : waking ? (
          <p className="lead">
            {WAKE_MESSAGE} Render free se duerme. Aguantá un toque, tipo un minuto.
          </p>
        ) : (
          <p className="lead">Conectando… si tarda, no es el WiFi de tu casa. Juro.</p>
        )}
      </div>
    );
  }

  const connectedCount = state.players.filter((p) => p.connected).length;
  const canStartSelected =
    Boolean(selectedGame && selectedMeta) &&
    connectedCount >= (selectedMeta?.minPlayers ?? 2) &&
    (!gameUsesCategories(selectedGame) || categories.length > 0);
  const closestPlay = state.gameId === "closest" && state.status === "playing";
  const reflexPlay = state.gameId === "reflejos" && state.status === "playing";
  const higherPlay = state.gameId === "mas-o-menos" && state.status === "playing";
  const emojiPlay = state.gameId === "emoji" && state.status === "playing";
  const bleedPlay = closestPlay || reflexPlay || higherPlay || emojiPlay;
  const finished = state.status === "finished";
  const closestResult = finished && state.gameId === "closest" && isClosestReveal(state.public);

  return (
    <div className={bleedPlay ? `stack play-fill play-fill-bleed${emojiPlay ? " emoji-screen" : ""}` : finished ? "stack closest-result" : state.status === "lobby" ? "stack lobby-screen" : "stack"}>
      {error ? (
        <div className="card error stack">
          <b>Se pudrió</b>
          <p>{error}</p>
          <button
            className="btn btn-primary"
            type="button"
            data-testid="socket-retry"
            onClick={() => {
              setError(null);
              setRetry((n) => n + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      ) : null}
      {state.notice ? <div className="notice">{state.notice.text}</div> : null}

      {state.status === "lobby" ? (
        <>
          {joinUrl ? (
            <>
              <QrCard value={joinUrl} code={state.code} />
            </>
          ) : (
            <div className="card stack">
              <div className="code">{state.code}</div>
              <p className="lead" style={{ margin: 0, textAlign: "center" }}>
                Mandales el código. Esta build no tiene web pública para armar el QR.
              </p>
            </div>
          )}
          <div className="card stack">
            <h2>La barra</h2>
            <PlayerList
              players={state.players}
              youId={state.you.id}
              onKick={state.canHost ? (id) => send("kick", { playerId: id }) : undefined}
            />
          </div>
          {state.canHost ? (
            selectedGame && selectedMeta ? (
              <>
                <div className="card stack">
                  <p className="lead" style={{ margin: 0 }}>
                    Configurá este juego y dale play cuando esté la mesa.
                  </p>
                  {gameUsesCategories(selectedGame) ? (
                    <CategoryFilters
                      selected={categories}
                      picante={picante}
                      onToggle={(id: Category) =>
                        setCategories((cur) => (cur.includes(id) ? cur.filter((c) => c !== id) : [...cur, id]))
                      }
                      onPicante={() => setPicante((v) => !v)}
                    />
                  ) : null}
                  <RoomOptions value={options} onChange={setOptions} gameId={selectedGame} />
                  <FxToggle />
                </div>
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={!canStartSelected}
                  onClick={startSelected}
                >
                  Empezar {selectedMeta.name}
                </button>
              </>
            ) : (
              <p className="lead">Este link no trae juego. Volvé al home y elegí uno.</p>
            )
          ) : (
            <p className="lead">Esperá que el anfitrión deje de hablar y apriete un botón.</p>
          )}
        </>
      ) : (
        <>
          {closestResult && isClosestReveal(state.public) ? (
            <div className="play-bleed">
              <div className="play-stage-root">
                <ClosestReveal publicView={state.public} players={state.players} />
              </div>
            </div>
          ) : null}
          {finished && !closestResult && state.gameId ? (
            <GameResult gameId={state.gameId} publicView={state.public} players={state.players} />
          ) : null}
          {finished &&
          (state.roundLog?.length ?? 0) > 0 &&
          state.gameId !== "cadena" &&
          (state.gameId === "whoami" || (state.options?.rounds ?? 1) > 1) ? (
            <RoundTable players={state.players} rounds={state.roundLog ?? []} />
          ) : null}
          {finished ? null : (
          <div className={bleedPlay ? "play-bleed" : state.gameId === "votacion" ? "card stack vote-card" : state.gameId === "trivia" ? "card stack trivia-card" : state.gameId === "whoami" ? "card stack whoami-card" : state.gameId === "impostor" ? "card stack impostor-card" : state.gameId === "espia" ? "card stack spy-card" : state.gameId === "mentira" ? "card stack lie-card" : state.gameId === "completa-frase" ? "card stack phrase-card" : state.gameId === "tutti" ? "card stack stop-card" : state.gameId === "cadena" ? "card stack chain-card" : "card stack"}>
            <ActiveGame
              gameId={state.gameId!}
              publicView={state.public}
              privateView={state.private}
              isHost={state.canHost}
              youId={state.you.id}
              players={state.players}
              timerSec={state.options?.timerSec ?? options.timerSec}
              onAction={(type, payload) => send("action", { type, payload })}
            />
          </div>
          )}
          {bleedPlay || finished ? null : (
            <ReactionsBar reactions={state.reactions ?? []} onReact={(emoji) => send("react", { emoji })} />
          )}
          {state.canHost && state.status === "finished" ? (
            <div className="row">
              <button className="btn btn-primary" type="button" onClick={() => send("nextRound")}>
                {state.night && state.night.index + 1 < state.night.queue.length
                  ? "Siguiente juego de la noche"
                  : (state.options?.rounds ?? 1) > 1 && (state.roundLog?.length ?? 0) < (state.options?.rounds ?? 1)
                    ? "Siguiente ronda"
                    : "Otra ronda"}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => send("toLobby")}
              >
                Al living
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
