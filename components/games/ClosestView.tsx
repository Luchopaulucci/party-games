"use client";

import { useState } from "react";
import { playerColor } from "@/components/PlayerList";
import { GuessSlider } from "@/components/play/GuessSlider";
import { CountUp } from "@/components/CountUp";
import { defaultGuess } from "@/shared/play/slider";
import type { ClosestPrivateView, ClosestPublicView } from "@/shared/games/closest/logic";
import { formatGuess } from "@/shared/play/slider";
import { formatRevealUnit, winnerHeadline } from "@/shared/ui/format";

export function isClosestReveal(view: unknown): view is ClosestPublicView {
  if (!view || typeof view !== "object") return false;
  const rec = view as { phase?: unknown; ranking?: unknown };
  return rec.phase === "reveal" && Array.isArray(rec.ranking);
}

function distanceCopy(distance: number, unit?: string): string {
  if (distance === 0) return "Le pegó justo";
  const amount = formatGuess(distance, unit);
  const suffix = formatRevealUnit(distance, unit);
  return suffix ? `A ${amount} ${suffix}` : `A ${amount}`;
}

function scalePercent(value: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return 50;
  return Math.min(100, Math.max(0, ((value - min) / span) * 100));
}

export function ClosestReveal({
  publicView,
  players,
}: {
  publicView: ClosestPublicView;
  players: { id: string; name: string; color?: string }[];
}) {
  const ranking = publicView.ranking ?? [];
  const answer = publicView.trueAnswer ?? 0;
  const best = ranking[0]?.distance;
  const winnerNames = ranking.filter((row) => row.distance === best).map((row) => nameOf(players, row.playerId));
  const min = publicView.sliderMin;
  const max = publicView.sliderMax;
  const answerAt = scalePercent(answer, min, max);

  return (
    <div className="guess-stage guess-reveal" data-testid="closest-reveal">
      <div className="guess-stage-board">
        <p className="guess-stage-kicker">La respuesta</p>
        <p className="guess-reveal-prompt">{publicView.prompt}</p>
        <div className="guess-slider-value">
          <CountUp to={answer} />
        </div>
        {publicView.blurb ? <p className="guess-reveal-unit">{publicView.blurb}</p> : null}
      </div>
      <div className="guess-card">
        <p className="guess-stage-meta">{winnerHeadline(winnerNames)}</p>
        <div className="guess-reveal-scale" aria-hidden="true">
          <span className="guess-reveal-mark" style={{ left: `${answerAt}%` }} />
          {ranking.map((row, i) => {
            const player = players.find((p) => p.id === row.playerId);
            return (
              <span
                className="guess-reveal-dot"
                key={row.playerId}
                style={{
                  left: `${scalePercent(row.guess, min, max)}%`,
                  background: playerColor(player ?? { id: row.playerId }, i),
                }}
              />
            );
          })}
        </div>
        <p className="guess-reveal-scale-caption">La raya naranja es la respuesta.</p>
        <div className="guess-reveal-list">
          {ranking.map((row, i) => {
            const player = players.find((p) => p.id === row.playerId);
            const name = nameOf(players, row.playerId);
            return (
              <div
                className={`guess-reveal-row${row.distance === best ? " is-best" : ""}`}
                key={row.playerId}
                data-testid="closest-guess"
              >
                <span className="swatch" style={{ background: playerColor(player ?? { id: row.playerId }, i) }} />
                <div className="meta">
                  <strong>{name}</strong>
                  <small>{distanceCopy(row.distance, publicView.unit)}</small>
                </div>
                <div className="guess-reveal-guess">
                  <span className="guess-reveal-guess-label">Contestó</span>
                  <span className="guess-reveal-num">{formatGuess(row.guess, publicView.unit)}</span>
                  <span className="guess-reveal-points">+{row.points}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function nameOf(players: { id: string; name: string }[], id: string) {
  return players.find((p) => p.id === id)?.name ?? "alguien";
}

export function ClosestView({
  publicView,
  privateView,
  isHost,
  youId,
  players,
  local,
  onAction,
}: {
  publicView: ClosestPublicView;
  privateView: ClosestPrivateView;
  isHost: boolean;
  youId: string;
  players: { id: string; name: string; color?: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const min = publicView.sliderMin ?? 0;
  const max = publicView.sliderMax ?? 100;
  const [value, setValue] = useState(() => defaultGuess(min, max));
  const who = (id: string) => nameOf(players, id);
  const youName = who(youId);
  const submitted = local ? null : (
    <p className="guess-stage-meta">
      Mandaron: {publicView.submittedIds.map(who).join(", ") || "nadie todavía. Qué vergüenza."}
    </p>
  );

  if (publicView.phase === "reveal") {
    return <ClosestReveal publicView={publicView} players={players} />;
  }

  if (privateView.guess != null) {
    return (
      <div className="guess-stage">
        <div className="guess-stage-board">
          <p className="guess-stage-name">{youName}</p>
          <div className="guess-stage-spacer" />
          <p className="guess-slider-value">{formatGuess(privateView.guess, publicView.unit)}</p>
        </div>
        <div className="guess-card">
          <p>Ya mandaste. Ahora a esperar como en el tráiler de la 9.</p>
          {submitted}
          {isHost ? (
            <button className="btn btn-primary" type="button" onClick={() => onAction("reveal")}>
              Revelar ahora (los que no mandaron, se joden)
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <GuessSlider
      stage
      playerName={youName}
      question={publicView.prompt}
      min={min}
      max={max}
      unit={publicView.unit}
      value={value}
      onChange={setValue}
    >
      <button className="btn btn-primary" type="button" onClick={() => onAction("guess", { value })}>
        Confirmar
      </button>
      {submitted}
    </GuessSlider>
  );
}
