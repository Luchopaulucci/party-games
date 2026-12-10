"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useRef, useState } from "react";
import { OnlineUnavailable } from "@/components/online/OnlineUnavailable";
import { RoomClient } from "@/components/online/RoomClient";
import { Shell } from "@/components/Shell";
import { useOnlineAccess } from "@/lib/online-access";
import { parseRoomCode } from "@/lib/room-url";
import { clearSession, readSession } from "@/lib/session";
import { parseGameId } from "@/shared/games/browse";
import { getGameMeta } from "@/shared/games/registry";

function RoomInner() {
  const search = useSearchParams();
  const router = useRouter();
  const leaveRef = useRef<null | (() => void)>(null);
  const access = useOnlineAccess();
  const rawCode = parseRoomCode(search.get("code"));
  const nameFromQuery = search.get("name")?.trim();
  const stored = rawCode ? readSession(rawCode) : null;
  const name = nameFromQuery || stored?.name || "Invitado";
  const token = stored?.token;
  const preferredGame = parseGameId(search.get("game"));
  const [kicker, setKicker] = useState(() =>
    preferredGame ? getGameMeta(preferredGame)?.name ?? "Sala" : "Sala",
  );
  const onGameName = useCallback((label: string) => setKicker(label), []);

  return (
    <Shell
      backHref="/"
      kicker={kicker}
      exitBody={
        rawCode
          ? "Si sos el anfitrión, se cae la sala para todos. Si no, salís vos nomas."
          : "Se corta la sala."
      }
      onExit={() => {
        if (rawCode) clearSession(rawCode);
        leaveRef.current?.();
        router.replace("/");
      }}
    >
      {access.ok ? (
        <RoomClient
          code={rawCode}
          name={name}
          token={token}
          preferredGame={preferredGame}
          registerLeave={(fn) => {
            leaveRef.current = fn;
          }}
          onGameName={onGameName}
          onRoomClosed={() => {
            if (rawCode) clearSession(rawCode);
            router.replace("/");
          }}
        />
      ) : (
        <OnlineUnavailable message={access.message} />
      )}
    </Shell>
  );
}

export default function SalaPage() {
  return (
    <Suspense fallback={<p className="lead">Acomodando las sillas…</p>}>
      <RoomInner />
    </Suspense>
  );
}
