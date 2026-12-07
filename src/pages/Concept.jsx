import * as React from "react";
import { Icon } from "../components/Icon.jsx";
import {
  Breadcrumbs,
  CategoryLink,
  NotFound,
  Scene,
  Translation,
  useDocumentTitle,
  V2Status,
} from "../components/ui.jsx";
import { beginnerPath, categoryById, conceptById, conceptsInCategory } from "../data/content.js";
import { playTrack, stopAudio, useAudio } from "../audio.js";
import { Logos, makersFor } from "../people/makers.jsx";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";
import "../legacy/people.css";

const SECTIONS = [
  { id: "metaphor", label: "תחשבו על זה כך" },
  { id: "translation", label: "התרגום" },
  { id: "where", label: "איפה זה אצלנו" },
  { id: "breaks", label: "איפה המשל נשבר" },
  { id: "myth", label: "טעות נפוצה" },
  { id: "market", label: "מי פיתח ומי המתחרים", needs: "market" },
  { id: "related", label: "מושגים קשורים" },
];

/** The recorded narration for the card, part by part. */
function narration(concept) {
  return ["intro", "metaphor", "mapping", "where", "more", "market"]
    .filter((key) => concept.speech[key])
    .map((key) => ({ url: `audio/${concept.id}/${key}.mp3`, text: concept.speech[key] }));
}

function ListenButton({ concept }) {
  const id = `card-${concept.id}`;
  const playing = useAudio(id);
  React.useEffect(() => () => stopAudio(), []);
  return (
    <div>
      <button
        type="button"
        className={`btn listen ${playing ? "btn-primary" : ""}`}
        aria-pressed={playing}
        onClick={() => (playing ? stopAudio() : playTrack(id, narration(concept)))}
      >
        <Icon name={playing ? "stop" : "volume"} />
        {playing ? "עצירת ההקראה" : "להקריא לי את הכרטיס"}
      </button>
      <p className="listen-note">כ־3 דקות, בקול מוקלט.</p>
    </div>
  );
}

function useActiveSection(ids) {
  const [active, setActive] = React.useState(ids[0]);
  React.useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join()]);
  return active;
}

