"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { GameId, GameOptions } from "@/shared/types";
import { EMOJI_DIFFICULTIES, EMOJI_DIFFICULTY_LABEL } from "@/shared/games/emoji/puzzles";
import { WHOAMI_PACKS } from "@/shared/games/whoami/characters";

const TIMERS = [0, 30, 45, 60, 90];
const ROUNDS = [1, 3, 5, 8];

function OptionPicker<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = options.find((option) => option.value === value)?.label ?? "";

  useEffect(() => {
    if (!open) return;
    const panel = menu.current;
    const box = root.current?.getBoundingClientRect();
    if (panel && box) {
      const height = panel.offsetHeight;
      const spaceBelow = window.innerHeight - box.bottom;
      panel.classList.toggle("up", spaceBelow < height + 8 && box.top > height + 8);
    }
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="option-field">
      <span className="option-field-label">{label}</span>
      <div className={`option-picker${open ? " open" : ""}`} ref={root}>
        <button
          type="button"
          className="option-picker-trigger"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listId}
          onClick={() => setOpen((currentOpen) => !currentOpen)}
        >
          <span>{current}</span>
          <span className="option-picker-chevron" aria-hidden />
        </button>
        {open ? (
          <ul id={listId} className="option-picker-menu" role="listbox" ref={menu}>
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <li key={String(option.value)}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={selected ? "on" : ""}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export function RoomOptions({
  value,
  onChange,
  gameId,
  allowNight = false,
  roundsOnly = false,
}: {
  value: GameOptions;
  onChange: (next: GameOptions) => void;
  gameId?: GameId | null;
  allowNight?: boolean;
  roundsOnly?: boolean;
}) {
  const showImpostors = !roundsOnly && (!gameId || gameId === "impostor");
  const showSpies = !roundsOnly && (!gameId || gameId === "espia");

  if (roundsOnly) {
    return (
      <OptionPicker
        label="Rondas"
        value={value.rounds ?? 1}
        options={ROUNDS.map((n) => ({ value: n, label: n === 1 ? "Una" : `${n}` }))}
        onChange={(rounds) => onChange({ ...value, rounds })}
      />
    );
  }

  return (
    <div className="stack">
      {gameId === "emoji" ? (
        <OptionPicker
          label="Dificultad"
          value={value.difficulty ?? "todas"}
          options={EMOJI_DIFFICULTIES.map((id) => ({ value: id, label: EMOJI_DIFFICULTY_LABEL[id] }))}
          onChange={(difficulty) => onChange({ ...value, difficulty })}
        />
      ) : null}
      <p className="kicker">Extras de la sala</p>
      <div className={`extras-grid${showImpostors || showSpies ? " extras-grid-3" : ""}`}>
        <OptionPicker
          label="Timer"
          value={value.timerSec ?? 0}
          options={TIMERS.map((n) => ({ value: n, label: n === 0 ? "Sin timer" : `${n}s` }))}
          onChange={(timerSec) => onChange({ ...value, timerSec })}
        />
        <OptionPicker
          label="Rondas"
          value={value.rounds ?? 1}
          options={ROUNDS.map((n) => ({ value: n, label: n === 1 ? "Una" : `${n}` }))}
          onChange={(rounds) => onChange({ ...value, rounds })}
        />
        {showImpostors ? (
          <OptionPicker
            label="Impostores"
            value={value.impostorCount ?? 0}
            options={[
              { value: 0, label: "Auto" },
              { value: 1, label: "1" },
              { value: 2, label: "2" },
            ]}
            onChange={(impostorCount) => onChange({ ...value, impostorCount })}
          />
        ) : null}
        {showSpies ? (
          <OptionPicker
            label="Espías"
            value={value.spyCount ?? 0}
            options={[
              { value: 0, label: "Auto" },
              { value: 1, label: "1" },
              { value: 2, label: "2" },
            ]}
            onChange={(spyCount) => onChange({ ...value, spyCount })}
          />
        ) : null}
      </div>
      {gameId === "whoami" ? (
        <div className="stack">
          <p className="kicker">Filtros de ¿Quién soy?</p>
          <div className="chips">
            {WHOAMI_PACKS.map((pack) => {
              const selected = (value.packs?.length ? value.packs : WHOAMI_PACKS.map((p) => p.id)).includes(pack.id);
              return (
                <button
                  key={pack.id}
                  type="button"
                  className={`chip ${selected ? "on" : ""}`}
                  onClick={() => {
                    const current = value.packs?.length ? [...value.packs] : WHOAMI_PACKS.map((p) => p.id);
                    const next = current.includes(pack.id)
                      ? current.filter((id) => id !== pack.id)
                      : [...current, pack.id];
                    onChange({ ...value, packs: next.length ? next : [pack.id] });
                  }}
                >
                  {pack.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      {allowNight ? (
        <label className="player" style={{ display: "flex", justifyContent: "space-between" }}>
          <span>
            <strong>Noche de juegos</strong>
            <small>Encadena varios juegos y acumula puntos. El podio sale al final.</small>
          </span>
          <input
            type="checkbox"
            checked={Boolean(value.night)}
            onChange={(e) => onChange({ ...value, night: e.target.checked })}
            style={{ width: 22, height: 22, accentColor: "var(--color-carbon)" }}
          />
        </label>
      ) : null}
    </div>
  );
}

export function gameUsesCategories(gameId: GameId | null | undefined): boolean {
  return gameId === "closest";
}
