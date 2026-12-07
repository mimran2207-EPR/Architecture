import * as React from "react";
import { Icon } from "../../components/Icon.jsx";
import { conceptById } from "../../data/content.js";
import { routes } from "../../router.js";
import {
  openTasks,
  partById,
  roleKinds,
  solutionActors,
  solutionLinks,
  solutionParts,
  solutionSteps,
  v2Summary,
  videoVsV2,
} from "./solutionData.js";

const CHAPTERS = ["הבעיה והמטרה", "התהליך מקצה לקצה", "מי משתתף", "הרכיבים והמפה", "המומחים", "מה הוחלט ומה פתוח"];

export const RoleKind = ({ k }) => <span className={`kind k-${k}`}>{roleKinds[k].name}</span>;

function SolutionMap({ lit, picked, onPick, label }) {
  const on = (id) => !lit || lit.includes(id);
  return (
    <svg className="sol-map" viewBox="0 0 860 500" role="group" aria-label={label}>
      {solutionLinks.map(([a, b]) => {
        const from = partById(a);
        const to = partById(b);
        const both = on(a) && on(b);
        return (
          <line
            key={a + b}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            className={`sol-edge ${lit && both ? "lit" : ""} ${lit && !both ? "dim" : ""}`}
          />
        );
      })}
      {solutionParts.map((p) => (
        <g
          key={p.id}
          className={`sol-node k-${p.kind} ${picked === p.id ? "picked" : ""} ${on(p.id) ? "" : "dim"}`}
          transform={`translate(${p.x} ${p.y})`}
          tabIndex={0}
          role="button"
          aria-label={`${p.name}, ${roleKinds[p.kind].name}`}
          aria-pressed={picked === p.id}
          onClick={() => onPick(p.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onPick(p.id);
            }
          }}
        >
          <rect x="-82" y="-30" width="164" height="60" rx="12" />
          <text y="-3" textAnchor="middle" className="sol-node-name">
            {p.name}
          </text>
          <text y="17" textAnchor="middle" className="sol-node-en" direction="ltr">
            {p.en}
          </text>
        </g>
      ))}
    </svg>
  );
}

function NextButton({ to, onGo, children }) {
  return (
    <button type="button" className="btn btn-primary sol-next" onClick={() => onGo(to)}>
      {children}
      <Icon name="arrow" />
    </button>
  );
}

function ChapterProblem({ go }) {
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>הבעיה והמטרה</h2>
      <div className="two-col" style={{ marginTop: 16 }}>
        <div className="panel">
          <h3>הבעיה</h3>
          <p>
            במערכת החדשה יש הרבה שירותים. כל אחד מהם צריך לדעת שלושה דברים על מי שפונה אליו: מי זה, לאיזו רשות הוא שייך,
            ומה מותר לו.
          </p>
          <p>אם כל שירות יבדוק את זה לבד, יהיו כללים שונים בכל מקום, ויהיה קשה לסגור גישה במהירות.</p>
        </div>
        <div className="panel good">
          <h3>התוצאה הרצויה</h3>
          <p>
            שירות אחד, שירות הזהות, עונה על שלוש השאלות לכל המערכת. המשתמש מזדהה פעם אחת, נכנס לרשות אחת, ומקבל בדיוק את
            ההרשאות שלו.
          </p>
          <p>שירות שני, שירות ההודעות, שולח את קוד הכניסה לטלפון או למייל.</p>
        </div>
      </div>
      <h3 style={{ marginTop: 32 }}>השפה של הדף</h3>
      <p>לכל דבר בסיפור יש סוג אחד מתוך חמישה. הצבע והתווית זהים בכל מקום.</p>
      <ul className="kinds">
        {Object.keys(roleKinds).map((k) => (
          <li key={k}>
            <RoleKind k={k} />
            <span>{roleKinds[k].what}</span>
          </li>
        ))}
      </ul>
      <NextButton to={1} onGo={go}>
        לתהליך מקצה לקצה
      </NextButton>
    </section>
  );
}

