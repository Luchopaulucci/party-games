import type { ScoreMap } from "./types";

export interface RankedFinish {
  id: string;
  /** Menor es mejor. */
  key: number;
}

/** Cuántos puestos suman. Crece con la mesa, y el último queda afuera si hay 3 o más. */
export function podiumPlaces(count: number): number {
  if (count <= 1) return count;
  if (count === 2) return 1;
  return Math.min(count - 1, Math.ceil(count * 0.6));
}

/**
 * Reparte puntos entre los primeros. El primero saca uno más que el segundo,
 * no una diferencia enorme. Si empatan, los dos se quedan con ese puesto.
 */
export function podiumScores(ranked: RankedFinish[]): ScoreMap {
  const sorted = [...ranked].sort((a, b) => a.key - b.key || a.id.localeCompare(b.id));
  const places = podiumPlaces(sorted.length);
  const top = places <= 1 ? 2 : places;
  const out: ScoreMap = {};
  let slot = 0;
  let index = 0;
  while (index < sorted.length && slot < places) {
    const key = sorted[index]!.key;
    const points = top - slot;
    while (index < sorted.length && sorted[index]!.key === key) {
      out[sorted[index]!.id] = points;
      index += 1;
    }
    slot += 1;
  }
  return out;
}
