"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
} from "lucide-react";
import entries from "@/lib/codex/petit.json";
import styles from "./codex.module.css";

const classes = {
  aqua: ["Aqua", "#72ddff", "≈"],
  beast: ["Beast", "#ffc277", "⋔"],
  bird: ["Bird", "#c1e7ff", "⌁"],
  bug: ["Bug", "#d6e58a", "⌬"],
  dawn: ["Dawn", "#ffdb84", "☉"],
  dusk: ["Dusk", "#ccadff", "☾"],
  mech: ["Mech", "#9cebd6", "⚙"],
  plant: ["Plant", "#a2e791", "✧"],
  reptile: ["Reptile", "#ff9b95", "◇"],
} as const;

type Kind = keyof typeof classes;
const kinds = Object.keys(classes) as Kind[];
type Entry = (typeof entries)[number];
const byId = new Map(entries.map((item) => [item.id, item]));
const first = byId.get("alpha-cub") ?? entries[0];
const survivor = "https://survivor.scorchcore.xyz/";
const savedKey = "scorchcore.petit-codex.v1";
const accent = (kind: string) =>
  ({ "--tone": classes[kind as Kind][1] }) as CSSProperties;
const fold = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
const label = (item: Entry) =>
  item.id === "dew-drop" || item.id === "dawn-dew-drop"
    ? item.name + " · " + classes[item.kind as Kind][0]
    : item.name;
const sprite = (item: Entry, type: "portraits" | "poses") =>
  ({
    backgroundImage: `url("/codex/petit/${item.kind}-${type}.webp")`,
    "--sprite-y": `${(item.number - 1) * (100 / 6)}%`,
  }) as CSSProperties;

