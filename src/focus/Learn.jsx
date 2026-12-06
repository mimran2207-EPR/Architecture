import * as React from "react";
import { setCurrentConcept } from "../ask/askContext.js";
import { playAudio, stopAudio, useAudio } from "../audio.js";
import { Abbreviation, Illustration } from "../components/Layout.jsx";
import {
  categoryById,
  conceptById,
  concepts,
  conceptsInCategory,
} from "../data/content.js";
import {
  loadFocus,
  markKnown,
  markLater,
  splitSentences,
  takeNextConcept,
  useFocus,
} from "./focusState.js";
import { TrainingMap } from "./TrainingMap.jsx";
import { V2Status } from "../pages/solution/Solution.jsx";
import {
  AlternativeMaker,
  InventorBadge,
  InventorCard,
} from "../people/inventors.jsx";
import {
  Logos,
  PhotoCredits,
  findMakers,
  makersFor,
} from "../people/makers.jsx";
import { routes } from "../router.js";

export const stepLabels = {
  intro: "מה זה",
  metaphor: "תחשוב על זה כך",
  mapping: "איך זה מתחבר",
  more: "בהרחבה",
  market: "מי פיתח ומי המתחרים",
  where: "איפה זה אצלנו",
  check: "בדיקה קטנה",
  decide: "הבנת?",
};

export const stepsFor = (o) =>
  [
    "intro",
    "metaphor",
    "mapping",
    "more",
    "market",
    "where",
    "check",
    "decide",
  ].filter((e) => (e === "more" || e === "market" ? !!o.market : true));

export function speechFor(o, e, i) {
  const r =
    e === "check" ? (i ? "checkA" : "checkQ") : e === "decide" ? null : e;
  if (!r) {
    return {
      id: `${o.id}-decide`,
      url: "audio/decide.mp3",
      text: ["הבנת את המושג?"],
    };
  }
  const l = o.speech[r];
  return l
    ? {
        id: `${o.id}-${r}`,
        url: `audio/${o.id}/${r}.mp3`,
        text: l,
      }
    : null;
}

