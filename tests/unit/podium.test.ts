import { describe, expect, it } from "vitest";
import { podiumPlaces, podiumScores } from "@/shared/scoring";

describe("podio", () => {
  it("abre más puestos cuando hay más gente", () => {
    expect(podiumPlaces(2)).toBe(1);
    expect(podiumPlaces(3)).toBe(2);
    expect(podiumPlaces(4)).toBe(3);
    expect(podiumPlaces(6)).toBe(4);
    expect(podiumPlaces(8)).toBe(5);
  });

  it("con 4, el primero saca uno más que el segundo y el último no suma", () => {
    expect(
      podiumScores([
        { id: "a", key: 0.1 },
        { id: "b", key: 0.4 },
        { id: "c", key: 1 },
        { id: "d", key: 3 },
      ]),
    ).toEqual({ a: 3, b: 2, c: 1 });
  });

  it("un empate no se come el puesto de atrás", () => {
    expect(
      podiumScores([
        { id: "a", key: 1 },
        { id: "b", key: 1 },
        { id: "c", key: 4 },
      ]),
    ).toEqual({ a: 2, b: 2, c: 1 });
  });
});
