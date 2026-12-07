import * as React from "react";
import { Icon } from "../../components/Icon.jsx";
import { conceptById } from "../../data/content.js";
import { routes } from "../../router.js";
import { normalizeName, peopleByStage, purposeFor, stages, wikiLabel } from "./peopleData.js";
import "../../styles/magazine.css";

/* ---------- the issue: cover, contents, then a chapter opener + one page per expert ---------- */

// One editorial colour per chapter (all pass 4.5:1 on white).
const CHAPTER_COLORS = ["#2747d9", "#0e7466", "#b0501c", "#6d45c9", "#a3266b", "#1c6697", "#5f6d0c", "#8a6400", "#b3261e"];

const slugify = (name) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const stageIds = Object.keys(stages).map(Number);

function buildPages() {
  const pages = [{ type: "cover", slug: "cover" }, { type: "toc", slug: "contents" }];
  for (const stage of stageIds) {
    const list = peopleByStage.filter((p) => p.stage === stage);
    if (!list.length) continue;
    pages.push({ type: "chapter", slug: `chapter-${stage}`, stage, people: list });
    list.forEach((p, i) => pages.push({ type: "person", slug: slugify(p.name), stage, person: p, indexInChapter: i, chapterSize: list.length }));
  }
  return pages;
}

const PAGES = buildPages();
const pageOfSlug = new Map(PAGES.map((p, i) => [p.slug, i]));
const pageOfPerson = new Map(PAGES.flatMap((p, i) => (p.type === "person" ? [[p.person.name, i]] : [])));
const chapterPage = (stage) => pageOfSlug.get(`chapter-${stage}`);
const colorOf = (stage) => CHAPTER_COLORS[(stage - 1) % CHAPTER_COLORS.length];
const PERSON_COUNT = PAGES.filter((p) => p.type === "person").length;