export function LearnPage() {
  const [o, e] = useFocus();
  const [i, setI] = React.useState(
    () => takeNextConcept() ?? o.queue.slice(0, o.roundSize),
  );
  const [l, setL] = React.useState(0);
  const [d, setD] = React.useState(0);
  const [p, setP] = React.useState(null);
  const [g, setG] = React.useState({
    got: 0,
    later: 0,
  });
  const [y, setY] = React.useState(false);
  const XRef = React.useRef(null);
  function A(G) {
    setI([G, ...o.queue.filter((J) => J !== G)].slice(0, o.roundSize));
    setL(0);
    setD(0);
    setP(null);
    setY(false);
  }
  const _ = conceptById.get(i[l] ?? "");
  const b = l >= i.length;
  const P = _ ? stepsFor(_) : [];
  const P_d = P[d];
  const R = React.useCallback(() => {
    if (P_d !== "decide" && (P_d !== "check" || p !== null)) {
      setD((G) => Math.min(G + 1, P.length - 1));
    }
  }, [P_d, p, P.length]);
  const q = React.useCallback(() => d > 0 && setD((G) => G - 1), [d]);
  function U(G) {
    if (_) {
      e(G ? markKnown(o, _.id) : markLater(o, _.id));
      setG((J) =>
        G
          ? {
              ...J,
              got: J.got + 1,
            }
          : {
              ...J,
              later: J.later + 1,
            },
      );
      setL((J) => J + 1);
      setD(0);
      setP(null);
    }
  }
  function B() {
    const G = loadFocus();
    setI(G.queue.slice(0, G.roundSize));
    setL(0);
    setD(0);
    setP(null);
    setG({
      got: 0,
      later: 0,
    });
  }
  React.useEffect(() => {
    XRef.current?.scrollTo?.(0, 0);
    XRef.current?.querySelector("h1, h2")?.focus({
      preventScroll: true,
    });
  }, [l, d]);
  const O = _ && P_d ? speechFor(_, P_d, p !== null) : null;
  React.useEffect(() => {
    if (O && o.autoRead) {
      playAudio(O.id, O.url, O.text);
    }
    return () => stopAudio();
  }, [O?.id]);
  React.useEffect(() => {
    const G = (J) => {
      if (!J.altKey && !J.ctrlKey && !J.metaKey && !y) {
        if (J.key === "Escape") {
          window.location.hash = routes.focus;
        } else if (J.key === "ArrowLeft") {
          R();
        } else if (J.key === "ArrowRight") {
          q();
        }
      }
    };
    window.addEventListener("keydown", G);
    return () => window.removeEventListener("keydown", G);
  }, [R, q, y]);
  if (!_ || b || !P_d) {
    const G = loadFocus().queue.length;
    return (
      <div className="focus-break">
        <p className="break-emoji" aria-hidden>
          {G ? "☕" : "🎉"}
        </p>
        <h1 tabIndex={-1}>
          {G ? "סיימת סבב. כל הכבוד!" : "הבנת את כל המושגים!"}
        </h1>
        {i.length > 0 && (
          <p className="focus-sub">
            {"הבנת "}
            {g.got}{" "}
            {g.later > 0 && (
              <>
                {"· "}
                {g.later}
                {" יחכו לסבב הבא"}
              </>
            )}
          </p>
        )}
        {G > 0 && (
          <p className="focus-sub">
            {"זה זמן טוב לעצור לרגע. נשארו "}
            {G}
            {" מושגים."}
          </p>
        )}
        {G === 0 && <A finale />}
        {G === 0 && <T />}
        <div className="break-actions">
          {G > 0 && (
            <button type="button" className="focus-btn primary" onClick={B}>
              עוד סבב ←
            </button>
          )}
          <a className="focus-btn" href={routes.focus}>
            מספיק להיום
          </a>
        </div>
      </div>
    );
  }
  queueMicrotask(() => setCurrentConcept(_.id));
  const E = categoryById.get(_.category);
  const T = new Set(o.known);
  const I = conceptsInCategory(_.category).map((G) => G.id);
  return y ? (
    <TrainingMap
      current={_.id}
      known={T}
      onPick={A}
      onClose={() => setY(false)}
    />
  ) : (
    <div className="focus-session">
      <header className="focus-top">
        <a className="focus-exit" href={routes.focus} aria-label="יציאה">
          ✕
        </a>
        <button
          type="button"
          className="focus-map-btn"
          onClick={() => setY(true)}
          aria-label="מפת ההדרכה: כל הנושאים והמושגים"
        >
          ☰
        </button>
        <ol className="step-tabs" aria-label="צעדי המושג">
          {P.map((G, J) => (
            <li key={G}>
              <button
                type="button"
                className={J < d ? "done" : J === d ? "now" : ""}
                aria-current={J === d ? "step" : undefined}
                aria-label={`צעד ${J + 1}: ${stepLabels[G]}`}
                title={stepLabels[G]}
                onClick={() => setD(J)}
              />
            </li>
          ))}
        </ol>
        {O ? <SpeakButton {...O} /> : <span />}
      </header>
      <div className="where-am-i">
        <p>
          <span aria-hidden>{E?.icon}</span> <strong>{E?.name}</strong>
          {" · מושג "}
          <bdi>{I.indexOf(_.id) + 1}</bdi>
          {" מתוך "}
          <bdi>{I.length}</bdi>
          {" · "}
          {stepLabels[P_d]}
        </p>
        <div
          className="course-bar"
          role="progressbar"
          aria-label="ההתקדמות בכל ההדרכה"
          aria-valuemin={0}
          aria-valuemax={concepts.length}
          aria-valuenow={T.size}
        >
          <span
            style={{
              width: `${(T.size / concepts.length) * 100}%`,
            }}
          />
        </div>
        <p className="course-count">
          {"הבנת "}
          <bdi>{T.size}</bdi>
          {" מתוך "}
          <bdi>{concepts.length}</bdi>
          {" · בסבב: "}
          <bdi>{l + 1}</bdi>
          {" מתוך "}
          <bdi>{i.length}</bdi>
        </p>
      </div>
      <div className="focus-stage" ref={XRef} key={`${_.id}-${P_d}`}>
        {P_d === "intro" && (
          <>
            <p className="kicker-soft">
              <span aria-hidden>{E?.icon}</span> {E?.name}
            </p>
            <div className="title-row">
              <InventorBadge id={_.id} />
              <h1 tabIndex={-1} className="focus-title">
                {_.name}
              </h1>
            </div>
            <Abbreviation c={_} big />
            <V2Status id={_.id} />
            {_.market && <PhotoCredits list={findMakers(_.market.maker)} />}
            <p className="focus-big">{_.oneLiner}</p>
          </>
        )}
        {P_d === "metaphor" && (
          <>
            <h2 tabIndex={-1} className="focus-h">
              תחשוב על זה כך
            </h2>
            <Illustration
              scene={_.illustration.scene}
              alt={_.illustration.alt}
            />
            <div className="focus-lines">
              {splitSentences(_.metaphor).map((G) => (
                <p key={G}>{G}</p>
              ))}
            </div>
          </>
        )}
        {P_d === "mapping" && (
          <>
            <h2 tabIndex={-1} className="focus-h">
              איך זה מתחבר
            </h2>
            <ul className="pairs">
              {_.mapping.map((G) => (
                <li key={G.real}>
                  <span className="pair-life">{G.real}</span>
                  <span className="pair-arrow" aria-label="זה">
                    ↓
                  </span>
                  <PairTech text={G.tech} />
                </li>
              ))}
            </ul>
          </>
        )}
        {P_d === "more" && _.market && (
          <>
            <div className="title-row">
              <InventorBadge id={_.id} small />
              <h2 tabIndex={-1} className="focus-h">
                בהרחבה
              </h2>
            </div>
            <div className="focus-lines">
              {splitSentences(_.market.more).map((G) => (
                <p key={G}>{G}</p>
              ))}
            </div>
          </>
        )}
        {P_d === "market" && _.market && (
          <>
            <h2 tabIndex={-1} className="focus-h">
              מי פיתח ומי המתחרים
            </h2>
            <div className="maker">
              <Logos list={makersFor(_.market.maker)} big named />
              <p>{_.market.maker}</p>
            </div>
            <PhotoCredits list={findMakers(_.market.maker)} />
            <InventorCard id={_.id} />
            <p className="alts-title">בשוק יש גם:</p>
            <ul className="alts">
              {_.market.alternatives.map((G) => (
                <li key={G.name}>
                  <p className="alt-head">
                    <Logos list={makersFor(G.by, 2)} />
                    <bdi dir="ltr" className="alt-name">
                      {G.name}
                    </bdi>
                    <span className="alt-by">
                      {"של "}
                      <bdi>{G.by}</bdi>
                    </span>
                  </p>
                  <p className="alt-note">{G.note}</p>
                  <AlternativeMaker name={G.name} />
                </li>
              ))}
            </ul>
          </>
        )}
        {P_d === "where" && (
          <>
            <h2 tabIndex={-1} className="focus-h">
              איפה זה אצלנו
            </h2>
            <ul className="where-list">
              {_.where.map((G) => (
                <li key={G}>
                  <span aria-hidden>📍</span> {G}
                </li>
              ))}
            </ul>
          </>
        )}
        {P_d === "check" && (
          <>
            <h2 tabIndex={-1} className="focus-h">
              {_.check.question}
            </h2>
            <blockquote className="statement">{_.check.statement}</blockquote>
            {p === null ? (
              <div className="yes-no">
                <button
                  type="button"
                  className="focus-btn"
                  onClick={() => setP(true)}
                >
                  כן
                </button>
                <button
                  type="button"
                  className="focus-btn"
                  onClick={() => setP(false)}
                >
                  לא
                </button>
              </div>
            ) : (
              <div
                className={`verdict ${p === _.check.isTrue ? "good" : "soft"}`}
                role="status"
              >
                <p className="verdict-title">
                  {p === _.check.isTrue ? "✓ נכון!" : "כמעט. בוא נראה:"}
                </p>
                <p>{_.check.isTrue ? "המשפט נכון." : _.myth.truth}</p>
              </div>
            )}
          </>
        )}
        {P_d === "decide" && (
          <>
            <h2 tabIndex={-1} className="focus-title small">
              הבנת את המושג?
            </h2>
            <p className="focus-big">{_.name}</p>
            <p className="focus-sub">
              {'"הבנתי" — הוא לא יחזור. "עוד לא" — הוא יחכה לך בסוף התור.'}
            </p>
          </>
        )}
      </div>
      <footer className="focus-actions">
        {P_d === "decide" ? (
          <>
            <button
              type="button"
              className="focus-btn primary"
              onClick={() => U(true)}
            >
              ✓ הבנתי
            </button>
            <button
              type="button"
              className="focus-btn"
              onClick={() => U(false)}
            >
              עוד לא
            </button>
          </>
        ) : (
          <div className="action-row">
            {d > 0 && (
              <button
                type="button"
                className="focus-btn ghost"
                onClick={q}
                aria-label="חזרה לצעד הקודם"
              >
                →
              </button>
            )}
            <button
              type="button"
              className="focus-btn primary"
              onClick={R}
              disabled={P_d === "check" && p === null}
            >
              הבא ←
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}

export function PairTech({ text }) {
  const e = /^(.*?)\s*\(([^()]*[A-Za-z][^()]*)\)\s*$/.exec(text);
  return e ? (
    <span className="pair-tech">
      {e[1]}
      <bdi dir="ltr" className="pair-term">
        {e[2]}
      </bdi>
    </span>
  ) : (
    <span className="pair-tech">{text}</span>
  );
}

export function SpeakButton({ id, url, text }) {
  const r = useAudio(id);
  return (
    <button
      type="button"
      className="focus-speak"
      aria-pressed={r}
      onClick={() => (r ? stopAudio() : playAudio(id, url, text))}
      aria-label={r ? "עצירת ההקראה" : "הקראת הצעד בקול"}
    >
      {r ? "⏹" : "🔊"}
    </button>
  );
}
