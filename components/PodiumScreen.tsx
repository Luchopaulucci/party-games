import { playerColor } from "@/components/PlayerList";

export interface PodiumRound {
  kicker: string;
  value: string;
  unit?: string;
  rows: { playerId: string; primary: string; secondary: string }[];
}

export function PodiumScreen({
  players,
  youId,
  nightLabel,
  round,
}: {
  players: { id: string; name: string; score: number; color?: string }[];
  youId?: string;
  nightLabel?: string | null;
  round?: PodiumRound | null;
}) {
  const byId = new Map(players.map((player) => [player.id, player]));
  const ranked = round
    ? [
        ...round.rows.map((row) => byId.get(row.playerId)).filter((player) => player != null),
        ...players
          .filter((player) => !round.rows.some((row) => row.playerId === player.id))
          .sort((a, b) => a.name.localeCompare(b.name)),
      ]
    : [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const top = ranked[0];
  const tied = top ? ranked.filter((player) => player.score === top.score).length > 1 : false;
  const detailOf = (id: string) => round?.rows.find((row) => row.playerId === id);

  return (
    <div className="podium">
      {round ? (
        <div className="result-target">
          <p className="kicker">{round.kicker}</p>
          <p className="result-target-num">
            {round.value}
            {round.unit ? <span>{round.unit}</span> : null}
          </p>
        </div>
      ) : null}
      {nightLabel ? <p className="kicker">{nightLabel}</p> : null}
      <h2 className="podium-title">El podio</h2>
      <p className="podium-winner">
        {top ? (tied ? "Quedaron empatados" : `${top.name} se la lleva`) : "Nadie sumó"}
      </p>
      <div className="podium-list">
        {ranked.map((player, index) => {
          const detail = detailOf(player.id);
          const place = index === 0 ? "1" : index === 1 ? "2" : index === 2 ? "3" : "rest";
          return (
            <div className={`podium-row is-${place}`} key={player.id}>
              <span className="swatch" style={{ background: playerColor(player, index) }} />
              <div className="podium-who">
                <strong>
                  {index + 1}. {player.name}
                  {player.id === youId ? " (vos)" : ""}
                </strong>
                {detail ? <small>{detail.secondary}</small> : null}
              </div>
              <div className="podium-figures">
                {detail ? <span className="podium-time">{detail.primary}</span> : null}
                <span className="podium-points">
                  {player.score}
                  <small>pts</small>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
