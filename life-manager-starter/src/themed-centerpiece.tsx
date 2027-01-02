import type { CSSProperties, ReactNode } from "react";
import "./themed-centerpiece.css";

export type SceneKind =
  | "bookshelf"
  | "journal"
  | "garden"
  | "stars"
  | "garland"
  | "ribbon"
  | "compass"
  | "lanterns"
  | "map"
  | "suitcase"
  | "postcards"
  | "calendar"
  | "trail"
  | "carousel"
  | "rings"
  | "ladder"
  | "river"
  | "horizon"
  | "loop"
  | "wheel"
  | "ledger"
  | "stack"
  | "board"
  | "basket"
  | "pantry"
  | "timeline"
  | "orbit";

export type SceneItem = {
  id: string;
  title: string;
  meta?: string;
  stage?: string;
  date?: string;
  body?: string;
};

/** Map the existing page "shape" names to one themed scene. */
export function sceneForShape(shape: string): SceneKind {
  const map: Record<string, SceneKind> = {
    orbit: "orbit",
    chapters: "journal",
    compass: "compass",
    path: "trail",
    stars: "stars",
    circle: "orbit",
    garland: "garland",
    ribbon: "ribbon",
    trail: "trail",
    lanterns: "lanterns",
    map: "map",
    suitcase: "suitcase",
    postcards: "postcards",
    calendar: "calendar",
    leaves: "journal",
    bookshelf: "bookshelf",
    palette: "wheel",
    carousel: "carousel",
    rings: "rings",
    ladder: "ladder",
    timeline: "timeline",
    shelf: "pantry",
    ledger: "ledger",
    stack: "stack",
    garden: "garden",
    wheel: "wheel",
    journal: "journal",
    board: "board",
    basket: "basket",
  };
  return map[shape] ?? "board";
}

const HUES = [262, 286, 318, 338, 352, 22, 42, 168, 196, 214];

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function itemVars(i: number, n: number, it: SceneItem): CSSProperties {
  const h = hash(it.id + it.title);
  return {
    "--i": i,
    "--n": Math.max(n, 1),
    "--hue": HUES[h % HUES.length],
    "--hgt": 52 + (h % 42),
    "--tilt": (h % 13) - 6,
  } as CSSProperties;
}

function arc(i: number, n: number, cx = 50, cy = 50, rx = 37, ry = 34) {
  const a = -Math.PI / 2 + (i / Math.max(n, 1)) * Math.PI * 2;
  return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
}

function wave(i: number, n: number, base = 55, amp = 18) {
  const t = n <= 1 ? 0.5 : i / (n - 1);
  return { x: 14 + t * 72, y: base + amp * Math.sin(t * Math.PI * 2.2) };
}

function scatter(it: SceneItem, i: number) {
  const h = hash(it.id + it.title);
  const h2 = hash(it.title + it.id + "y");
  return {
    x: 9 + ((i * 53 + (h % 13)) % 82),
    y: 12 + ((i * 29 + (h2 % 17)) % 66),
  };
}

function ringPosition(i: number, n: number) {
  const pair = Math.floor(i / 2);
  const pairs = Math.max(Math.ceil(n / 2), 1);
  const a = -Math.PI / 2 + (pair / pairs) * Math.PI * 2;
  const cx = i % 2 === 0 ? 38 : 62;
  return { x: cx + 19 * Math.cos(a), y: 50 + 33 * Math.sin(a) };
}