function ChapterFlow({ go, onPickPart }) {
  const [step, setStep] = React.useState(0);
  const s = solutionSteps[step];
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>התהליך מקצה לקצה: נועה נכנסת למערכת</h2>
      <p className="lead">
        עשרה שלבים, מהרגע שנועה מקלידה תעודת זהות ועד שהיא עובדת. בכל שלב: מי פועל, מה נכנס, מה קורה, מה יוצא, ומה קורה אם
        משהו נכשל.
      </p>
      <ol className="steps-rail" aria-label="שלבי התהליך">
        {solutionSteps.map((item, i) => (
          <li key={item.title}>
            <button
              type="button"
              className={i < step ? "done" : undefined}
              aria-current={i === step ? "step" : undefined}
              aria-label={`שלב ${i + 1}: ${item.title}`}
              onClick={() => setStep(i)}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="step-stage">
        <article className="panel step-card" aria-live="polite">
          <p className="step-no">
            <RoleKind k="step" />
            שלב {step + 1} מתוך {solutionSteps.length}
          </p>
          <h3>{s.title}</h3>
          <dl>
            <div>
              <dt>מי פועל</dt>
              <dd>{s.who}</dd>
            </div>
            <div>
              <dt>מה נכנס</dt>
              <dd>{s.input}</dd>
            </div>
            <div>
              <dt>מה קורה</dt>
              <dd>{s.does}</dd>
            </div>
            <div>
              <dt>מה יוצא</dt>
              <dd>{s.output}</dd>
            </div>
            <div className="fail">
              <dt>אם משהו נכשל</dt>
              <dd>{s.fail}</dd>
            </div>
            {s.human && (
              <div className="human">
                <dt>החלטה של אדם</dt>
                <dd>{s.human}</dd>
              </div>
            )}
          </dl>
          <div className="step-nav">
            <button type="button" className="btn" onClick={() => setStep((n) => n - 1)} disabled={step === 0}>
              <Icon name="back" />
              הקודם
            </button>
            {step < solutionSteps.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep((n) => n + 1)}>
                השלב הבא
                <Icon name="arrow" />
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => go(2)}>
                הלאה: מי משתתף
                <Icon name="arrow" />
              </button>
            )}
          </div>
        </article>
        <div className="map-box">
          <SolutionMap lit={s.nodes} picked={null} onPick={onPickPart} label="מפת הרכיבים. המוארים פועלים בשלב הזה" />
          <p>הרכיבים המוארים פועלים בשלב הזה. לחיצה על רכיב פותחת את התפקיד שלו.</p>
        </div>
      </div>
      <p className="also">
        רוצים לראות את זה זז? <a href={routes.explore}>הדמיה תלת־ממדית של הכניסה</a>, <a href={routes.film}>סרטון Login לארכיטקטים</a>,
        או <a href={routes.journey}>סרטון המסע</a> מהכניסה לאתר ועד הקבלה.
      </p>
    </section>
  );
}

function ChapterCast({ go }) {
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>מי משתתף</h2>
      <h3 style={{ marginTop: 20 }}>האנשים</h3>
      <ul className="cast">
        {solutionActors.map((a) => (
          <li key={a.name}>
            <RoleKind k={a.kind} />
            <b>{a.name}</b>
            <span>{a.does}</span>
          </li>
        ))}
      </ul>
      <h3 style={{ marginTop: 32 }}>המערכות והרכיבים</h3>
      <ul className="cast">
        {solutionParts.map((p) => (
          <li key={p.id}>
            <RoleKind k={p.kind} />
            <b>
              {p.name} <bdi dir="ltr" className="muted" style={{ fontWeight: 400 }}>{p.en}</bdi>
            </b>
            <span>{p.role}</span>
          </li>
        ))}
      </ul>
      <NextButton to={3} onGo={go}>
        למפת הרכיבים
      </NextButton>
    </section>
  );
}

function ChapterMap({ go, picked, setPicked }) {
  const part = partById(picked);
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>הרכיבים והמפה</h2>
      <p className="lead">כל קו הוא מעבר מידע בין שני רכיבים. לוחצים על רכיב כדי לראות את התפקיד שלו.</p>
      <div className="map-stage">
        <div>
          <SolutionMap picked={picked} onPick={setPicked} label="מפת הרכיבים" />
          <ul className="legend">
            {["system", "part", "human"].map((k) => (
              <li key={k}>
                <RoleKind k={k} />
              </li>
            ))}
          </ul>
        </div>
        <div className="panel node-card" aria-live="polite">
          {part ? (
            <>
              <RoleKind k={part.kind} />
              <h3>
                {part.name} <bdi dir="ltr" className="muted" style={{ fontWeight: 400 }}>{part.en}</bdi>
              </h3>
              <p>{part.role}</p>
              {part.concept && conceptById.get(part.concept) && (
                <a className="text-link" href={routes.concept(part.concept)}>
                  לכרטיס המושג <Icon name="arrow" />
                </a>
              )}
            </>
          ) : (
            <p className="muted">בחרו רכיב במפה.</p>
          )}
        </div>
      </div>
      <NextButton to={4} onGo={go}>
        הלאה: המומחים
      </NextButton>
    </section>
  );
}