export default function PetitCodex() {
  const [current, setCurrent] = useState<Entry>(first);
  const [kind, setKind] = useState<Kind | "all">("all");
  const [query, setQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"portrait" | "combat">("portrait");
  const [replay, setReplay] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const selectHash = () => {
      const fromLink = byId.get(location.hash.slice(1));
      if (fromLink) {
        setCurrent(fromLink);
        setView("portrait");
      }
    };
    selectHash();
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]");
      if (Array.isArray(raw))
        setSaved(
          raw.filter(
            (id): id is string => typeof id === "string" && byId.has(id),
          ),
        );
    } catch {
      /* Browsing remains available if storage is disabled. */
    }
    setReady(true);
    window.addEventListener("hashchange", selectHash);
    return () => window.removeEventListener("hashchange", selectHash);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(savedKey, JSON.stringify(saved));
      } catch {
        /* Session-only bookmarks. */
      }
    }
  }, [ready, saved]);

  const matching = entries.filter(
    (entry) =>
      (kind === "all" || kind === entry.kind) &&
      (!onlySaved || saved.includes(entry.id)) &&
      fold(
        [
          label(entry),
          entry.archiveName,
          entry.kind,
          entry.rarity,
          ...entry.skills.map((x) => x.name),
        ].join(" "),
      ).includes(fold(query.trim())),
  );

  const choose = (entry: Entry) => {
    setCurrent(entry);
    setView("portrait");
    window.history.replaceState(window.history.state, "", "#" + entry.id);
    title.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 740px)").matches)
      title.current?.scrollIntoView({ block: "start" });
  };

  const step = (direction: number) => {
    const list = matching.length ? matching : entries;
    const index = list.findIndex((x) => x.id === current.id);
    const next =
      index < 0
        ? direction > 0
          ? 0
          : list.length - 1
        : (index + direction + list.length) % list.length;
    choose(list[next]);
  };

  function filter(next: Kind | "all") {
    setKind(next);
  }

  function toggleBookmark() {
    setSaved((prev) =>
      prev.includes(current.id)
        ? prev.filter((x) => x !== current.id)
        : [...prev, current.id],
    );
  }

  const isSaved = saved.includes(current.id);
  const currentClass = classes[current.kind as Kind];
  const starter = current.skills.find((skill) => skill.id === current.starter);
  return (
    <main className={styles.codex} id="main-content">
      <div className={styles.frame}>
        <header className={styles.hero}>
          <div>
            <p className={styles.kicker}>
              SCORCHCORE PROTOCOL <span>◆</span> FIELD ARCHIVE 01
            </p>
            <h1>The Petit Codex</h1>
            <p className={styles.lead}>
              Every geode leaves a story. Meet the 63 Petit who mine the deep
              forge and hold the line against the Scammers.
            </p>
          </div>
          <div className={styles.seal} aria-label="63 CoreMiners, nine classes">
            <span>⟐</span>
            <b>63</b>
            <small>
              COREMINERS
              <br />9 CLASSES
            </small>
          </div>
        </header>
        <div className={styles.book}>
          <aside className={styles.index} aria-label="CoreMiner index">
            <div className={styles.indexTop}>
              <div className={styles.indexHeading}>
                <h2>Index</h2>
                <span aria-live="polite">{matching.length} / 63</span>
              </div>
              <label className={styles.search}>
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search CoreMiners"
                  placeholder="Find a miner or skill…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className={styles.filters} aria-label="Filter by class">
                <button
                  type="button"
                  aria-pressed={kind === "all"}
                  onClick={() => filter("all")}
                >
                  All
                </button>
                {kinds.map((key) => (
                  <button
                    key={key}
                    type="button"
                    style={accent(key)}
                    aria-pressed={kind === key}
                    onClick={() => filter(key)}
                  >
                    <span aria-hidden="true">{classes[key][2]}</span>{" "}
                    {classes[key][0]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.savedToggle}
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved(!onlySaved)}
              >
                <Bookmark size={15} aria-hidden="true" /> Saved field notes (
                {saved.length})
              </button>
            </div>
            {matching.length ? (
              <ul className={styles.roster}>
                {matching.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={item.id === current.id ? "true" : undefined}
                      style={accent(item.kind)}
                      onClick={() => choose(item)}
                    >
                      <span
                        className={styles.thumb}
                        aria-hidden="true"
                        style={sprite(item, "portraits")}
                      />
                      <span>
                        <strong>{label(item)}</strong>
                        <small>
                          {classes[item.kind as Kind][0]} /{" "}
                          {String(item.number).padStart(2, "0")}
                        </small>
                      </span>
                      <span aria-hidden="true">
                        {saved.includes(item.id) ? "◆" : "›"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>
                {onlySaved && !saved.length
                  ? "No field notes saved yet. Bookmark a dossier to keep it here."
                  : "No CoreMiners match those filters."}
              </p>
            )}
          </aside>
          <article
            className={styles.dossier}
            style={accent(current.kind)}
            aria-labelledby="dossier-title"
          >
            <div className={styles.dossierHead}>
              <div>
                <p className={styles.kicker}>
                  {currentClass[2]} {currentClass[0]} DOSSIER /{" "}
                  {String(current.number).padStart(2, "0")} <span>◆</span>{" "}
                  {current.rarity}
                </p>
                <h2 id="dossier-title" ref={title} tabIndex={-1}>
                  {label(current)}
                </h2>
                <p className={styles.archiveName}>
                  Official archive name:{" "}
                  <span lang="es">{current.archiveName}</span>
                </p>
              </div>
              <button
                type="button"
                className={styles.bookmark}
                aria-label={isSaved ? "Remove bookmark" : "Save dossier"}
                aria-pressed={isSaved}
                onClick={toggleBookmark}
              >
                <Bookmark
                  size={20}
                  aria-hidden="true"
                  fill={isSaved ? "currentColor" : "none"}
                />
              </button>
            </div>
            <div className={styles.stage}>
              <span className={styles.stageCaption}>
                {view === "combat"
                  ? "COMBAT POSE / 03 FRAMES"
                  : "FIELD PORTRAIT / PETIT"}
              </span>
              <div className={styles.ring} aria-hidden="true" />
              {view === "portrait" ? (
                <div
                  key={current.id}
                  className={styles.portrait}
                  role="img"
                  aria-label={label(current) + " field portrait"}
                  style={sprite(current, "portraits")}
                />
              ) : (
                <>
                  <div
                    className={styles.motion}
                    key={current.id + replay}
                    role="img"
                    aria-label={label(current) + " combat pose sequence"}
                    style={sprite(current, "poses")}
                  />
                  <div
                    className={styles.flare}
                    aria-hidden="true"
                    key={"flare" + replay}
                  />
                </>
              )}
              <span className={styles.stageCorner} aria-hidden="true">
                └ · ┘
              </span>
            </div>
            <div className={styles.viewbar}>
              <button
                type="button"
                aria-pressed={view === "portrait"}
                onClick={() => setView("portrait")}
              >
                Portrait
              </button>
              <button
                type="button"
                aria-pressed={view === "combat"}
                onClick={() => {
                  setView("combat");
                  setReplay((n) => n + 1);
                }}
              >
                <Sparkles size={15} aria-hidden="true" />{" "}
                {view === "combat"
                  ? "Replay combat pose"
                  : "Preview combat pose"}
              </button>
            </div>
            <section className={styles.story}>
              <p className={styles.kicker}>01 / FORGE CHRONICLE</p>
              <h3>Origin</h3>
              <p>{current.origin}</p>
            </section>
            <div className={styles.fieldGrid}>
              <section>
                <p className={styles.kicker}>02 / EXTRACTION</p>
                <h3>Mining $CORE</h3>
                <p>{current.mining}</p>
                <p className={styles.stat}>
                  <strong>{current.miningPower}</strong> base mining power
                </p>
                <small>Collection metadata, not an earnings estimate.</small>
              </section>
              <section>
                <p className={styles.kicker}>03 / SURVIVOR</p>
                <h3>Against Scammers</h3>
                <p>{current.tactic}</p>
                <p className={styles.stat}>
                  <strong>{starter?.name}</strong> starting skill
                </p>
                <small>Combat skills are separate from mining stats.</small>
              </section>
            </div>
            <details key={current.id} className={styles.skills}>
              <summary>
                Survivor skills & evolutions <span>05</span>
              </summary>
              <ul>
                {current.skills.map((skill) => (
                  <li key={skill.id}>
                    <strong>{skill.name}</strong>
                    <span aria-hidden="true"> → </span>
                    <span>{skill.evolution}</span>
                  </li>
                ))}
              </ul>
            </details>
            <footer className={styles.actions}>
              <div>
                <button
                  type="button"
                  aria-label="Previous dossier"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next dossier"
                  onClick={() => step(1)}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
              <Link href={survivor}>
                Play Survivor <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </footer>
          </article>
        </div>
        <p className={styles.footnote}>
          ScorchCore Field Archive / Public edition. No wallet required.
          Bookmarks are saved on this device.
        </p>
      </div>
    </main>
  );
}