export function ThemedCenterpiece({
  kind,
  feature,
  hint,
  items,
  activeId,
  onSelect,
  collectionClassName = "",
  emptyText,
  aboveStage,
  actions,
  children,
}: {
  kind: SceneKind;
  feature: string;
  hint?: string;
  items: SceneItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  collectionClassName?: string;
  emptyText?: string;
  aboveStage?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const active = items.find((it) => it.id === activeId) ?? items[0];

  const button = (it: SceneItem, i: number, style?: CSSProperties) => (
    <button
      key={it.id}
      type="button"
      className={`scene-item scene-item--${kind}`}
      aria-pressed={active?.id === it.id}
      style={style ?? itemVars(i, items.length, it)}
      onClick={() => onSelect?.(it.id)}
      title={it.title}
    >
      <span className="scene-item__title">{it.title}</span>
      {it.meta && <small className="scene-item__meta">{it.meta}</small>}
    </button>
  );

  let stage: ReactNode;

  if (kind === "bookshelf" || kind === "pantry") {
    const perRow = kind === "bookshelf" ? 12 : 7;
    const rows: SceneItem[][] = [];
    if (items.length === 0) rows.push([]);
    for (let i = 0; i < items.length; i += perRow)
      rows.push(items.slice(i, i + perRow));
    stage = (
      <div className={`scene-shelves scene-${kind}`}>
        {rows.map((row, r) => (
          <div
            className="scene-shelf"
            key={r}
            style={{ "--hgt": kind === "bookshelf" ? 168 : 150 } as CSSProperties}
          >
            {row.map((it, i) => button(it, r * perRow + i))}
            {!row.length && (
              <p className="scene-shelf-empty">
                {emptyText ?? "The shelf is ready for your first entry."}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  } else if (kind === "journal") {
    stage = (
      <div className="scene-journal">
        <div className="journal-page journal-page--left" key={active?.id ?? "empty"}>
          <small className="journal-date">
            {active?.date || "Private journal"}
          </small>
          <h3>{active?.title || "A fresh page"}</h3>
          <p>
            {active?.body ||
              active?.meta ||
              "Choose a page or write your first note."}
          </p>
          {active?.stage && <span className="journal-stage">{active.stage}</span>}
          {actions && <div className="journal-actions">{actions}</div>}
        </div>
        <div className="journal-page journal-page--right">
          <small className="journal-date">Pages</small>
          <div className="journal-index">
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                className="scene-item scene-item--journal"
                aria-pressed={active?.id === it.id}
                style={itemVars(i, items.length, it)}
                onClick={() => onSelect?.(it.id)}
                title={it.title}
              >
                <span className="scene-item__title">
                  {i + 1}. {it.title}
                </span>
                {it.meta && (
                  <small className="scene-item__meta">{it.meta}</small>
                )}
              </button>
            ))}
          </div>
          {!items.length && (
            <p className="journal-empty">
              {emptyText ?? "No pages yet. Your first entry starts page one."}
            </p>
          )}
        </div>
      </div>
    );
  } else if (kind === "map" || kind === "river" || kind === "trail") {
    const positions = items.map((it, i) => {
      const n = items.length;
      if (kind === "map") {
        const t = n <= 1 ? 0.5 : i / (n - 1);
        return {
          x: 14 + t * 72,
          y: 72 - 42 * t + 9 * Math.sin(t * Math.PI * 2.4),
        };
      }
      return wave(i, n, kind === "river" ? 50 : 54, kind === "river" ? 15 : 20);
    });
    stage = (
      <div className={`scene-radial scene-${kind}`}>
        <svg
          className="scene-art"
          viewBox="0 0 600 260"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          {kind === "map" && (
            <>
              <path
                className="art-fill"
                d="M0 204 C110 168 190 232 310 196 S520 150 600 188 L600 260 L0 260 Z"
              />
              <path
                className="art-dash art-route"
                d="M48 196 C130 130 210 190 300 150 S470 94 556 96"
              />
            </>
          )}
          {kind === "river" && (
            <>
              <path
                className="art-water"
                d="M0 118 C120 60 220 208 340 128 S520 62 600 136 L600 226 C500 140 430 252 320 188 S140 128 0 204 Z"
              />
              <path
                className="art-flow"
                d="M0 160 C130 96 230 226 340 156 S520 96 600 170"
              />
            </>
          )}
          {kind === "trail" && (
            <>
              <path className="art-fill" d="M0 236 C160 206 320 250 600 214 L600 260 L0 260 Z" />
              <path
                className="art-dash"
                d="M30 222 C140 190 100 100 220 110 S360 222 450 144 S560 74 586 62"
              />
            </>
          )}
        </svg>
        <div className="scene-layer">
          {items.map((it, i) =>
            button(it, i, {
              ...itemVars(i, items.length, it),
              left: `${positions[i].x}%`,
              top: `${positions[i].y}%`,
            }),
          )}
        </div>
        {!items.length && (
          <p className="themed-empty">
            {emptyText ?? "Your first stop will appear on the path."}
          </p>
        )}
      </div>
    );
  } else if (
    kind === "orbit" ||
    kind === "compass" ||
    kind === "loop" ||
    kind === "wheel" ||
    kind === "rings"
  ) {
    const place = (i: number, n: number) =>
      kind === "rings" ? ringPosition(i, n) : arc(i, n);
    stage = (
      <div className={`scene-radial scene-${kind}`}>
        <div className="scene-art scene-orbit-art" aria-hidden="true">
          <span className="orbit-sun">{items.length}</span>
          {kind === "compass" && <span className="compass-needle" />}
          {kind === "wheel" && <span className="wheel-hub" />}
        </div>
        <div className="scene-layer">
          {items.map((it, i) =>
            button(it, i, {
              ...itemVars(i, items.length, it),
              left: `${place(i, items.length).x}%`,
              top: `${place(i, items.length).y}%`,
            }),
          )}
        </div>
        {!items.length && (
          <p className="themed-empty scene-radial-empty">
            {emptyText ?? "This space is ready for your first entry."}
          </p>
        )}
      </div>
    );
  } else {
    const positionedKinds: SceneKind[] = ["stars", "lanterns"];
    stage = (
      <div className={`scene-field scene-${kind}`}>
        <span className="scene-decor" aria-hidden="true" />
        {items.map((it, i) => {
          const pos = positionedKinds.includes(kind) ? scatter(it, i) : undefined;
          return button(
            it,
            i,
            pos
              ? {
                  ...itemVars(i, items.length, it),
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                }
              : undefined,
          );
        })}
        {!items.length && (
          <p className="themed-empty">
            {emptyText ?? "Your first entry will bring this scene to life."}
          </p>
        )}
      </div>
    );
  }

  return (
    <section className={`themed-scene scene-kind-${kind}`} aria-label={feature}>
      <header className="themed-scene__head">
        <div>
          <h2>{feature}</h2>
          {hint && <p>{hint}</p>}
        </div>
        <span className="themed-scene__count">
          {items.length} saved
        </span>
      </header>
      {aboveStage}
      <div className={`themed-stage ${collectionClassName}`.trim()}>{stage}</div>
      {children}
    </section>
  );
}
