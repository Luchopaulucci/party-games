"use client";

import { useEffect, useRef, useState } from "react";
import { RoundReveal } from "@/components/play/RoundReveal";
import type { ReflexPrivateView, ReflexPublicView, ReflexStop } from "@/shared/games/reflex/logic";

function centiseconds(ms: number): number {
  return Math.round(ms / 10) / 100;
}

export function isReflexReveal(view: unknown): view is ReflexPublicView & { results: ReflexStop[] } {
  if (!view || typeof view !== "object") return false;
  const rec = view as { phase?: unknown; target?: unknown; results?: unknown };
  return rec.phase === "done" && typeof rec.target === "number" && Array.isArray(rec.results);
}

export function ReflexView({
  publicView,
  privateView,
  players,
  onAction,
  local,
}: {
  publicView: ReflexPublicView;
  privateView: ReflexPrivateView;
  isHost: boolean;
  players: { id: string; name: string }[];
  onAction: (type: string, payload?: unknown) => void;
  local?: boolean;
}) {
  const startedAt = useRef<number | null>(null);
  const [running, setRunning] = useState(false);
  const [shown, setShown] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "alguien";
  const live = held ?? privateView.myElapsed ?? shown;
  const showingTime = held != null || privateView.myElapsed != null;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = () => {
      const start = startedAt.current;
      if (start != null) {
        const next = centiseconds(performance.now() - start);
        setShown((current) => (current === next ? current : next));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  if (publicView.phase === "done") {
    const winner = publicView.winnerId ? nameOf(publicView.winnerId) : "nadie";
    return (
      <RoundReveal
        title="El objetivo"
        headline={`${publicView.target.toFixed(2)}s`}
        lines={[
          `Más cerca: ${winner}`,
          ...(publicView.results ?? []).map(
            (row) => `${nameOf(row.playerId)}: ${row.elapsed.toFixed(2)}s (a ${row.distance.toFixed(2)})`,
          ),
        ]}
      />
    );
  }

  function press() {
    if (privateView.myElapsed != null) return;
    if (!privateView.started && !running) {
      startedAt.current = performance.now();
      setShown(0);
      setRunning(true);
      onAction("start");
      return;
    }
    const start = startedAt.current ?? performance.now();
    const elapsed = (performance.now() - start) / 1000;
    const snapped = centiseconds(elapsed * 1000);
    setShown(snapped);
    setRunning(false);
    if (local) {
      setHeld(snapped);
      return;
    }
    onAction("stop", { elapsed });
  }

  const hint = showingTime
    ? "Tu tiempo"
    : running
      ? "Frená cuando esté cerca"
      : "Frená lo más cerca posible";

  return (
    <div className="reflex-stage">
      <div className="reflex-core">
        <p className="kicker kicker-single" data-testid="reflex-hint">
          {hint}
        </p>
        <p className="reflex-target" data-testid="reflex-target">
          Objetivo {publicView.target.toFixed(2)}
        </p>
        <p className="reflex-live" data-testid="reflex-live">
          {live.toFixed(2)}
        </p>
        {showingTime && !local ? <p className="reflex-note">Esperá al resto.</p> : null}
      </div>
      {local && held != null ? (
        <button className="btn btn-primary reflex-go" type="button" data-testid="reflex-pass" onClick={() => onAction("stop", { elapsed: held })}>
          Pasar el celu
        </button>
      ) : (
        <button
          className="btn btn-primary reflex-go"
          type="button"
          data-testid="reflex-button"
          disabled={privateView.myElapsed != null}
          onClick={press}
        >
          {privateView.myElapsed != null ? "Listo" : running || privateView.started ? "Frená" : "Arrancá"}
        </button>
      )}
    </div>
  );
}
