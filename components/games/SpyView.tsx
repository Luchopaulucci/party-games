"use client";

import { useState } from "react";
import { playerColor } from "@/components/PlayerList";
import type { SpyPrivateView, SpyPublicView } from "@/shared/games/spy/logic";

export function SpyView({
  publicView,
  privateView,
  isHost,
  youId,
  players,
  local,
  onAction,
}: {
  publicView: SpyPublicView;
  privateView: SpyPrivateView;
  isHost: boolean;
  youId: string;
  players: { id: string; name: string; color?: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const [guess, setGuess] = useState("");
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "alguien";
  const slabClass = (text: string) =>
    text.length > 28 ? "spy-slab-value is-long" : text.length > 14 ? "spy-slab-value is-mid" : "spy-slab-value";
  const roleCard = (
    <div className="secret spy-secret">
      {privateView.role === "espia" ? (
        <>
          <p className="spy-kicker">Sos el espía</p>
          <div className="spy-slab">
            <span className="spy-slab-label">El lugar</span>
            <div className="spy-slab-value">Sin lugar</div>
          </div>
          <p className="spy-hint">Actuá un oficio con mímica y pescá el lugar. El resto no ve tu rol.</p>
        </>
      ) : (
        <>
          <p className="spy-kicker">No sos el espía</p>
          <div className="spy-slab">
            <span className="spy-slab-label">El lugar</span>
            <div className={slabClass(privateView.location ?? "")}>{privateView.location}</div>
          </div>
          <div className="spy-slab spy-slab-role">
            <span className="spy-slab-label">Tu rol, en mímica</span>
            <div className={slabClass(privateView.job ?? "")}>{privateView.job}</div>
          </div>
          <p className="spy-hint">Hacé mímica de ese rol. Pregunten para pescar al que no está en el lugar.</p>
        </>
      )}
    </div>
  );

  if (publicView.phase === "role") {
    return (
      <div className="stack spy-play">
        <div className="spy-meta">
          <span className="spy-chip">
            {publicView.spyCount} espía{publicView.spyCount === 1 ? "" : "s"}
          </span>
        </div>
        {roleCard}
        {privateView.ready ? (
          <div className="notice">{local ? "Listo. Pasá el celu." : "Ya la viste. Esperá al resto."}</div>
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

  if (publicView.phase === "reveal") {
    return (
      <div className="stack">
        <h2>El lugar era {publicView.location}</h2>
        <p className="lead">
          Espía{publicView.spyIds && publicView.spyIds.length > 1 ? "s" : ""}:{" "}
          {(publicView.spyIds ?? []).map(nameOf).join(", ")}
        </p>
        {publicView.locationGuess ? (
          <p className="lead">
            {nameOf(publicView.locationGuess.by)} tiró “{publicView.locationGuess.text}” y{" "}
            {publicView.locationGuess.correct ? "la pescó." : "erró feo."}
          </p>
        ) : null}
        {publicView.totals?.length ? (
          <div className="players">
            {publicView.totals.map((row, i) => {
              const player = players.find((p) => p.id === row.playerId);
              return (
                <div className="player" key={row.playerId}>
                  <span className="swatch" style={{ background: playerColor(player ?? { id: row.playerId }, i) }} />
                  <strong style={{ flex: 1 }}>{nameOf(row.playerId)}</strong>
                  <div className="score">{row.votes}</div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="stack spy-play">
      {publicView.phase === "discuss" ? roleCard : null}
      {publicView.phase === "discuss" ? (
        <p className="spy-turn">Ya vieron el rol. Actúen con mímica y pesquen al espía.</p>
      ) : null}

      {publicView.phase === "discuss" ? (
        <>
          {privateView.role === "espia" ? (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                onAction("guess-location", { text: guess });
                setGuess("");
              }}
            >
              <label>
                ¿Cachaste el lugar?
                <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="asado, subte, kiosco…" />
              </label>
              <button className="btn spy-guess" type="submit">
                Adivinar el lugar
              </button>
            </form>
          ) : null}
          {isHost ? (
            <button className="btn btn-primary" type="button" onClick={() => onAction("open-vote")}>
              Basta, a votar
            </button>
          ) : null}
        </>
      ) : (
        <>
          <p className="spy-turn">¿Quién es el espía?</p>
          <div className="stack spy-names">
            {players
              .filter((p) => p.id !== youId)
              .map((p) => (
                <button key={p.id} className="btn spy-name" type="button" onClick={() => onAction("vote", { targetId: p.id })}>
                  {p.name}
                </button>
              ))}
          </div>
          {local ? null : (
            <p className="lead">
              Votos: {publicView.votedIds.length}/{players.length}
            </p>
          )}
          {isHost ? (
            <button className="btn btn-gold" type="button" onClick={() => onAction("reveal")}>
              Cerrar urna
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
