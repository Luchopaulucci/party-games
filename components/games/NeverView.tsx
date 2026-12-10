"use client";

import type { NeverPrivateView, NeverPublicView } from "@/shared/games/never/logic";

export function NeverView({
  publicView,
  onAction,
}: {
  publicView: NeverPublicView;
  privateView: NeverPrivateView;
  isHost: boolean;
  youId: string;
  players: { id: string; name: string }[];
  onAction: (type: string, payload?: unknown) => void;
}) {
  if (publicView.phase === "done") return null;

  return (
    <div className="never-play">
      <p className="never-count">
        Carta {publicView.index + 1}/{publicView.total}
      </p>
      <div className="never-card" data-testid="never-card">
        <p className="prompt">{publicView.prompt}</p>
        <p className="lead">Un solo teléfono. El que sí, levanta.</p>
      </div>
      <button className="btn btn-primary never-next" type="button" onClick={() => onAction("next")}>
        Siguiente carta
      </button>
    </div>
  );
}
