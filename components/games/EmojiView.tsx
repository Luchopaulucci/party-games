"use client";

import { useState } from "react";
import { playerColor } from "@/components/PlayerList";
import type { EmojiPrivateView, EmojiPublicView } from "@/shared/games/emoji/logic";
import { EMOJI_DIFFICULTY_LABEL, EMOJI_KIND_LABEL } from "@/shared/games/emoji/puzzles";

export function isEmojiReveal(view: unknown): view is EmojiPublicView {
  if (!view || typeof view !== "object") return false;
  const rec = view as { phase?: unknown; rows?: unknown };
  return rec.phase === "reveal" && Array.isArray(rec.rows);
}

export function EmojiReveal({
  publicView,
  players,
}: {
  publicView: EmojiPublicView;
  players: { id: string; name: string; color?: string }[];
}) {
  const kind = EMOJI_KIND_LABEL[publicView.kind];
  const level = EMOJI_DIFFICULTY_LABEL[publicView.difficulty];
  const rows = publicView.rows ?? [];
  return (
    <div className="card stack emoji-reveal" data-testid="round-reveal">
      <p className="kicker">
        {kind} · {level}
      </p>
      <p className="emoji-puzzle">{publicView.puzzle}</p>
      <h2 data-testid="emoji-answer">{publicView.answer ?? "se fue al pasto"}</h2>
      <div className="emoji-guess-list">
        {rows.map((row, i) => {
          const player = players.find((p) => p.id === row.playerId);
          return (
            <div className={`emoji-guess-row${row.correct ? " is-correct" : ""}`} key={row.playerId}>
              <span className="swatch" style={{ background: playerColor(player ?? { id: row.playerId }, i) }} />
              <div className="meta">
                <strong>{player?.name ?? "alguien"}</strong>
                <small>{row.text}</small>
              </div>
              <span className="emoji-guess-points">{row.correct ? "+1" : "0"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EmojiView({
  publicView,
  privateView,
  players,
  local,
  onAction,
}: {
  publicView: EmojiPublicView;
  privateView: EmojiPrivateView;
  isHost: boolean;
  players: { id: string; name: string; color?: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const [text, setText] = useState("");
  const kind = EMOJI_KIND_LABEL[publicView.kind];
  const level = EMOJI_DIFFICULTY_LABEL[publicView.difficulty];

  if (publicView.phase === "reveal") return <EmojiReveal publicView={publicView} players={players} />;

  return (
    <div className="emoji-play">
      <div className="emoji-meta">
        <span className="emoji-chip">{kind}</span>
        <span className="emoji-chip is-level">{level}</span>
      </div>
      <div className="emoji-stage">
        <p className="emoji-puzzle" data-testid="emoji-puzzle">
          {publicView.puzzle}
        </p>
      </div>
      <div className="emoji-dock">
        {privateView.seen ? (
          <div className="notice">Ya mandaste la tuya. {local ? "Pasá el celu." : "Esperá al resto."}</div>
        ) : (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              const clean = text.trim();
              if (!clean) return;
              onAction("guess", { text: clean });
              setText("");
            }}
          >
            <input
              className="input"
              data-testid="emoji-guess"
              value={text}
              maxLength={60}
              autoComplete="off"
              placeholder={publicView.kind === "serie" ? "¿Qué serie es?" : "¿Qué peli es?"}
              aria-label="Tu respuesta"
              onChange={(event) => setText(event.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={!text.trim()}>
              Mandar
            </button>
          </form>
        )}
        {local ? null : (
          <p className="lead emoji-count">
            Respondieron: {publicView.guessedIds.length}/{players.length}
          </p>
        )}
      </div>
    </div>
  );
}
