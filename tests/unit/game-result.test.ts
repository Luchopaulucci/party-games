import { describe, expect, it } from "vitest";
import { chainEngine } from "@/shared/games/chain/logic";
import { emojiEngine } from "@/shared/games/emoji/logic";
import { phraseEngine } from "@/shared/games/phrase/logic";
import { reflexEngine } from "@/shared/games/reflex/logic";
import { triviaEngine } from "@/shared/games/trivia/logic";
import { mulberry32 } from "@/shared/rng";
import type { GameContext, TestSeed } from "@/shared/types";
import { buildGameResult } from "@/shared/ui/game-result";

const ids = ["a", "b"];
const players = [
  { id: "a", name: "nico" },
  { id: "b", name: "luna" },
];
const ctx = (seed: TestSeed = {}): GameContext => ({
  playerIds: ids,
  rng: mulberry32(2),
  seed,
  now: () => 1_000_000,
});

describe("cierre de ronda", () => {
  it("en reflejos el número grande es el tiempo y el objetivo va arriba", () => {
    const c = ctx({ target: 4 });
    let state = reflexEngine.createState(c);
    state = reflexEngine.reduce(state, { type: "start" }, "a", c);
    state = reflexEngine.reduce(state, { type: "stop", payload: { elapsed: 4 } }, "a", c);
    state = reflexEngine.reduce(state, { type: "start" }, "b", c);
    state = reflexEngine.reduce(state, { type: "stop", payload: { elapsed: 2 } }, "b", c);
    const model = buildGameResult("reflejos", reflexEngine.publicView(state), players);
    expect(model?.kicker).toBe("El objetivo");
    expect(model?.hero).toBe("4");
    expect(model?.rows.find((row) => row.playerId === "a")).toMatchObject({
      label: "Frenó",
      value: "4",
      secondary: "Le pegó justo",
      points: 2,
    });
    expect(model?.rows.find((row) => row.playerId === "b")?.points).toBe(0);
  });

  it("en trivia cada fila muestra lo que eligió", () => {
    const c = ctx({ prompt: "2+2", options: ["3", "4", "5", "22"], correct: 1 });
    let state = triviaEngine.createState(c);
    state = triviaEngine.reduce(state, { type: "answer", payload: { index: 1 } }, "a", c);
    state = triviaEngine.reduce(state, { type: "answer", payload: { index: 0 } }, "b", c);
    const model = buildGameResult("trivia", triviaEngine.publicView(state), players);
    expect(model?.hero).toBe("4");
    expect(model?.rows.find((row) => row.playerId === "a")).toMatchObject({ value: "4", points: 2, best: true });
    expect(model?.rows.find((row) => row.playerId === "b")).toMatchObject({ value: "3", points: 0, best: false });
  });

  it("en emoji el título es la peli y el texto queda en la fila", () => {
    const c = ctx({ prompt: "🦁👑", answer: "El Rey León" });
    let state = emojiEngine.createState(c);
    state = emojiEngine.reduce(state, { type: "guess", payload: { text: "rey leon" } }, "a", c);
    state = emojiEngine.reduce(state, { type: "guess", payload: { text: "shrek" } }, "b", c);
    const model = buildGameResult("emoji", emojiEngine.publicView(state), players);
    expect(model?.hero).toBe("El Rey León");
    expect(model?.rows.find((row) => row.playerId === "a")).toMatchObject({ value: "rey leon", points: 1 });
    expect(model?.rows.find((row) => row.playerId === "b")?.points).toBe(0);
  });

  it("en completa la frase el punto es el voto, aunque la frase esté repetida", () => {
    const ids = ["a", "b", "c"];
    const c = {
      playerIds: ids,
      rng: mulberry32(4),
      seed: { prompt: "hola ___" },
      now: () => 1_000_000,
    };
    let state = phraseEngine.createState(c);
    state = phraseEngine.reduce(state, { type: "write", payload: { text: "fernet" } }, "a", c);
    state = phraseEngine.reduce(state, { type: "write", payload: { text: "fernet" } }, "b", c);
    state = phraseEngine.reduce(state, { type: "write", payload: { text: "mate" } }, "c", c);
    while (state.phase === "present") state = phraseEngine.reduce(state, { type: "next" }, "a", c);
    state = phraseEngine.reduce(state, { type: "vote", payload: { answerId: "a-b" } }, "a", c);
    state = phraseEngine.reduce(state, { type: "vote", payload: { answerId: "a-a" } }, "b", c);
    state = phraseEngine.reduce(state, { type: "vote", payload: { answerId: "a-a" } }, "c", c);
    const model = buildGameResult("completa-frase", phraseEngine.publicView(state), [
      { id: "a", name: "Lucho" },
      { id: "b", name: "Meli" },
      { id: "c", name: "Coco" },
    ]);
    expect(model?.rows.find((row) => row.playerId === "a")).toMatchObject({ value: "2", points: 2 });
    expect(model?.rows.find((row) => row.playerId === "b")).toMatchObject({ value: "1", points: 1 });
    expect(model?.rows.find((row) => row.playerId === "c")).toMatchObject({ value: "0", points: 0 });
  });

  it("en cadena la frase queda en orden y dice quién escribió cada parte", () => {
    const ids = ["a", "b"];
    const c = {
      playerIds: ids,
      rng: mulberry32(5),
      seed: { word: "río" },
      now: () => 1_000_000,
    };
    let state = chainEngine.createState(c);
    state = chainEngine.reduce(state, { type: "word", payload: { text: "lleno de" } }, "a", c);
    state = chainEngine.reduce(state, { type: "word", payload: { text: "pitos waskeados" } }, "b", c);
    const model = buildGameResult("cadena", chainEngine.publicView(state), [
      { id: "a", name: "xokas" },
      { id: "b", name: "vegeta777" },
    ]);
    expect(model?.hero).toBe("río lleno de pitos waskeados");
    expect(model?.headline).toBe("");
    expect(model?.pieces?.map((piece) => [piece.text, piece.author])).toEqual([
      ["río", "Arranque"],
      ["lleno de", "xokas"],
      ["pitos waskeados", "vegeta777"],
    ]);
  });
});
