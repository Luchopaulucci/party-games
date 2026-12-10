import { describe, expect, it } from "vitest";
import { filterWhoAmI, WHOAMI_CHARACTERS } from "@/shared/games/whoami/characters";
import {
  guessMatches,
  whoamiEngine,
  type WhoAmIPrivateView,
  type WhoAmIPublicView,
  type WhoAmIState,
} from "@/shared/games/whoami/logic";
import { mulberry32 } from "@/shared/rng";
import type { GameContext } from "@/shared/types";

const ctx: GameContext = {
  playerIds: ["t", "p2", "p3"],
  rng: mulberry32(1),
  seed: { character: "Zlatan Testosterone", hint: "ego", targetId: "t" },
  now: () => 1,
};

function playTurn(state: WhoAmIState, guessed: boolean): WhoAmIState {
  const holder = state.currentId;
  const talking = whoamiEngine.reduce(state, { type: "ready" }, holder, ctx);
  const verdict = whoamiEngine.reduce(talking, { type: "timeout" }, holder, ctx);
  return whoamiEngine.reduce(verdict, { type: "verdict", payload: { guessed } }, holder, ctx);
}

describe("whoami", () => {
  it("acepta el apellido como acierto", () => {
    expect(guessMatches("testosterone", "Zlatan Testosterone")).toBe(true);
    expect(guessMatches("messi", "Zlatan Testosterone")).toBe(false);
  });

  it("al empezar el que le toca no ve el personaje", () => {
    const state = whoamiEngine.createState(ctx);
    const turn = whoamiEngine.privateView(state, "t") as WhoAmIPrivateView;
    const other = whoamiEngine.privateView(state, "p2") as WhoAmIPrivateView;
    const pub = JSON.stringify(whoamiEngine.publicView(state));
    expect(state.phase).toBe("place");
    expect(turn.isTurn).toBe(true);
    expect(turn.character).toBeNull();
    expect(other.character).toBe("Zlatan Testosterone");
    expect(pub).not.toContain("Zlatan");
  });

  it("cada uno tiene un turno hablado y el acierto suma un punto", () => {
    let state = whoamiEngine.createState(ctx);
    state = playTurn(state, true);
    expect(state.phase).toBe("place");
    expect(state.currentId).toBe("p2");
    expect(state.turns).toEqual([{ playerId: "t", character: "Zlatan Testosterone", guessed: true }]);
    expect((whoamiEngine.privateView(state, "p2") as WhoAmIPrivateView).character).toBeNull();

    state = playTurn(state, false);
    state = playTurn(state, true);
    expect(whoamiEngine.isFinished(state)).toBe(true);
    expect(whoamiEngine.scores(state)).toEqual({ t: 1, p3: 1 });
    expect((whoamiEngine.publicView(state) as WhoAmIPublicView).turns).toHaveLength(3);
  });

  it("filtra packs reales y un veredicto fuera de tiempo no cierra", () => {
    expect(filterWhoAmI(["futbolistas"]).every((c) => c.pack === "futbolistas")).toBe(true);
    expect(
      WHOAMI_CHARACTERS.every((c) =>
        ["futbolistas", "famosos", "bandas", "actores", "dibujos", "superheroes"].includes(c.pack),
      ),
    ).toBe(true);
    const filtered = whoamiEngine.createState({
      playerIds: ["t", "p2", "p3"],
      rng: mulberry32(8),
      options: { packs: ["futbolistas"] },
      now: () => 1,
    });
    expect(WHOAMI_CHARACTERS.find((c) => c.id === filtered.characterId)?.pack).toBe("futbolistas");
    const state = whoamiEngine.createState(ctx);
    const ignored = whoamiEngine.reduce(state, { type: "verdict", payload: { guessed: true } }, "t", ctx);
    expect(ignored.phase).toBe("place");
    expect(ignored.turns).toHaveLength(0);
  });
});