const readPageFromHash = () => {
  const slug = window.location.hash.replace(/^#\/?/, "").split("/")[1];
  return slug && pageOfSlug.has(decodeURIComponent(slug)) ? pageOfSlug.get(decodeURIComponent(slug)) : 0;
};

/* ---------- small pieces ---------- */

const initials = (nameHe) =>
  nameHe
    .replace(/[״"׳']/g, "")
    .split(/[\s־-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function Portrait({ person, size = "lg" }) {
  if (person.photo) {
    return (
      <img
        className={`mz-portrait ${size}`}
        src={`people/${person.photo.file}.jpg`}
        alt={size === "lg" ? `דיוקן: ${person.nameHe}` : ""}
        width="256"
        height="256"
        loading="lazy"
      />
    );
  }
  return (
    <span className={`mz-portrait mz-mono ${size}`} role={size === "lg" ? "img" : undefined} aria-label={size === "lg" ? person.nameHe : undefined} aria-hidden={size === "lg" ? undefined : true}>
      {initials(person.nameHe)}
    </span>
  );
}

function Flags({ list }) {
  if (!list.length) return null;
  return (
    <ul className="mz-flags">
      {list.map((c) => (
        <li key={c.code}>
          <img src={`flags/${c.code.toLowerCase()}.svg`} alt="" width="20" height="14" />
          {c.he}
        </li>
      ))}
    </ul>
  );
}

function RunningHead({ left, right }) {
  return (
    <div className="mz-run" aria-hidden="true">
      <span>{right}</span>
      <span>{left}</span>
    </div>
  );
}

/* ---------- page types ---------- */

function Cover({ go }) {
  const faces = peopleByStage.filter((p) => p.photo).slice(0, 30);
  return (
    <div className="mz-page mz-cover">
      <div className="mz-cover-text">
        <p className="mz-masthead">טכנולוגיה בגובה העיניים · חוברת</p>
        <h1>המומחים</h1>
        <p className="mz-cover-sub">
          {PERSON_COUNT} אנשים שהמציאו, הגו או בנו את הכלים שהמערכת החדשה נשענת עליהם. דף לכל אחד: מי הם, מה פיתחו, ואיפה זה
          פוגש אותנו.
        </p>
        <ul className="mz-cover-lines">
          {stageIds.map((s) => (
            <li key={s}>
              <button type="button" onClick={() => go(chapterPage(s))} style={{ "--ch": colorOf(s) }}>
                <span className="n">{s}</span>
                {stages[s].name}
              </button>
            </li>
          ))}
        </ul>
        <div className="mz-cover-actions">
          <button type="button" className="btn btn-primary" onClick={() => go(1)}>
            לפתוח את החוברת
            <Icon name="arrow" />
          </button>
          <span className="muted">אפשר לדפדף עם החיצים במקלדת או בהחלקה</span>
        </div>
      </div>
      <div className="mz-mosaic" aria-hidden="true">
        {faces.map((p) => (
          <img key={p.name} src={`people/${p.photo.file}.jpg`} alt="" width="256" height="256" loading="lazy" />
        ))}
      </div>
    </div>
  );
}

function Contents({ go }) {
  return (
    <div className="mz-page mz-toc">
      <RunningHead right="המומחים" left="תוכן העניינים" />
      <h2 className="mz-toc-title">בחוברת הזו</h2>
      <ol className="mz-toc-list">
        {stageIds.map((s) => {
          const at = chapterPage(s);
          const people = PAGES[at].people;
          return (
            <li key={s} style={{ "--ch": colorOf(s) }}>
              <button type="button" onClick={() => go(at)}>
                <span className="n">
                  <small>פרק</small>
                  {s}
                </span>
                <span className="name">{stages[s].name}</span>
                <span className="faces" aria-hidden="true">
                  {people.slice(0, 5).map((p) => (
                    <Portrait key={p.name} person={p} size="xs" />
                  ))}
                </span>
                <span className="meta">
                  {people.length} מומחים · עמ׳ <span className="num">{at + 1}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ChapterOpener({ page, go }) {
  const { stage, people } = page;
  return (
    <div className="mz-page mz-chapter">
      <div className="mz-chapter-band">
        <p className="mz-chapter-no">פרק {stage}</p>
        <h2>{stages[stage].name}</h2>
        <p>{people.length} מומחים בפרק</p>
      </div>
      <ol className="mz-chapter-list">
        {people.map((p) => (
          <li key={p.name}>
            <button type="button" onClick={() => go(pageOfPerson.get(p.name))}>
              <Portrait person={p} size="sm" />
              <span className="who">
                <strong>{p.nameHe}</strong>
                <span>{p.short}</span>
              </span>
              <span className="pg num" aria-label={`עמוד ${pageOfPerson.get(p.name) + 1}`}>
                {pageOfPerson.get(p.name) + 1}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PersonPage({ page }) {
  const { person: p, stage, indexInChapter, chapterSize } = page;
  return (
    <article className="mz-page mz-person" aria-labelledby="mz-name">
      <RunningHead right={`פרק ${stage} · ${stages[stage].name}`} left={`${indexInChapter + 1} מתוך ${chapterSize} בפרק`} />
      <div className="mz-spread">
        <aside className="mz-side">
          <div className="mz-frame">
            <Portrait person={p} />
          </div>
          <p className="mz-field">{p.field}</p>
          <h1 id="mz-name" tabIndex={-1}>
            {p.nameHe}
          </h1>
          <p className="mz-en">
            <bdi dir="ltr">{p.name}</bdi>
          </p>
          <Flags list={p.countries} />
          <p className="mz-links">
            <a href={p.wiki} target="_blank" rel="noreferrer">
              {wikiLabel(p).replace(" ↗", "")}
              <Icon name="external" />
              <span className="sr-only"> (נפתח בלשונית חדשה)</span>
            </a>
          </p>
          {p.photo && (
            <p className="mz-credit">
              צילום:{" "}
              <a href={p.photo.source} target="_blank" rel="noreferrer">
                <bdi dir="ltr">
                  {p.photo.credit}, {p.photo.license}
                </bdi>
              </a>
            </p>
          )}
        </aside>

        <div className="mz-main">
          <blockquote className="mz-pull">{p.short}</blockquote>
          <p className="mz-bio">{p.bio}</p>
          <section className="mz-process" aria-labelledby="mz-proc-h">
            <h2 id="mz-proc-h">התפקיד שלו בתהליך שלנו</h2>
            <p>{p.process}</p>
          </section>
          <section aria-labelledby="mz-what-h">
            <h2 id="mz-what-h" className="mz-what-title">
              מה פיתח
              <span className="num"> · {p.what.length}</span>
            </h2>
            <ol className="mz-what">
              {p.what.map((w) => {
                const concept = w.type === "concept" ? conceptById.get(w.id) : null;
                const purpose = purposeFor(w);
                return (
                  <li key={w.label} className={concept ? "is-ours" : undefined}>
                    <h3>
                      {concept ? concept.name : <bdi dir="ltr">{w.label}</bdi>}
                      {concept && (
                        <bdi dir="ltr" className="term-inline">
                          {concept.term}
                        </bdi>
                      )}
                    </h3>
                    <p className="role">{w.role}</p>
                    {purpose && <p className="purpose">{purpose}</p>}
                    {concept ? (
                      <a className="text-link" href={routes.concept(w.id)}>
                        לכרטיס המושג אצלנו <Icon name="arrow" />
                      </a>
                    ) : (
                      <span className="mz-tag">בשוק, לא אצלנו</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </article>
  );
}

/* ---------- index overlay ---------- */

function IndexDialog({ open, onClose, go, current }) {
  const ref = React.useRef(null);
  const [q, setQ] = React.useState("");
  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setQ("");
    } else if (!open && d.open) d.close();
  }, [open]);
  const needle = normalizeName(q.trim());
  const matches = (p) =>
    !needle ||
    normalizeName(`${p.nameHe} ${p.name} ${p.field} ${p.what.map((w) => w.label).join(" ")}`).includes(needle);
  return (
    <dialog ref={ref} className="search-dialog mz-index" aria-label="אינדקס החוברת" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="search-field">
        <Icon name="search" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="חיפוש לפי שם, תחום או מה שפיתחו"
          aria-label="חיפוש בחוברת"
          autoComplete="off"
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="סגירת האינדקס">
          <Icon name="close" />
        </button>
      </div>
      <div className="mz-index-body">
        {stageIds.map((s) => {
          const list = PAGES[chapterPage(s)].people.filter(matches);
          if (!list.length) return null;
          return (
            <section key={s} style={{ "--ch": colorOf(s) }}>
              <h2>
                <button type="button" onClick={() => go(chapterPage(s))}>
                  פרק {s} · {stages[s].name}
                </button>
              </h2>
              <ul>
                {list.map((p) => {
                  const at = pageOfPerson.get(p.name);
                  return (
                    <li key={p.name}>
                      <button type="button" onClick={() => go(at)} aria-current={at === current ? "page" : undefined}>
                        <Portrait person={p} size="xs" />
                        <span>
                          {p.nameHe} <bdi dir="ltr" className="muted">{p.name}</bdi>
                        </span>
                        <span className="num muted">{at + 1}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {stageIds.every((s) => !PAGES[chapterPage(s)].people.some(matches)) && (
          <p className="search-empty" role="status">
            לא מצאנו מומחה כזה.
          </p>
        )}
      </div>
    </dialog>
  );
}

/* ---------- the magazine ---------- */

export function MagazinePage() {
  const [index, setIndex] = React.useState(readPageFromHash);
  const [dir, setDir] = React.useState("next");
  const [indexOpen, setIndexOpen] = React.useState(false);
  const stageRef = React.useRef(null);
  const page = PAGES[index];
  const last = PAGES.length - 1;

  const go = React.useCallback(
    (to) => {
      const target = Math.max(0, Math.min(last, to));
      setIndexOpen(false);
      setIndex((cur) => {
        setDir(target >= cur ? "next" : "prev");
        return target;
      });
    },
    [last],
  );

  // keep the address in sync, so every page can be linked to directly
  React.useEffect(() => {
    history.replaceState(null, "", `${routes.people}/${PAGES[index].slug}`);
    const p = PAGES[index];
    document.title = `${p.type === "person" ? p.person.nameHe : p.type === "chapter" ? stages[p.stage].name : "המומחים"} · חוברת המומחים`;
    stageRef.current?.scrollTo?.(0, 0);
    window.scrollTo(0, 0);
    stageRef.current?.querySelector("h1, h2")?.focus?.({ preventScroll: true });
  }, [index]);

  // follow back/forward and pasted links
  React.useEffect(() => {
    const onHash = () => setIndex(readPageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // RTL book: left arrow = next page, right arrow = previous
  React.useEffect(() => {
    const onKey = (e) => {
      if (indexOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft" || e.key === "PageDown") go(index + 1);
      else if (e.key === "ArrowRight" || e.key === "PageUp") go(index - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(last);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go, last, indexOpen]);

  // swipe: dragging toward the right turns to the next page, as in a Hebrew book
  const swipe = React.useRef(null);
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx > 0 ? 1 : -1));
  };

  const chapterOf = page.stage;

  return (
    <div className="mz" style={{ "--ch": chapterOf ? colorOf(chapterOf) : "var(--blue)" }}>
      <header className="mz-bar">
        <a className="icon-btn" href={routes.home} aria-label="יציאה מהחוברת, לדף הבית">
          <Icon name="close" />
        </a>
        <button type="button" className="mz-title" onClick={() => go(0)}>
          המומחים
        </button>
        <nav className="mz-chapters" aria-label="פרקים">
          {stageIds.map((s) => (
            <button
              key={s}
              type="button"
              style={{ "--ch": colorOf(s) }}
              className={chapterOf === s ? "on" : undefined}
              aria-current={chapterOf === s ? "true" : undefined}
              title={stages[s].name}
              aria-label={`פרק ${s}: ${stages[s].name}`}
              onClick={() => go(chapterPage(s))}
            >
              {s}
            </button>
          ))}
        </nav>
        <button type="button" className="btn btn-ghost mz-index-btn" onClick={() => setIndexOpen(true)}>
          <Icon name="search" />
          <span>אינדקס</span>
        </button>
        <a className="btn btn-ghost mz-museum" href={routes.gallery}>
          למוזיאון
        </a>
      </header>

      <div className="mz-stage" ref={stageRef} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <div className={`mz-sheet turn-${dir}`} key={index} aria-live="polite" aria-atomic="false">
          {page.type === "cover" && <Cover go={go} />}
          {page.type === "toc" && <Contents go={go} />}
          {page.type === "chapter" && <ChapterOpener page={page} go={go} />}
          {page.type === "person" && <PersonPage page={page} />}
          <p className="mz-folio num" aria-hidden="true">
            {index + 1}
          </p>
        </div>
      </div>

      <footer className="mz-pager">
        <button type="button" className="btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="לדף הקודם">
          <Icon name="back" />
          <span className="lbl">הקודם</span>
        </button>
        <label className="mz-scrub">
          <span className="sr-only">מעבר לעמוד</span>
          <input
            type="range"
            dir="rtl"
            min={0}
            max={last}
            value={index}
            onChange={(e) => go(Number(e.target.value))}
            aria-valuetext={`עמוד ${index + 1} מתוך ${PAGES.length}`}
          />
          <span className="num">
            עמ׳ {index + 1} / {PAGES.length}
          </span>
        </label>
        <button type="button" className="btn btn-primary" onClick={() => go(index + 1)} disabled={index === last} aria-label="לדף הבא">
          <span className="lbl">הבא</span>
          <Icon name="arrow" />
        </button>
      </footer>

      <IndexDialog open={indexOpen} onClose={() => setIndexOpen(false)} go={go} current={index} />
    </div>
  );
}
