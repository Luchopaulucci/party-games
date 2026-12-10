"use client";

import { useEffect, useState } from "react";
import { GuessSlider } from "@/components/play/GuessSlider";
import { RoundReveal } from "@/components/play/RoundReveal";
import { defaultGuess } from "@/shared/play/slider";
import type { HigherLowerPrivateView, HigherLowerPublicView } from "@/shared/games/higherlower/logic";

const RESULT_COPY = {
  mas: "es MÁS que eso",
  menos: "es MENOS que eso",
  justo: "justo. Un genio.",
  pasado: "te pasaste del rango, crack",
} as const;

export function HigherLowerView({
  publicView,
  privateView,
  players,
  local,
  onAction,
}: {
  publicView: HigherLowerPublicView;
  privateView: HigherLowerPrivateView;
  isHost: boolean;
  players: { id: string; name: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const lo = publicView.min + 1;
  const hi = Math.max(lo, publicView.max - 1);
  const [value, setValue] = useState(() => defaultGuess(lo, hi));
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "alguien";

  useEffect(() => {
    setValue(defaultGuess(publicView.min + 1, Math.max(publicView.min + 1, publicView.max - 1)));
  }, [publicView.min, publicView.max, publicView.currentPlayerId]);

  if (publicView.phase === "done") {
    return (
      <RoundReveal
        title="El número"
        headline={publicView.prompt}
        value={publicView.secret}
        lines={[
          publicView.winnerId
            ? `La clavó ${nameOf(publicView.winnerId)}. Un poco de respeto.`
            : "Nadie la vio. El número se fue solo, como el último bondi.",
          publicView.blurb ?? "",
        ].filter(Boolean)}
      />
    );
  }

  if (privateView.isYourTurn) {
    return (
      <GuessSlider
        stage
        playerName={nameOf(publicView.currentPlayerId)}
        question={publicView.prompt}
        min={lo}
        max={hi}
        value={value}
        onChange={setValue}
      >
        {publicView.guesses.length > 0 ? (
          <div className="hl-log">
            {publicView.guesses.map((g, i) => (
              <p key={`${g.playerId}-${i}`}>
                <b>{nameOf(g.playerId)}</b> {g.value} · {RESULT_COPY[g.result]}
              </p>
            ))}
          </div>
        ) : null}
        <p className="guess-stage-meta">
          Entre {publicView.min} y {publicView.max}, sin los bordes.
        </p>
        <button className="btn btn-primary" type="button" onClick={() => onAction("guess", { value })}>
          {local ? "Pasar el celu" : "Mandale"}
        </button>
      </GuessSlider>
    );
  }

  return (
    <div className="stack guess-screen">
      {local ? (
        <button className="btn btn-primary" type="button" onClick={() => onAction("pass-phone")}>
          Pasar el celu
        </button>
      ) : (
        <div className="notice">No es tu turno. Disfrutá el chamuyo ajeno.</div>
      )}
    </div>
  );
}
