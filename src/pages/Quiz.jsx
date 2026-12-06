import * as React from "react";
import { categories, categoryById, concepts } from "../data/content.js";
import { inventorFor } from "../people/inventors.jsx";
import { routes } from "../router.js";

export const shuffle = (o) => {
  const e = [...o];
  for (let i = e.length - 1; i > 0; i--) {
    const r = Math.floor(Math.random() * (i + 1));
    [e[i], e[r]] = [e[r], e[i]];
  }
  return e;
};

export const firstSentenceOf = (o) =>
  o.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? o;

export function pickDistractors(o, e, i) {
  const r = shuffle(
    concepts.filter((d) => d.id !== o.id && d.category === o.category),
  );
  const l = shuffle(
    concepts.filter((d) => d.id !== o.id && d.category !== o.category),
  );
  const c = [];
  for (const d of [...r, ...l]) {
    const m = e(d);
    if (m && m !== i && !c.includes(m)) {
      c.push(m);
    }
    if (c.length === 3) {
      break;
    }
  }
  return c;
}

export function makeQuestion(o) {
  const e = ["what", "which", "truth"];
  if (o.abbr) {
    e.push("abbr");
  }
  if (inventorFor(o.id)) {
    e.push("who");
  }
  const i = e[Math.floor(Math.random() * e.length)];
  const r = (c, d, m, p) => {
    const v = shuffle([d, ...m]);
    return {
      concept: o,
      kind: i,
      prompt: c,
      options: v,
      correct: v.indexOf(d),
      explain: p,
    };
  };
  const l = `${o.name} (${o.term})`;
  switch (i) {
    case "which": {
      return r(
        `איזה מושג מתאים לתיאור הזה?
  "${o.oneLiner}"`,
        l,
        pickDistractors(o, (c) => `${c.name} (${c.term})`, l),
        firstSentenceOf(o.metaphor),
      );
    }
    case "abbr": {
      return r(
        `מה פירוש הקיצור ${o.abbr.short}?`,
        o.abbr.full,
        pickDistractors(o, (c) => c.abbr?.full, o.abbr.full),
        `${o.abbr.short} הוא ${o.name}: ${o.oneLiner}`,
      );
    }
    case "truth": {
      return r(
        `איזה משפט נכון לגבי ${l}?`,
        firstSentenceOf(o.myth.truth),
        pickDistractors(
          o,
          (c) => firstSentenceOf(c.myth.truth),
          firstSentenceOf(o.myth.truth),
        ),
        `טעות נפוצה: ${o.myth.myth.replace(/^יש (אנשים )?ש?חושבים ש/, "")}`,
      );
    }
    case "who": {
      const c = inventorFor(o.id);
      const d = (m) => inventorFor(m.id)?.nameHe;
      return r(
        `מי עומד מאחורי הרעיון של ${l}?`,
        c.nameHe,
        pickDistractors(o, d, c.nameHe),
        `${c.nameHe}: ${c.role}`,
      );
    }
    default: {
      return r(
        `מה זה ${l}?`,
        o.oneLiner,
        pickDistractors(o, (c) => c.oneLiner, o.oneLiner),
        firstSentenceOf(o.metaphor),
      );
    }
  }
}

export function makeQuiz(o) {
  if (o >= concepts.length) {
    return shuffle(concepts).map(makeQuestion);
  }
  const e = categories.map((r) =>
    shuffle(concepts.filter((l) => l.category === r.id)),
  );
  const i = [];
  for (let r = 0; i.length < o; r++) {
    const l = e[r % e.length];
    if (l.length) {
      i.push(l.pop());
    }
  }
  return shuffle(i).map(makeQuestion);
}

export const OPTION_LETTERS = ["א", "ב", "ג", "ד"];

