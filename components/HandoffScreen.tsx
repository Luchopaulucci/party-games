"use client";

import { useLayoutEffect, useRef } from "react";
import { contrastText } from "@/shared/ui/colors";

function fitToBox(el: HTMLElement, maxPx: number) {
  const box = el.parentElement;
  if (!box) return;
  const style = getComputedStyle(box);
  const available = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (available <= 0) return;
  let size = maxPx;
  el.style.fontSize = `${size}px`;
  for (let i = 0; i < 6 && el.scrollWidth > available + 1 && size > 13; i++) {
    size = Math.max(13, size * ((available - 2) / el.scrollWidth));
    el.style.fontSize = `${size}px`;
  }
}

export function HandoffScreen({
  name,
  color,
  onReady,
}: {
  name: string;
  color: string;
  onReady: () => void;
}) {
  const ink = contrastText(color);
  const nameRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const fit = () => {
      const nameEl = nameRef.current;
      const buttonEl = buttonRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (nameEl) fitToBox(nameEl, Math.min(108, height * 0.22, Math.max(56, width * 0.2)));
      if (buttonEl) fitToBox(buttonEl, Math.min(28, Math.max(18, width * 0.045)));
    };
    fit();
    window.addEventListener("resize", fit);
    const boxes = [nameRef.current?.parentElement, buttonRef.current?.parentElement].filter(
      (el): el is HTMLElement => Boolean(el),
    );
    const observer = new ResizeObserver(fit);
    boxes.forEach((el) => observer.observe(el));
    void document.fonts?.ready.then(fit);
    return () => {
      window.removeEventListener("resize", fit);
      observer.disconnect();
    };
  }, [name]);

  return (
    <div className="handoff-screen" data-testid="handoff-screen" style={{ background: color, color: ink }}>
      <p className="kicker" style={{ color: ink, opacity: 0.8 }}>
        Sin mirar
      </p>
      <div className="handoff-copy">
        <p className="lead handoff-lead" style={{ color: ink }}>
          Pasale el teléfono a
        </p>
        <h1 className="handoff-name" style={{ color: ink }}>
          <span ref={nameRef}>{name}</span>
        </h1>
        <p className="lead handoff-lead" style={{ color: ink }}>
          Cuando lo tengas en la mano, tocá. Nadie más mira.
        </p>
      </div>
      <button
        className="btn btn-primary handoff-go"
        type="button"
        data-testid="handoff-continue"
        onClick={onReady}
      >
        <span ref={buttonRef}>Soy {name}</span>
      </button>
    </div>
  );
}
