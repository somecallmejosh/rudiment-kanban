import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Social share card (Open Graph; X falls back to it via `twitter.card` in the root layout).
 * Prerendered at build time. Colors are the dark-theme tokens from src/styles/theme.css.
 */
export const alt = "Kanban: task boards you can drag, drop and ship. Designed with Rudiment UI.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const C = {
  bg: "#20212c",
  panel: "#2b2c37",
  line: "#3e3f4e",
  purple: "#635fc7",
  white: "#ffffff",
  grey: "#828fa3",
  rudiRed: "#e5322d",
};

const COLUMNS = [
  {
    name: "TODO",
    dot: "#49c4e5",
    tasks: [
      ["Build UI for onboarding flow", "0 of 3 subtasks"],
      ["Add search endpoints", "1 of 2 subtasks"],
      ["Add account management", "0 of 3 subtasks"],
    ],
  },
  {
    name: "DOING",
    dot: "#8471f2",
    tasks: [
      ["Design settings page", "1 of 3 subtasks"],
      ["Review early feedback", "2 of 4 subtasks"],
      ["Add dark mode toggle", "1 of 2 subtasks"],
    ],
  },
  {
    name: "DONE",
    dot: "#67e2ae",
    tasks: [
      ["Conduct user interviews", "3 of 3 subtasks"],
      ["Create wireframes", "2 of 2 subtasks"],
      ["Market research", "1 of 1 subtasks"],
    ],
  },
] as const;

/** The app's three-bar mark, same geometry as components/app/Logo.tsx. */
function KanbanMark({ scale = 1 }: { scale?: number }) {
  return (
    <svg width={24 * scale} height={25 * scale} viewBox="0 0 24 25">
      <rect width="6" height="25" rx="2" fill={C.purple} />
      <rect x="9" width="6" height="25" rx="2" fill={C.purple} opacity=".75" />
      <rect x="18" width="6" height="25" rx="2" fill={C.purple} opacity=".5" />
    </svg>
  );
}

/** Rudiment UI's mark (its favicon.svg), light variant for a dark background. */
function RudiMark({ size: s }: { size: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#f5f5f5" />
      <path d="M9 9h4v14H9zM13 9h4a6 6 0 0 1 6 6h-4a2 2 0 0 0-2-2h-4z" fill="#141414" />
      <circle cx="20.5" cy="20.5" r="2.5" fill={C.rudiRed} />
    </svg>
  );
}

function Board() {
  return (
    <div
      style={{
        display: "flex",
        gap: 20,
        padding: 28,
        width: 500,
        height: 470,
        background: "#191a23",
        border: `1px solid ${C.line}`,
        borderRadius: 24,
      }}
    >
      {COLUMNS.map((col) => (
        <div key={col.name} style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: col.dot }} />
            <div style={{ fontFamily: "Mono", fontSize: 13, letterSpacing: 2, color: C.grey }}>
              {`${col.name} (${col.tasks.length})`}
            </div>
          </div>
          {col.tasks.map(([title, sub]) => (
            <div
              key={title}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "18px 14px",
                background: C.panel,
                borderRadius: 10,
                boxShadow: "0 4px 6px rgb(54 78 126 / 0.1)",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3, color: C.white }}>{title}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.grey }}>{sub}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Cached so the route prerenders at build (cacheComponents treats uncached I/O as dynamic). */
async function loadFonts() {
  "use cache";
  const dir = join(process.cwd(), "src/app/_og");
  return Promise.all(
    ["jakarta-500.woff", "jakarta-700.woff", "mono-500.woff"].map(async (f) => {
      const b = await readFile(join(dir, f));
      return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
    }),
  );
}

export default async function Image() {
  const [regular, bold, mono] = await loadFonts();

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "0 72px",
          background: C.bg,
          fontFamily: "Jakarta",
          color: C.white,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 520, height: 470, justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <KanbanMark scale={1.5} />
            <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1.3, lineHeight: 1 }}>kanban</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", flexWrap: "wrap", fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
              <span>Drag it. Drop it.&nbsp;</span>
              <span style={{ color: "#a8a4ff" }}>Ship it.</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 500, lineHeight: 1.45, color: C.grey }}>
              Boards, columns and subtasks, with keyboard drag and drop and dark mode.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 20, fontWeight: 500, color: C.grey }}>Designed with</div>
            <RudiMark size={36} />
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5 }}>rudiment</div>
              <div style={{ fontFamily: "Mono", fontSize: 18, color: C.grey }}>/ui</div>
            </div>
          </div>
        </div>

        <Board />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: regular, weight: 500, style: "normal" },
        { name: "Jakarta", data: bold, weight: 700, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
