"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { OnlineUnavailable } from "@/components/online/OnlineUnavailable";
import { QrScanner } from "@/components/online/QrScanner";
import { Shell } from "@/components/Shell";
import { useOnlineAccess } from "@/lib/online-access";
import { codeFromScan, roomPagePath } from "@/lib/room-url";
import { readSession } from "@/lib/session";
import { parseGameId } from "@/shared/games/browse";

function JoinForm() {
  const params = useSearchParams();
  const router = useRouter();
  const access = useOnlineAccess();
  const preset = (params.get("code") ?? "").toUpperCase();
  const [name, setName] = useState("");
  const [code, setCode] = useState(preset);
  const [scanning, setScanning] = useState(false);
  const [scanNote, setScanNote] = useState<string | null>(null);

  useEffect(() => {
    if (!preset) return;
    setCode(preset);
    const existing = readSession(preset);
    if (existing?.name) setName(existing.name);
  }, [preset]);

  function goJoin() {
    const clean = name.trim();
    if (clean.length < 2) return;
    if (code.trim().length < 4) return;
    const room = code.trim().toUpperCase();
    const session = readSession(room);
    router.push(roomPagePath({ code: room, name: clean, game: parseGameId(params.get("game")), resume: Boolean(session) }));
  }

  function acceptScan(raw: string) {
    const found = codeFromScan(raw);
    if (!found) return false;
    setCode(found.code);
    setScanning(false);
    const clean = name.trim();
    if (clean.length < 2) {
      setScanNote("Código listo. Poné tu nombre para entrar.");
      return true;
    }
    setScanNote(null);
    const session = readSession(found.code);
    router.push(
      roomPagePath({
        code: found.code,
        name: clean,
        game: parseGameId(found.game) ?? parseGameId(params.get("game")),
        resume: Boolean(session),
      }),
    );
    return true;
  }

  return (
    <div className="stack join-screen">
      <div className="join-hero">
        <h1>Entrá a la sala</h1>
      </div>
      <p className="join-note">Nombre + código. El juego ya lo eligió el anfitrión.</p>
      {access.ok ? null : <OnlineUnavailable message={access.message} />}
      <div className="card join-card stack">
        <label className="join-field join-field-name">
          ¿Cómo te llamás?
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim().length >= 2) setScanNote(null);
            }}
            placeholder="Tu nombre"
            maxLength={18}
          />
        </label>
        <button className="btn join-scan" type="button" onClick={() => setScanning(true)}>
          Escanear código
        </button>
        {scanNote ? <p className="join-scan-note">{scanNote}</p> : null}
        <label className="join-field join-field-code">
          Código
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="XXXX"
            maxLength={6}
          />
        </label>
        <button
          className="btn join-enter"
          type="button"
          onClick={goJoin}
          disabled={!access.ok || name.trim().length < 2 || code.trim().length < 4}
        >
          Entrá a la sala
        </button>
      </div>
      {scanning ? <QrScanner onCode={acceptScan} onClose={() => setScanning(false)} /> : null}
    </div>
  );
}

export default function OnlinePage() {
  return (
    <Shell backHref="/" kicker="en línea">
      <Suspense fallback={<p className="lead">Cargando el living…</p>}>
        <JoinForm />
      </Suspense>
    </Shell>
  );
}