export function QuizPage() {
  const [o, setO] = React.useState(null);
  const [i, setI] = React.useState(0);
  const [l, setL] = React.useState(null);
  const [d, setD] = React.useState([]);
  const PRef = React.useRef(null);
  React.useEffect(() => {
    document.title = "מבחן מסכם · טכנולוגיה בגובה העיניים";
  }, []);
  React.useEffect(() => PRef.current?.focus(), [o, i]);
  const v = (b) => {
    setO(
      Array.isArray(b) ? b.map((P) => makeQuestion(P.concept)) : makeQuiz(b),
    );
    setI(0);
    setL(null);
    setD([]);
  };
  if (!o) {
    return (
      <div className="quiz">
        <a
          className="quiz-exit"
          href={routes.focus}
          aria-label="חזרה למסך הראשי"
        >
          ✕
        </a>
        <p className="quiz-emoji" aria-hidden>
          📝
        </p>
        <h1 tabIndex={-1} ref={PRef}>
          מבחן מסכם
        </h1>
        <p className="quiz-sub">
          שאלות אמריקאיות על כל החומר. שאלה אחת בכל פעם, ותשובה מוסברת מיד.
        </p>
        <div className="quiz-sizes">
          {[
            [10, "קצר", "כ־5 דקות"],
            [20, "רגיל", "כ־10 דקות"],
            [concepts.length, "מלא", `כל ${concepts.length} המושגים`],
          ].map(([b, P, N]) => (
            <button
              type="button"
              className="quiz-size"
              onClick={() => v(b)}
              key={b}
            >
              <strong>{P}</strong>
              <span>
                <bdi>{b}</bdi>
                {" שאלות"}
              </span>
              <small>{N}</small>
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (i >= o.length) {
    const b = d.filter((R, q) => R === o[q].correct).length;
    const P = Math.round((b / o.length) * 100);
    const N = o.filter((R, q) => d[q] !== R.correct);
    return (
      <div className="quiz">
        <p className="quiz-emoji" aria-hidden>
          {P >= 85 ? "🏆" : P >= 60 ? "👏" : "💪"}
        </p>
        <h1 tabIndex={-1} ref={PRef}>
          {P >= 85 ? "מצוין!" : P >= 60 ? "יפה מאוד!" : "התחלה טובה!"}
        </h1>
        <p className="quiz-score">
          <bdi>{b}</bdi>
          {" מתוך "}
          <bdi>{o.length}</bdi>
          {" · "}
          <bdi>{P}%</bdi>
        </p>
        <div className="quiz-bar" aria-hidden>
          <span
            style={{
              width: `${P}%`,
            }}
          />
        </div>
        {N.length > 0 && (
          <section className="quiz-review" aria-labelledby="review-h">
            <h2 id="review-h">כדאי לחזור על:</h2>
            <ul>
              {N.map((R) => (
                <li key={R.concept.id}>
                  <a href={routes.concept(R.concept.id)}>
                    <strong>{R.concept.name}</strong>{" "}
                    <bdi dir="ltr">({R.concept.term})</bdi>
                  </a>
                  <span>{R.concept.oneLiner}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="quiz-actions">
          {N.length > 0 && (
            <button
              type="button"
              className="focus-btn primary"
              onClick={() => v(N)}
            >
              לתרגל רק את הטעויות ({N.length}) ←
            </button>
          )}
          <button
            type="button"
            className="focus-btn"
            onClick={() => setO(null)}
          >
            מבחן חדש
          </button>
          <a className="focus-btn" href={routes.focus}>
            למסך הראשי
          </a>
        </div>
      </div>
    );
  }
  const o_i = o[i];
  const S = categoryById.get(o_i.concept.category);
  const y = l !== null;
  const k = (b) => {
    if (!y) {
      setL(b);
      setD((P) => [...P, b]);
    }
  };
  const x = () => {
    setL(null);
    setI((b) => b + 1);
  };
  const [A, _] = o_i.prompt.split(`
`);
  return (
    <div className="quiz">
      <div className="quiz-top">
        <a className="quiz-exit" href={routes.focus} aria-label="יציאה מהמבחן">
          ✕
        </a>
        <p className="quiz-count">
          {"שאלה "}
          <bdi>{i + 1}</bdi>
          {" מתוך "}
          <bdi>{o.length}</bdi>
          {S && (
            <span className="quiz-topic">
              {" "}
              {"· "}
              <span aria-hidden>{S.icon}</span> {S.name}
            </span>
          )}
        </p>
        <div className="quiz-bar" aria-hidden>
          <span
            style={{
              width: `${(i / o.length) * 100}%`,
            }}
          />
        </div>
      </div>
      <h1 tabIndex={-1} ref={PRef} className="quiz-q">
        {A}
      </h1>
      {_ && <p className="quiz-quote">{_}</p>}
      <ol className="quiz-options">
        {o_i.options.map((b, P) => {
          const N = y
            ? P === o_i.correct
              ? "right"
              : P === l
                ? "wrong"
                : "dim"
            : "";
          return (
            <li key={b}>
              <button
                type="button"
                className={`quiz-option ${N}`}
                onClick={() => k(P)}
                aria-disabled={y}
                disabled={y && N === "dim"}
              >
                <span className="quiz-letter" aria-hidden>
                  {N === "right"
                    ? "✓"
                    : N === "wrong"
                      ? "✗"
                      : OPTION_LETTERS[P]}
                </span>
                <span className="quiz-option-text">{b}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {y && (
        <div
          className={`quiz-feedback ${l === o_i.correct ? "good" : "bad"}`}
          role="status"
        >
          <p className="quiz-verdict">
            {l === o_i.correct ? "נכון! 🎉" : "לא בדיוק."}
          </p>
          {l !== o_i.correct && (
            <p>
              {"התשובה הנכונה: "}
              <strong>{o_i.options[o_i.correct]}</strong>
            </p>
          )}
          <p className="quiz-explain">{o_i.explain}</p>
          <button
            type="button"
            className="focus-btn primary quiz-next"
            onClick={x}
            autoFocus
          >
            {i + 1 < o.length ? "לשאלה הבאה ←" : "לתוצאות ←"}
          </button>
        </div>
      )}
    </div>
  );
}
