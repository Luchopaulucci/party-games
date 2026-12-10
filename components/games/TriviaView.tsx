"use client";

import type { TriviaPrivateView, TriviaPublicView } from "@/shared/games/trivia/logic";

export function TriviaView({
  publicView,
  privateView,
  local,
  onAction,
}: {
  publicView: TriviaPublicView;
  privateView: TriviaPrivateView;
  isHost: boolean;
  local?: boolean;
  players: { id: string }[];
  onAction: (type: string, payload?: unknown) => void;
}) {
  if (publicView.phase === "reveal") {
    return (
      <div className="stack trivia-play">
        <p className="prompt trivia-prompt">{publicView.prompt}</p>
        <p className="lead trivia-answer">La buena era: {publicView.options[publicView.correct ?? 0]}</p>
      </div>
    );
  }

  return (
    <div className="stack trivia-play">
      <p className="lead trivia-kicker">Preguntados express. Pensá menos, tocá más.</p>
      <p className="prompt trivia-prompt">{publicView.prompt}</p>
      <div className="stack trivia-options">
        {publicView.options.map((opt, i) => (
          <button
            key={opt}
            className={`btn trivia-option${privateView.myAnswer === i ? " is-mine" : ""}`}
            type="button"
            data-testid="trivia-option"
            disabled={privateView.myAnswer !== null}
            onClick={() => onAction("answer", { index: i })}
          >
            {opt}
            {privateView.myAnswer === i ? " · tu palo" : ""}
          </button>
        ))}
      </div>
      {local ? null : (
        <p className="lead trivia-kicker">Ya contestaron {publicView.submittedIds.length}</p>
      )}
    </div>
  );
}
