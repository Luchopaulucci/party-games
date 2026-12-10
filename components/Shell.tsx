"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ConfirmExit } from "@/components/ConfirmExit";
import { ScreenMotion } from "@/components/motion/ScreenMotion";
import { gsap, useGSAP } from "@/components/motion/register";
import { brandUsesConfirm } from "@/lib/exit-guard";
import { prefersReducedMotion } from "@/lib/motion";
import type { GameId } from "@/shared/types";
import { gameSticker } from "@/shared/ui/stickers";

function Wordmark({ brandRef }: { brandRef: RefObject<HTMLSpanElement | null> }) {
  return (
    <span className="wordmark">
      <span className="wordmark-party">Party</span>
      <span className="wordmark-pack" ref={brandRef}>
        Pack
      </span>
    </span>
  );
}

export function Shell({
  children,
  backHref = "/",
  kicker,
  onExit,
  exitBody,
  gameId,
}: {
  children: ReactNode;
  backHref?: string;
  kicker?: string;
  onExit?: () => void;
  exitBody?: string;
  gameId?: GameId;
}) {
  const [ask, setAsk] = useState(false);
  const leaving = useRef(false);
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;
  const confirmExit = brandUsesConfirm(onExit);
  const brandRef = useRef<HTMLSpanElement>(null);
  const skin = gameId ? gameSticker(gameId) : null;

  useGSAP(
    () => {
      const mark = brandRef.current;
      if (!mark || prefersReducedMotion()) return;
      gsap.to(mark, {
        autoAlpha: 0.7,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: brandRef },
  );

  useEffect(() => {
    if (!confirmExit) return;

    const onPop = () => {
      if (leaving.current) return;
      history.pushState({ previaGuard: true }, "");
      setAsk(true);
    };
    history.pushState({ previaGuard: true }, "");
    window.addEventListener("popstate", onPop);

    const onBefore = (event: BeforeUnloadEvent) => {
      if (leaving.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBefore);

    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("beforeunload", onBefore);
    };
  }, [confirmExit]);

  function requestExit() {
    setAsk(true);
  }

  function confirm() {
    leaving.current = true;
    setAsk(false);
    const leave = () => onExitRef.current?.();
    if (typeof history.state === "object" && history.state?.previaGuard) {
      let ran = false;
      const runOnce = () => {
        if (ran) return;
        ran = true;
        window.removeEventListener("popstate", runOnce);
        leave();
      };
      window.addEventListener("popstate", runOnce);
      window.setTimeout(runOnce, 50);
      history.back();
      return;
    }
    leave();
  }

  return (
    <div
      className="shell"
      data-game-skin={gameId}
      style={
        skin
          ? ({
              "--game-fill": skin.fill,
              "--game-ink": skin.ink,
            } as CSSProperties)
          : undefined
      }
    >
      <div className="topbar">
        <span className="topbar-blob topbar-blob-ember" aria-hidden="true" />
        <span className="topbar-blob topbar-blob-mint" aria-hidden="true" />
        <span className="topbar-blob topbar-blob-sun" aria-hidden="true" />
        <span className="topbar-blob topbar-blob-lavender" aria-hidden="true" />
        {confirmExit ? (
          <button type="button" className="brand" data-testid="brand-exit" onClick={requestExit}>
            <Wordmark brandRef={brandRef} />
            {kicker ? <span className="brand-kicker" title={kicker}>{kicker}</span> : null}
          </button>
        ) : (
          <Link href={backHref} className="brand" data-testid="brand-link">
            <Wordmark brandRef={brandRef} />
            {kicker ? <span className="brand-kicker" title={kicker}>{kicker}</span> : null}
          </Link>
        )}
        {onExit ? (
          <button className="btn btn-ghost btn-exit" type="button" data-testid="exit-button" onClick={requestExit}>
            Salir
          </button>
        ) : null}
      </div>
      <ScreenMotion replay={kicker}>{children}</ScreenMotion>
      <ConfirmExit
        open={ask}
        body={exitBody}
        onCancel={() => setAsk(false)}
        onConfirm={confirm}
      />
    </div>
  );
}
