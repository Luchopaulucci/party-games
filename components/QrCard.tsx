"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCard({ value, code }: { value: string; code: string }) {
  const [src, setSrc] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, {
      width: 240,
      margin: 1,
      color: { dark: "#ffffff", light: "#000000" },
    }).then((url) => {
      if (alive) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [value]);

  async function copyLink() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    }
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function shareLink() {
    const payload = {
      title: `Party Pack · ${code}`,
      text: `Entrá a la sala ${code}`,
      url: value,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${payload.text} ${value}`)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="stack">
      <div className="qr-panel">
        <div className="code">{code}</div>
        <div className="qr">
          {src ? (
            // QR en data URL; next/image no aporta acá.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={`QR sala ${code}`} width={220} height={220} />
          ) : (
            <p>Armando el QR…</p>
          )}
        </div>
      </div>
      <div className="join-share">
        <button className="join-link" type="button" title={value} onClick={() => void copyLink()}>
          {copied ? "Copiado" : value}
        </button>
        <button className="btn join-share-btn" type="button" onClick={() => void shareLink()}>
          Compartir
        </button>
      </div>
    </div>
  );
}