function ChapterExperts({ go }) {
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>המומחים</h2>
      <div className="two-col" style={{ marginTop: 16 }}>
        <div className="panel">
          <h3>מי הם</h3>
          <p>
            האנשים שבנו או הגו כל פתרון שמופיע באתר. למשל מי שיצר את Git, או מי שתיאר לראשונה קוד חד־פעמי.
          </p>
          <p>לכל מומחה: תמונה, רקע קצר, מה פיתח, למה זה משמש, והתפקיד של הפיתוח בתהליך.</p>
          <a className="btn" href={routes.people}>
            לדף המומחים <Icon name="arrow" />
          </a>
        </div>
        <div className="panel">
          <h3>המוזיאון</h3>
          <p>אותם אנשים, מסודרים כתערוכה: פרק אחרי פרק, מהרעיון הראשון ועד הכלים שאנחנו משתמשים בהם היום.</p>
          <a className="btn" href={routes.gallery}>
            למוזיאון <Icon name="arrow" />
          </a>
        </div>
      </div>
      <NextButton to={5} onGo={go}>
        הלאה: מה הוחלט ומה פתוח
      </NextButton>
    </section>
  );
}

function ChapterDecisions() {
  return (
    <section className="sol-sec" aria-labelledby="ch-title">
      <h2 id="ch-title" tabIndex={-1}>מה הוחלט ומה פתוח</h2>
      <p className="lead">
        מסמך V2 הוא טיוטת הצעה. הוא מציין בעצמו שהפתרון עוד לא נבדק מול מערכות אמיתיות, ולכן יש כאן שלוש רשימות נפרדות.
      </p>
      <div className="board">
        {v2Summary.map((col) => (
          <section className={`c-${col.key}`} key={col.key} aria-labelledby={`col-${col.key}`}>
            <h3 id={`col-${col.key}`}>
              {col.title} <small>{col.items.length}</small>
            </h3>
            <p className="note">{col.note}</p>
            <ul>
              {col.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <h3 style={{ marginTop: 36 }}>מה השתנה באתר בעקבות V2</h3>
      <ul className="changed">
        {videoVsV2.map((c) => (
          <li key={c.was}>
            <span className="was">קודם: {c.was}</span>
            <span className="now">עכשיו: {c.now}</span>
          </li>
        ))}
      </ul>
      <h3 style={{ marginTop: 36 }}>סדר העבודה שהמסמך מציע</h3>
      <ol className="rollout">
        {openTasks.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
    </section>
  );
}

const readChapter = () =>
  Math.min(CHAPTERS.length - 1, Math.max(0, Number(/[?&]c=(\d)/.exec(location.hash)?.[1] ?? 1) - 1));

export function SolutionPage() {
  const [chapter, setChapter] = React.useState(readChapter);
  const [picked, setPicked] = React.useState("identity");
  const topRef = React.useRef(null);
  const shown = React.useRef(chapter);

  React.useEffect(() => {
    document.title = `${CHAPTERS[chapter]} · הפתרון · טכנולוגיה בגובה העיניים`;
    history.replaceState(null, "", `${routes.solution}?c=${chapter + 1}`);
    if (shown.current === chapter) return;
    shown.current = chapter;
    topRef.current?.scrollIntoView({ block: "start" });
    document.getElementById("ch-title")?.focus({ preventScroll: true });
  }, [chapter]);

  const pickPart = (id) => {
    setPicked(id);
    setChapter(3);
  };

  return (
    <div className="wrap page">
      <header className="sol-head">
        <p className="eyebrow-note">הפתרון, לפי מסמך V2 מיום 12 בנובמבר 2026 (טיוטת הצעה)</p>
        <h1>איך המערכת יודעת מי נכנס, לאיזו רשות, ומה מותר לו</h1>
      </header>
      <nav className="chapters-nav" aria-label="פרקי הסיפור" ref={topRef}>
        <ol>
          {CHAPTERS.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                className={i < chapter ? "done" : undefined}
                aria-current={i === chapter ? "step" : undefined}
                onClick={() => setChapter(i)}
              >
                <span className="no" aria-hidden="true">
                  {i < chapter ? <Icon name="check" className="" /> : i + 1}
                </span>
                {name}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div key={chapter} style={{ animation: "stage-in 260ms var(--ease-out)" }}>
        {chapter === 0 && <ChapterProblem go={setChapter} />}
        {chapter === 1 && <ChapterFlow go={setChapter} onPickPart={pickPart} />}
        {chapter === 2 && <ChapterCast go={setChapter} />}
        {chapter === 3 && <ChapterMap go={setChapter} picked={picked} setPicked={setPicked} />}
        {chapter === 4 && <ChapterExperts go={setChapter} />}
        {chapter === 5 && <ChapterDecisions />}
      </div>
    </div>
  );
}
