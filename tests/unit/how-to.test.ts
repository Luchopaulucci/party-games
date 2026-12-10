import { describe, expect, it } from "vitest";
import { parseHowTo } from "@/shared/ui/how-to";
import { GAME_CATALOG } from "@/shared/games/registry";

describe("parseHowTo", () => {
  it("parte Local y Red en filas y deja el resto como intro", () => {
    expect(
      parseHowTo(
        "Cada uno mira si es impostor o no. Cuando todos dan OK arranca el reloj. Local: señalan y la app revela. Red: votan y se revela.",
      ),
    ).toEqual({
      intro: "Cada uno mira si es impostor o no. Cuando todos dan OK arranca el reloj.",
      modes: [
        { label: "Local", body: "señalan y la app revela." },
        { label: "Red", body: "votan y se revela." },
      ],
    });
  });

  it("arranca directo en Local y Red", () => {
    expect(
      parseHowTo("Local: se pasa el celu y cada uno vota. Red: una persona lee y los demás votan. Solo totales."),
    ).toEqual({
      intro: "",
      modes: [
        { label: "Local", body: "se pasa el celu y cada uno vota." },
        { label: "Red", body: "una persona lee y los demás votan. Solo totales." },
      ],
    });
  });

  it("trata En red como Red", () => {
    expect(parseHowTo("Una o dos palabras por persona. En red: le llega a cada uno por turno.")).toEqual({
      intro: "Una o dos palabras por persona.",
      modes: [{ label: "Red", body: "le llega a cada uno por turno." }],
    });
  });

  it("deja el texto entero si no hay modos", () => {
    expect(parseHowTo("Leé, tocá una de las 4. Cuando todos mandan, se ve la buena.")).toEqual({
      intro: "Leé, tocá una de las 4. Cuando todos mandan, se ve la buena.",
      modes: [],
    });
  });

  it("parte Local/Red en todos los howTo del catálogo que los mencionan", () => {
    const withModes = GAME_CATALOG.filter((game) => /(?:Local|Red|En red)\s*:/i.test(game.howTo));
    expect(withModes.length).toBeGreaterThan(0);
    for (const game of withModes) {
      const parsed = parseHowTo(game.howTo);
      expect(parsed.modes.length, game.id).toBeGreaterThan(0);
      expect(parsed.modes.every((mode) => mode.body.length > 0), game.id).toBe(true);
    }
  });
});
