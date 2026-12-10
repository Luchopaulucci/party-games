"use client";

import { RoundTimer } from "@/components/RoundTimer";
import type { WhoAmIPrivateView, WhoAmIPublicView } from "@/shared/games/whoami/logic";

export function WhoAmIView({
  publicView,
  privateView,
  players,
  onAction,
  local,
  timerSec,
  board,
}: {
  publicView: WhoAmIPublicView;
  privateView: WhoAmIPrivateView;
  isHost: boolean;
  players: { id: string; name: string }[];
  onAction: (type: string, payload?: unknown) => void;
  local?: boolean;
  timerSec?: number;
  board?: { character: string; hint: string } | null;
}) {
  const name = players.find((p) => p.id === publicView.currentId)?.name ?? "el que le toca";
  const character = board?.character ?? privateView.character;
  const hint = board?.hint ?? privateView.hint;
  const step = `${publicView.index + 1}/${publicView.total}`;

  if (publicView.phase === "place") {
    return (
      <div className="stack whoami-play">
        <p className="whoami-step">Turno {step}</p>
        <div className="whoami-place">
          <b>{name}, no mires más.</b>
          <p>
            {local
              ? "Poné el celu donde todos lo vean, menos vos. O mostrales la pantalla a todos, menos a vos."
              : "Dejá el celu. Los demás ven quién sos y hablan."}
          </p>
        </div>
        <button className="btn whoami-ask" type="button" onClick={() => onAction("ready")}>
          Listo, no miro
        </button>
      </div>
    );
  }

  if (publicView.phase === "talk") {
    const hidden = !character;
    return (
      <div className="stack whoami-play">
        <p className="whoami-step">Turno {step}</p>
        <RoundTimer seconds={timerSec} active onTimeout={() => onAction("timeout")} />
        {hidden ? (
          <div className="secret whoami-blind">
            <b>No mires.</b>
            <p>Están hablando de vos. Adiviná quién sos.</p>
          </div>
        ) : (
          <div className="secret whoami-known whoami-face">
            <p className="whoami-face-kicker">{name} es</p>
            <div className="prompt">{character}</div>
            {hint ? <p className="lead">{hint}</p> : null}
            <small>Se habla. {name} no mira.</small>
          </div>
        )}
        {(timerSec ?? 0) <= 0 ? (
          <button className="btn whoami-guess" type="button" onClick={() => onAction("timeout")}>
            Se acabó
          </button>
        ) : null}
      </div>
    );
  }

  if (publicView.phase === "verdict") {
    return (
      <div className="stack whoami-play">
        <p className="whoami-step">Turno {step}</p>
        {character ? (
          <div className="secret whoami-known whoami-face">
            <p className="whoami-face-kicker">Era</p>
            <div className="prompt">{character}</div>
          </div>
        ) : null}
        <p className="whoami-place">¿{name} adivinó?</p>
        <div className="row">
          <button className="btn whoami-yes" type="button" onClick={() => onAction("verdict", { guessed: true })}>
            Sí
          </button>
          <button className="btn whoami-no" type="button" onClick={() => onAction("verdict", { guessed: false })}>
            No
          </button>
        </div>
      </div>
    );
  }

  return null;
}
