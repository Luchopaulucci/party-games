import { normalizeRoomCode } from "@/shared/protocol";

export function parseRoomCode(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const code = raw.trim();
  if (!code || code.toLowerCase() === "nueva") return undefined;
  return code.toUpperCase();
}

export function roomPagePath(input: {
  code?: string;
  name?: string;
  game?: string | null;
  resume?: boolean;
} = {}): string {
  const q = new URLSearchParams();
  const code = parseRoomCode(input.code);
  if (code) q.set("code", code);
  if (input.name?.trim()) q.set("name", input.name.trim());
  if (input.game) q.set("game", input.game);
  if (input.resume) q.set("resume", "1");
  const qs = q.toString();
  return qs ? `/online/sala?${qs}` : "/online/sala";
}

export function roomSharePath(code: string, game?: string | null): string {
  const q = new URLSearchParams({ code: code.toUpperCase() });
  if (game) q.set("game", game);
  return `/online?${q.toString()}`;
}

export function roomShareUrl(code: string, origin: string, game?: string | null): string {
  const base = origin.replace(/\/$/, "");
  return `${base}${roomSharePath(code, game)}`;
}

export function shareOrigin(input: {
  webOrigin?: string;
  windowOrigin?: string;
  native?: boolean;
} = {}): string {
  const configured = (input.webOrigin ?? process.env.NEXT_PUBLIC_WEB_ORIGIN ?? "").trim().replace(/\/$/, "");
  if (configured) return configured;
  if (input.native) return "";
  return (input.windowOrigin ?? "").replace(/\/$/, "");
}

export function legacySalaRedirect(
  code: string,
  search: Record<string, string | undefined> = {},
): string {
  const next: { code?: string; name?: string; game?: string | null; resume?: boolean } = {
    name: search.name,
    game: search.game,
    resume: search.resume === "1",
  };
  const parsed = parseRoomCode(code);
  if (parsed) next.code = parsed;
  else if (search.code) next.code = search.code;
  return roomPagePath(next);
}

export function codeFromScan(raw: string): { code: string; game: string | null } | null {
  const text = raw.trim();
  if (!text) return null;
  if (text.includes("code=")) {
    try {
      const url = new URL(text, "https://party-pack.local");
      const code = normalizeRoomCode(url.searchParams.get("code"));
      if (!code) return null;
      const game = url.searchParams.get("game")?.trim();
      return { code, game: game || null };
    } catch {
      return null;
    }
  }
  const code = normalizeRoomCode(text);
  return code ? { code, game: null } : null;
}
