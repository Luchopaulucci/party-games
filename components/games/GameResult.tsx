"use client";

import { playerColor } from "@/components/PlayerList";
import { buildGameResult, type ResultPlayer } from "@/shared/ui/game-result";
import type { GameId } from "@/shared/types";

export function GameResult({
  gameId,
  publicView,
  players,
}: {
  gameId: GameId;
  publicView: unknown;
  players: ResultPlayer[];
}) {
  const model = buildGameResult(gameId, publicView, players);
  if (!model) return null;
  const heroLong = /[a-záéíóúñ]/i.test(model.hero) && model.hero.length > 8;
  return (
    <div className="play-bleed">
      <div className="play-stage-root">
        <div className="guess-stage guess-reveal" data-testid="game-result">
          <div className="guess-stage-board">
            <p className="guess-stage-kicker">{model.kicker}</p>
            {model.prompt ? <p className="guess-reveal-prompt">{model.prompt}</p> : null}
            <div className="guess-slider-value">
              {heroLong ? <p className="result-hero-long">{model.hero}</p> : <p className="big">{model.hero}</p>}
            </div>
            {model.caption ? <p className="guess-reveal-unit">{model.caption}</p> : null}
          </div>
          <div className="guess-card">
            <p className="guess-stage-meta">{model.headline}</p>
            <div className="guess-reveal-list">
              {model.rows.map((row, index) => {
                const player = players.find((item) => item.id === row.playerId);
                const text = /[a-záéíóúñ]/i.test(row.value) || row.value.length > 6;
                return (
                  <div className={`guess-reveal-row${row.best ? " is-best" : ""}`} key={`${row.playerId}-${index}`}>
                    <span className="swatch" style={{ background: playerColor(player ?? { id: row.playerId }, index) }} />
                    <div className="meta">
                      <strong>{player?.name ?? "alguien"}</strong>
                      {row.secondary ? <small>{row.secondary}</small> : null}
                    </div>
                    <div className="guess-reveal-guess">
                      <span className="guess-reveal-guess-label">{row.label}</span>
                      <span className={`guess-reveal-num${text ? " is-text" : ""}`}>{row.value}</span>
                      <span className="guess-reveal-points">+{row.points}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
