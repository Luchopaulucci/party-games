"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP } from "@/components/motion/register";
import { MOTION, prefersReducedMotion } from "@/lib/motion";
import { formatRevealUnit } from "@/shared/ui/format";
import { defaultGuess, formatGuess, nudgeGuess, snapGuess } from "@/shared/play/slider";

export function GuessSlider({
  question,
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  unit,
  stage = false,
  playerName,
  children,
}: {
  question: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  onChange?: (next: number) => void;
  unit?: string;
  stage?: boolean;
  playerName?: string;
  children?: ReactNode;
}) {
  const [inner, setInner] = useState(() => defaultGuess(min, max));
  const current = value ?? inner;
  const startY = useRef<number | null>(null);
  const startValue = useRef(current);
  const root = useRef<HTMLDivElement>(null);
  const swipeLabel = useRef<HTMLSpanElement>(null);
  const lineUp = useRef<HTMLSpanElement>(null);
  const lineDown = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLParagraphElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const fillTo = useRef<((n: number) => void) | null>(null);
  const span = max - min || 1;
  const ratio = Math.min(1, Math.max(0, (current - min) / span));

  function setValue(next: number) {
    const snapped = snapGuess(next, min, max, step);
    if (value === undefined) setInner(snapped);
    onChange?.(snapped);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    startY.current = event.clientY;
    startValue.current = current;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveSwipeLabel(clientY: number) {
    const label = swipeLabel.current;
    const up = lineUp.current;
    const down = lineDown.current;
    if (!label || !up || !down || startY.current == null || prefersReducedMotion()) return;
    const rail = label.parentElement;
    const limit = rail ? Math.max(28, rail.clientHeight / 2 - 24) : 72;
    const travel = Math.max(-limit, Math.min(limit, clientY - startY.current));
    const shift = travel / limit;
    gsap.killTweensOf([label, up, down]);
    gsap.set(up, { flexGrow: Math.max(0.15, 1 + shift) });
    gsap.set(down, { flexGrow: Math.max(0.15, 1 - shift) });
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (startY.current == null) return;
    const delta = startY.current - event.clientY;
    const ticks = Math.round(delta / 18);
    setValue(startValue.current + ticks * step);
    moveSwipeLabel(event.clientY);
  }

  function onPointerUp() {
    startY.current = null;
    const label = swipeLabel.current;
    const up = lineUp.current;
    const down = lineDown.current;
    const lines = [up, down].filter((node): node is HTMLSpanElement => node != null);
    if (lines.length === 0) return;
    gsap.killTweensOf(lines);
    if (prefersReducedMotion()) gsap.set(lines, { flexGrow: 1 });
    else gsap.to(lines, { flexGrow: 1, duration: 0.28, ease: "power2.out" });
  }

  useGSAP(
    () => {
      const fill = fillRef.current;
      if (!fill) return;
      gsap.set(fill, { scaleX: ratio });
      if (prefersReducedMotion()) {
        fillTo.current = (n) => gsap.set(fill, { scaleX: n });
        return;
      }
      fillTo.current = gsap.quickTo(fill, "scaleX", { duration: 0.16, ease: MOTION.ease });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      fillTo.current?.(ratio);
      const node = valueRef.current;
      if (!node || prefersReducedMotion()) return;
      gsap.fromTo(node, { scale: 1.05 }, { scale: 1, duration: 0.16, ease: MOTION.ease });
    },
    { scope: root, dependencies: [current, ratio] },
  );

  const nudgeClass = stage ? "guess-stage-nudge" : "btn btn-ghost";

  const nudges = (
    <div className={stage ? "guess-stage-nudges" : "row"} style={stage ? undefined : { width: "100%", maxWidth: 280 }}>
      <button
        type="button"
        className={nudgeClass}
        data-testid="slider-minus"
        aria-label="Bajar"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          setValue(nudgeGuess(current, -1, min, max, step));
        }}
      >
        −
      </button>
      <button
        type="button"
        className={nudgeClass}
        data-testid="slider-plus"
        aria-label="Subir"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          setValue(nudgeGuess(current, 1, min, max, step));
        }}
      >
        +
      </button>
    </div>
  );

  const unitLabel = formatRevealUnit(current, unit);

  const swipePad = (
    <div
      className="guess-slider-pad"
      data-testid="guess-swipe"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {nudges}
      {stage ? null : <p className="guess-swipe-hint">^ SWIPE v</p>}
    </div>
  );

  const valueBlock = (
    <>
      <p className="guess-slider-value" data-testid="guess-value" ref={valueRef}>
        {formatGuess(current, unit)}
      </p>
      {unitLabel ? <p className="guess-slider-unit">{unitLabel}</p> : null}
    </>
  );

  if (stage) {
    return (
      <div className="guess-slider guess-stage" data-testid="guess-slider" ref={root}>
        <div
          className="guess-stage-board"
          data-testid="guess-swipe"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {playerName ? <p className="guess-stage-name">{playerName}</p> : null}
          <div className="guess-stage-spacer" aria-hidden="true">
            <div className="guess-swipe-rail">
              <span className="guess-swipe-rail-mark">^</span>
              <span className="guess-swipe-rail-line" ref={lineUp} />
              <span className="guess-swipe-rail-label" ref={swipeLabel}>
                swipe
              </span>
              <span className="guess-swipe-rail-line" ref={lineDown} />
              <span className="guess-swipe-rail-mark">v</span>
            </div>
          </div>
          <div className="guess-stage-cluster">
            {nudges}
            {unitLabel ? <p className="guess-slider-unit">{unitLabel}</p> : null}
            <p className="guess-slider-value" data-testid="guess-value" ref={valueRef}>
              {formatGuess(current, unit)}
            </p>
            <span className="guess-stage-rule" aria-hidden="true" />
          </div>
        </div>
        <div className="guess-card" data-testid="guess-card">
          <p>{question}</p>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="guess-slider" data-testid="guess-slider" ref={root}>
      {valueBlock}
      <div className="guess-slider-track" aria-hidden>
        <span className="guess-slider-fill" ref={fillRef} />
      </div>
      {swipePad}
      <div className="guess-card" data-testid="guess-card">
        <p>{question}</p>
        {children}
      </div>
    </div>
  );
}
