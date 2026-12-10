export type HowToModeLabel = "Local" | "Red";

export type HowToBlock = {
  intro: string;
  modes: { label: HowToModeLabel; body: string }[];
};

const MODE_MARK = /(Local|Red|En red)\s*:/gi;

function normalizeLabel(raw: string): HowToModeLabel {
  return raw.trim().toLowerCase() === "local" ? "Local" : "Red";
}

export function parseHowTo(text: string): HowToBlock {
  const source = text.trim();
  if (!source) return { intro: "", modes: [] };

  const marks: { index: number; length: number; label: HowToModeLabel }[] = [];
  const re = new RegExp(MODE_MARK.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = re.exec(source))) {
    marks.push({
      index: match.index,
      length: match[0].length,
      label: normalizeLabel(match[1] ?? ""),
    });
  }

  if (!marks.length) return { intro: source, modes: [] };

  const intro = source.slice(0, marks[0]?.index ?? 0).trim();
  const modes = marks
    .map((mark, i) => {
      const start = mark.index + mark.length;
      const end = marks[i + 1]?.index ?? source.length;
      return { label: mark.label, body: source.slice(start, end).trim() };
    })
    .filter((mode) => mode.body.length > 0);

  return { intro, modes };
}
