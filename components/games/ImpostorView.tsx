"use client";

import { PlayClock } from "@/components/play/PlayClock";
import { RoundReveal } from "@/components/play/RoundReveal";
import { clockLabel } from "@/shared/play/clock";
import type { ImpostorPrivateView, ImpostorPublicView } from "@/shared/games/impostor/logic";

export function ImpostorView({
  publicView,
  privateView,
  isHost,
  youId,
  players,
  local,
  onAction,
}: {
  publicView: ImpostorPublicView;
  privateView: ImpostorPrivateView;
  isHost: boolean;
  youId: string;
  players: { id: string; name: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "alguien";

  if (publicView.phase === "reveal") {
    const impostors = (publicView.impostorIds ?? []).map(nameOf);
    const accused = publicView.accusedId ? nameOf(publicView.accusedId) : null;
    const caught = publicView.accusedId
      ? (publicView.impostorIds ?? []).includes(publicView.accusedId)
      : false;
    return (
      <RoundReveal
        title="Se reveló"
        headline={`La palabra era ${publicView.word}`}
        lines={[
          `Impostor${impostors.length > 1 ? "es" : ""}: ${impostors.join(", ")}`,
          accused ? `Acusaron a ${accused}. ${caught ? "Era." : "No era."}` : "Nadie acusó con nombre. Quedó en el aire.",
        ]}
      />
    );
  }

  if (publicView.phase === "role") {
    const word = privateView.word ?? "";
    const wordSize = word.length > 16 ? "is-long" : word.length > 9 ? "is-mid" : "";
    return (
      <div className="stack impostor-role">
        <div className="impostor-meta">
          <span className="impostor-chip">{publicView.category}</span>
          <span className="impostor-chip">
            {publicView.impostorCount} impostor{publicView.impostorCount === 1 ? "" : "es"}
          </span>
        </div>
        <div className="secret impostor-secret">
          {privateView.isImpostor ? (
            <>
              <p className="impostor-kicker">Sos impostor</p>
              <div className="impostor-word">Sin palabra</div>
              <p className="impostor-hint">Chamuyá y sobreviví. El resto no ve esto.</p>
            </>
          ) : (
            <>
              <p className="impostor-kicker">No sos impostor</p>
              <div className={`impostor-word ${wordSize}`}>
                <span className="impostor-word-label">La palabra</span>
                {word}
              </div>
              <p className="impostor-hint">Charlá sin soltarla. El resto no ve tu rol.</p>
            </>
          )}
        </div>
        <p className="impostor-clock">Reloj de charla: {clockLabel(publicView.discussSec)}</p>
        {privateView.ready ? (
          <div className="notice">{local ? "Listo. Pasá el celu." : "Ya diste OK. Esperá al resto."}</div>
        ) : (
          <button className="btn btn-primary" type="button" onClick={() => onAction("ready")}>
            {local ? "Listo, pasá el celu" : "OK, ya vi"}
          </button>
        )}
        {local ? null : (
          <p className="lead">
            Listos: {publicView.readyIds.length}/{players.length}
          </p>
        )}
      </div>
    );
  }

  if (publicView.phase === "discuss") {
    return (
      <div className="stack">
        <p className="lead">Hablen. Cuando corte el reloj, {local ? "señalen y toquen a quién acusan." : "votan en el celu."}</p>
        <PlayClock
          seconds={publicView.discussSec}
          running
          onTimeout={() => onAction(local ? "reveal" : "timeout")}
        />
        {local ? (
          <>
            <p className="lead">¿A quién señalaron?</p>
            {players
              .filter((p) => p.id !== youId)
              .map((p) => (
                <button
                  key={p.id}
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => onAction("accuse", { targetId: p.id })}
                >
                  {p.name}
                </button>
              ))}
          </>
        ) : isHost ? (
          <button className="btn btn-primary" type="button" onClick={() => onAction("open-vote")}>
            Basta de verso, a votar
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="stack">
      <p className="lead">¿Quién es el chamuyero?</p>
      {players
        .filter((p) => p.id !== youId)
        .map((p) => (
          <button key={p.id} className="btn btn-ghost" type="button" onClick={() => onAction("vote", { targetId: p.id })}>
            {p.name}
          </button>
        ))}
      <p className="lead">
        Votos: {publicView.votedIds.length}/{players.length}
        {publicView.votedIds.includes(youId) ? " · ya votaste" : ""}
      </p>
      {isHost ? (
        <button className="btn btn-gold" type="button" onClick={() => onAction("reveal")}>
          Cerrar urna
        </button>
      ) : null}
    </div>
  );
}
