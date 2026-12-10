"use client";

import { useId, useMemo, useRef, useState } from "react";
import { gsap, useGSAP } from "@/components/motion/register";
import { prefersReducedMotion } from "@/lib/motion";
import { parseHowTo } from "@/shared/ui/how-to";

const FOLD = 0.4;

export function HowToPlay({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const parsed = useMemo(() => parseHowTo(text), [text]);

  const { contextSafe } = useGSAP(
    () => {
      if (panel.current) gsap.set(panel.current, { height: 0 });
      if (body.current) gsap.set(body.current, { opacity: 0 });
    },
    { scope: root, dependencies: [] },
  );

  const toggle = contextSafe(() => {
    const next = !openRef.current;
    openRef.current = next;
    setOpen(next);

    const panelEl = panel.current;
    const copy = body.current;
    const below = root.current?.nextElementSibling as HTMLElement | null;
    if (!panelEl) return;

    if (prefersReducedMotion()) {
      gsap.set(panelEl, { height: next ? "auto" : 0 });
      if (copy) gsap.set(copy, { opacity: next ? 1 : 0 });
      return;
    }

    const first = below?.getBoundingClientRect().top ?? 0;

    gsap.set(panelEl, { height: next ? "auto" : 0 });
    panelEl.offsetHeight;

    if (!below) {
      if (copy) {
        gsap.to(copy, {
          opacity: next ? 1 : 0,
          duration: next ? 0.28 : 0.16,
          ease: "power2.out",
          overwrite: true,
        });
      }
      return;
    }

    const dy = first - below.getBoundingClientRect().top;
    gsap.set(below, { y: dy, force3D: true });
    gsap.to(below, {
      y: 0,
      duration: FOLD,
      ease: "power2.out",
      overwrite: true,
      force3D: true,
      onComplete: () => {
        gsap.set(below, { clearProps: "transform" });
      },
    });

    if (copy) {
      gsap.to(copy, {
        opacity: next ? 1 : 0,
        duration: next ? 0.28 : 0.16,
        ease: "power2.out",
        overwrite: true,
      });
    }
  });

  return (
    <div className="how-to-wrap" ref={root}>
      <button
        ref={btn}
        className="btn btn-ghost how-to"
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
      >
        ¿Cómo se juega?
      </button>
      <div
        id={panelId}
        ref={panel}
        className="how-to-panel"
        aria-hidden={!open}
      >
        <div ref={body} className="how-to-body">
          {parsed.intro ? <p className="lead">{parsed.intro}</p> : null}
          {parsed.modes.map((mode, i) => (
            <div
              key={`${mode.label}-${i}`}
              className={`how-to-mode how-to-mode-${mode.label === "Local" ? "local" : "red"}`}
            >
              <span className="how-to-mode-label">{mode.label}</span>
              <p>{mode.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