export function ConceptPage({ id }) {
  const concept = conceptById.get(id);
  const [seen, markSeen] = useSeenConcepts();
  useDocumentTitle(concept?.name);
  React.useEffect(() => {
    if (concept) markSeen(concept.id);
  }, [concept?.id]);
  const sections = SECTIONS.filter((s) => !s.needs || concept?.[s.needs]);
  const active = useActiveSection(sections.map((s) => s.id));
  if (!concept) return <NotFound />;

  const category = categoryById.get(concept.category);
  const siblings = conceptsInCategory(concept.category);
  const index = siblings.findIndex((c) => c.id === concept.id);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const pathIndex = beginnerPath.indexOf(concept.id);
  const pathNext = pathIndex >= 0 ? conceptById.get(beginnerPath[pathIndex + 1]) : undefined;
  const related = concept.related.map((r) => conceptById.get(r)).filter(Boolean);

  return (
    <article className="wrap page">
      <Breadcrumbs
        items={[
          { label: "כל הנושאים", to: routes.topics },
          { label: category.name, to: routes.category(category.id) },
          { label: concept.name },
        ]}
      />
      <div className="concept-layout">
        <div>
          <header className="concept-head">
            <CategoryLink id={concept.category} />
            <h1>{concept.name}</h1>
            <span className="term">
              <bdi dir="ltr">{concept.term}</bdi>
            </span>
            {concept.abbr && (
              <p className="abbr-line">
                בקיצור <bdi dir="ltr">{concept.abbr.short}</bdi>, שזה <bdi dir="ltr" style={{ fontWeight: 400 }}>{concept.abbr.full}</bdi>
              </p>
            )}
            <V2Status id={concept.id} />
            <p className="one-liner">{concept.oneLiner}</p>
          </header>

          <section className="c-sec" id="metaphor" aria-labelledby="h-metaphor">
            <h2 id="h-metaphor">תחשבו על זה כך</h2>
            <div className="metaphor">
              <Scene scene={concept.illustration.scene} alt={concept.illustration.alt} />
              <p>{concept.metaphor}</p>
            </div>
          </section>

          <section className="c-sec" id="translation" aria-labelledby="h-translation">
            <h2 id="h-translation">התרגום: מה זה אצלנו</h2>
            <Translation pairs={concept.mapping} />
          </section>

          <section className="c-sec" id="where" aria-labelledby="h-where">
            <h2 id="h-where">איפה זה אצלנו</h2>
            <ul className="where-list">
              {concept.where.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>

          <section className="c-sec" id="breaks" aria-labelledby="h-breaks">
            <h2 id="h-breaks">איפה המשל נשבר</h2>
            <div className="callout amber">
              <p>{concept.breaks}</p>
            </div>
          </section>

          <section className="c-sec" id="myth" aria-labelledby="h-myth">
            <h2 id="h-myth">טעות נפוצה</h2>
            <div className="myth-grid">
              <div className="myth">
                <b>✗ יש שחושבים</b>
                <p>{concept.myth.myth}</p>
              </div>
              <div className="truth">
                <b>✓ בפועל</b>
                <p>{concept.myth.truth}</p>
              </div>
            </div>
          </section>

          {concept.market && (
            <section className="c-sec" id="market" aria-labelledby="h-market">
              <h2 id="h-market">מי פיתח ומי המתחרים</h2>
              <p>{concept.market.more}</p>
              <div className="maker-line">
                <Logos list={makersFor(concept.market.maker)} named />
                <p className="muted">{concept.market.maker}</p>
              </div>
              {concept.market.alternatives?.length > 0 && (
                <>
                  <h3>בשוק יש גם</h3>
                  <ul className="alts">
                    {concept.market.alternatives.map((alt) => (
                      <li key={alt.name}>
                        <bdi dir="ltr" className="alt-name">
                          {alt.name}
                        </bdi>
                        <span className="alt-by">
                          של <bdi>{alt.by}</bdi>
                        </span>
                        <p>{alt.note}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}

          {related.length > 0 && (
            <section className="c-sec" id="related" aria-labelledby="h-related">
              <h2 id="h-related">מושגים קשורים</h2>
              <ul className="related">
                {related.map((r) => (
                  <li key={r.id}>
                    <a href={routes.concept(r.id)}>
                      {r.name}
                      {seen.has(r.id) && <span className="sr-only"> (קראת)</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pathIndex >= 0 && (
            <aside className="path-note" aria-label="מסלול למתחילים">
              <p>
                מושג {pathIndex + 1} מתוך {beginnerPath.length} ב<a href={routes.path}>מסלול למתחילים</a>.
              </p>
              {pathNext ? (
                <a className="btn btn-primary" href={routes.concept(pathNext.id)}>
                  הבא במסלול: {pathNext.name}
                  <Icon name="arrow" />
                </a>
              ) : (
                <p>
                  <b>סיימת את המסלול. כל הכבוד!</b>
                </p>
              )}
            </aside>
          )}

          <nav className="pager" aria-label={`עוד מושגים ב${category.name}`}>
            {prev && (
              <a href={routes.concept(prev.id)}>
                <small>הקודם</small>
                {prev.name}
              </a>
            )}
            {next ? (
              <a className="next" href={routes.concept(next.id)}>
                <small>הבא ב{category.name}</small>
                {next.name}
              </a>
            ) : (
              <a className="next" href={routes.category(category.id)}>
                <small>סוף הנושא</small>
                כל המושגים ב{category.name}
              </a>
            )}
          </nav>
        </div>

        <aside className="toc" aria-label="בכרטיס הזה">
          <ListenButton concept={concept} />
          <nav aria-label="חלקי הכרטיס">
            <h2>בכרטיס הזה</h2>
            <ol>
              {sections
                .filter((s) => s.id !== "related" || related.length)
                .map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#/concept/${concept.id}`}
                      className={active === s.id ? "on" : undefined}
                      aria-current={active === s.id ? "location" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(s.id);
                        el?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                        el?.querySelector("h2")?.setAttribute("tabindex", "-1");
                        el?.querySelector("h2")?.focus({ preventScroll: true });
                      }}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
            </ol>
          </nav>
        </aside>
      </div>
    </article>
  );
}
