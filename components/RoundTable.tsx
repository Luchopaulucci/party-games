import { playerColor } from "@/components/PlayerList";
import type { RoundScore } from "@/shared/types";

export function RoundTable({
  players,
  rounds,
}: {
  players: { id: string; name: string; score: number; color?: string }[];
  rounds: RoundScore[];
}) {
  const totalFor = (id: string) => rounds.reduce((sum, round) => sum + (round.scores[id] ?? 0), 0);
  const ranked = [...players].sort((a, b) => totalFor(b.id) - totalFor(a.id) || a.name.localeCompare(b.name));
  return (
    <div className="round-table" data-testid="round-table">
      <p className="kicker">Las rondas</p>
      <div className="round-table-scroll">
        <table>
          <thead>
            <tr>
              <th />
              {rounds.map((_, index) => (
                <th key={index}>{index + 1}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((player, index) => (
              <tr key={player.id}>
                <th>
                  <span className="swatch" style={{ background: playerColor(player, index) }} />
                  {player.name}
                </th>
                {rounds.map((round, roundIndex) => (
                  <td key={roundIndex}>{round.scores[player.id] ?? 0}</td>
                ))}
                <td>{totalFor(player.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
