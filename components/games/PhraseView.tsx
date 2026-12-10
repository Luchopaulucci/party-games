"use client";

import { useState } from "react";
import { RandomReader } from "@/components/play/RandomReader";
import { RoundReveal } from "@/components/play/RoundReveal";
import type { PhrasePrivateView, PhrasePublicView } from "@/shared/games/phrase/logic";

function PhraseVote({
  prompt,
  answers,
  myAnswerId,
  myVote,
  local,
  onAction,
}: {
  prompt: string;
  answers: { id: string; text: string }[];
  myAnswerId: string | null;
  myVote: string | null;
  local: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const [pick, setPick] = useState<string | null>(myVote);
  return (
    <div className="stack phrase-play">
      <p className="phrase-prompt">{prompt}</p>
      <p className="phrase-note">
        {local ? "Votá la más graciosa. No mires lo que eligió el de antes." : "Votá la más graciosa. El último voto revela."}
      </p>
      <div className="stack phrase-options">
        {answers.map((a) => {
          const mine = a.id === myAnswerId;
          const selected = pick === a.id && !mine;
          return (
            <button
              key={a.id}
              className={`btn phrase-option${mine ? " is-own" : ""}${selected ? " is-mine" : ""}`}
              type="button"
              data-testid="phrase-answer"
              data-own={mine ? "1" : "0"}
              disabled={mine || (!local && myVote != null)}
              onClick={() => {
                if (mine) return;
                if (local) setPick(a.id);
                else onAction("vote", { answerId: a.id });
              }}
            >
              {a.text}
              {mine ? " · tu frase" : ""}
            </button>
          );
        })}
      </div>
      {local ? (
        <button
          className="btn btn-primary"
          type="button"
          data-testid="phrase-cast-vote"
          disabled={!pick || pick === myAnswerId}
          onClick={() => onAction("vote", { answerId: pick })}
        >
          Listo, pasá el celu
        </button>
      ) : null}
    </div>
  );
}

export function PhraseView({
  publicView,
  privateView,
  players,
  local,
  onAction,
}: {
  publicView: PhrasePublicView;
  privateView: PhrasePrivateView;
  isHost: boolean;
  players: { id: string; name: string; color?: string }[];
  local?: boolean;
  onAction: (type: string, payload?: unknown) => void;
}) {
  const [text, setText] = useState("");
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "alguien";
  const reader = players.find((p) => p.id === publicView.readerId);

  if (publicView.phase === "reveal") {
    const best = [...(publicView.totals ?? [])].sort((a, b) => b.count - a.count)[0];
    const winner = publicView.answers?.find((a) => a.id === best?.id);
    return (
      <RoundReveal
        title="La mejor"
        headline={winner?.text ?? publicView.prompt}
        lines={[
          winner?.playerId ? `De ${nameOf(winner.playerId)}` : "",
          ...(publicView.answers ?? []).map((a) => {
            const votes = publicView.totals?.find((t) => t.id === a.id)?.count ?? 0;
            return `${a.text} — ${a.playerId ? nameOf(a.playerId) : "?"} (${votes})`;
          }),
        ].filter(Boolean)}
      />
    );
  }

  if (publicView.phase === "present") {
    return (
      <div className="stack phrase-play">
        <p className="phrase-prompt">{publicView.prompt}</p>
        {!local && reader ? (
          <RandomReader name={reader.name} color={reader.color} prompt="Lee las respuestas en voz alta" />
        ) : (
          <p className="phrase-note">Salen de a una. Cuando terminen, eligen la mejor entre todos.</p>
        )}
        <div className="phrase-show">
          <p className="kicker">
            Respuesta {(publicView.showIndex ?? 0) + 1}/{publicView.showTotal ?? 0}
          </p>
          <p className="phrase-show-text">{publicView.currentAnswer?.text}</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => onAction("next")}>
          {(publicView.showIndex ?? 0) + 1 >= (publicView.showTotal ?? 0) ? "A votar la mejor" : "Siguiente"}
        </button>
      </div>
    );
  }

  if (publicView.phase === "vote") {
    return (
      <PhraseVote
        prompt={publicView.prompt}
        answers={publicView.answers ?? []}
        myAnswerId={privateView.myAnswerId}
        myVote={privateView.myVote}
        local={Boolean(local)}
        onAction={onAction}
      />
    );
  }

  return (
    <div className="stack phrase-play">
      <p className="phrase-prompt">{publicView.prompt}</p>
      {privateView.myAnswer ? (
        <div className="notice phrase-sent">Mandaste “{privateView.myAnswer}”. Pasá el celu o esperá al resto.</div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            onAction("write", { text });
            setText("");
          }}
        >
          <label className="phrase-field">
            Completá
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="El cierre más sucio que se te ocurra" />
          </label>
          <button className="btn btn-primary" type="submit">
            {local ? "Mandar y pasar" : "Mandar"}
          </button>
        </form>
      )}
      <p className="phrase-count">
        Escribieron: {publicView.submittedIds.length}/{players.length}
      </p>
    </div>
  );
}
