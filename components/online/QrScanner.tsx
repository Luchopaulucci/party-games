"use client";

import { useEffect, useRef, useState } from "react";

export function QrScanner({
  onCode,
  onClose,
}: {
  onCode: (raw: string) => boolean;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState("Apuntá al código de la sala.");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let stopped = false;
    let controls: { stop: () => void } | null = null;

    void (async () => {
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        if (stopped) return;
        const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 250 });
        controls = await reader.decodeFromConstraints(
          { audio: false, video: { facingMode: { ideal: "environment" } } },
          video,
          (result) => {
            if (stopped || !result) return;
            const accepted = onCodeRef.current(result.getText());
            if (accepted) {
              stopped = true;
              controls?.stop();
              return;
            }
            setHint("Ese código no abre una sala. Probá con el QR de Party Pack.");
          },
        );
        if (stopped) controls.stop();
      } catch (err) {
        if (stopped) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError") {
          setError("La cámara está bloqueada. Habilitala para escanear.");
          return;
        }
        if (name === "NotFoundError") {
          setError("Este celu no tiene cámara.");
          return;
        }
        setError("No se pudo abrir la cámara.");
      }
    })();

    return () => {
      stopped = true;
      controls?.stop();
    };
  }, []);

  return (
    <div className="scan-sheet" role="dialog" aria-modal="true" aria-label="Escanear código">
      <video ref={videoRef} className="scan-video" muted playsInline autoPlay />
      <div className="scan-frame" aria-hidden="true" />
      <div className="scan-bar">
        <p>{error ?? hint}</p>
        <button className="btn btn-gold" type="button" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}
