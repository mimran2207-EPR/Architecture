import * as React from "react";
import { conceptById } from "../../data/content.js";
import {
  openTasks,
  partById,
  roleKinds,
  solutionActors,
  solutionChapters,
  solutionLinks,
  solutionParts,
  solutionSteps,
  statusById,
  statusLabels,
  v2Summary,
  videoVsV2,
} from "./solutionData.js";
import { routes } from "../../router.js";

export const RoleKind = ({ k }) => (
  <span className={`sol-kind k-${k}`}>{roleKinds[k].name}</span>
);

export function V2Status({ id }) {
  const xM_o = statusById[id];
  return xM_o ? (
    <p className={`v2-status s-${xM_o.state}`}>
      <b>{statusLabels[xM_o.state]}</b>
      <span>{xM_o.note}</span>
      <a href={routes.solution}>לפי מסמך V2</a>
    </p>
  ) : null;
}

export function SolutionMap({ lit, picked, onPick }) {
  const r = (l) => !lit || lit.includes(l);
  return (
    <svg
      className="sol-map"
      viewBox="0 0 860 500"
      role="group"
      aria-label="מפת הרכיבים"
    >
      {solutionLinks.map(([l, c]) => {
        const d = partById(l);
        const m = partById(c);
        return (
          <line
            x1={d.x}
            y1={d.y}
            x2={m.x}
            y2={m.y}
            className={`sol-edge ${r(l) && r(c) && lit ? "lit" : ""} ${lit && !(r(l) && r(c)) ? "dim" : ""}`}
            key={l + c}
          />
        );
      })}
      {solutionParts.map((l) => (
        <g
          className={`sol-node k-${l.kind} ${picked === l.id ? "picked" : ""} ${r(l.id) ? "" : "dim"}`}
          transform={`translate(${l.x} ${l.y})`}
          tabIndex={0}
          role="button"
          aria-label={`${l.name}, ${roleKinds[l.kind].name}`}
          aria-pressed={picked === l.id}
          onClick={() => onPick(l.id)}
          onKeyDown={(c) =>
            (c.key === "Enter" || c.key === " ") &&
            (c.preventDefault(), onPick(l.id))
          }
          key={l.id}
        >
          <rect x="-82" y="-30" width="164" height="60" rx="14" />
          <text y="-3" textAnchor="middle" className="sol-node-name">
            {l.name}
          </text>
          <text
            y="17"
            textAnchor="middle"
            className="sol-node-en"
            direction="ltr"
          >
            {l.en}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function SolutionHint({ id }) {
  if (!id) {
    return (
      <p className="sol-hint">לחצו על רכיב במפה כדי לראות מה התפקיד שלו.</p>
    );
  }
  const e = partById(id);
  return (
    <div className="sol-nodecard">
      <RoleKind k={e.kind} />
      <h3>
        {e.name} <bdi dir="ltr">{e.en}</bdi>
      </h3>
      <p>{e.role}</p>
      {e.concept && conceptById.get(e.concept) && (
        <a href={routes.concept(e.concept)}>לכרטיס המלא של המושג</a>
      )}
    </div>
  );
}

export function SolutionPage() {
  const [o, setO] = React.useState(() =>
    Math.min(
      5,
      Math.max(0, Number(/[?&]c=(\d)/.exec(location.hash)?.[1] ?? 1) - 1),
    ),
  );
  const [i, setI] = React.useState(0);
  const [l, setL] = React.useState("identity");
  React.useEffect(() => {
    document.title = `${solutionChapters[o]} · הפתרון · טכנולוגיה בגובה העיניים`;
    document.getElementById("sol-top")?.scrollIntoView({
      block: "start",
    });
  }, [o]);
  const Uu_i = solutionSteps[i];
  return (
    <div className="container page sol" id="sol-top">
      <header className="sol-head">
        <p className="sol-eyebrow">
          הפתרון, לפי מסמך V2 מיום 12 בנובמבר 2026 (טיוטת הצעה)
        </p>
        <h1>איך המערכת יודעת מי נכנס, לאיזו רשות, ומה מותר לו</h1>
      </header>
      <nav className="sol-chapters" aria-label="פרקי הסיפור">
        {solutionChapters.map((m, p) => (
          <button
            type="button"
            aria-current={p === o ? "step" : undefined}
            className={p === o ? "on" : p < o ? "done" : ""}
            onClick={() => setO(p)}
            key={m}
          >
            <span className="sol-ch-no">{p + 1}</span>
            {m}
          </button>
        ))}
      </nav>
      {o === 0 && (
        <section className="sol-sec">
          <h2>הבעיה והמטרה</h2>
          <div className="sol-two">
            <div className="sol-box">
              <h3>הבעיה</h3>
              <p>
                במערכת החדשה יש הרבה שירותים. כל אחד מהם צריך לדעת שלושה דברים
                על מי שפונה אליו: מי זה, לאיזו רשות הוא שייך, ומה מותר לו.
              </p>
              <p>
                אם כל שירות יבדוק את זה לבד, יהיו כללים שונים בכל מקום, ויהיה
                קשה לסגור גישה במהירות.
              </p>
            </div>
            <div className="sol-box good">
              <h3>התוצאה הרצויה</h3>
              <p>
                שירות אחד, שירות הזהות, עונה על שלוש השאלות לכל המערכת. המשתמש
                מזדהה פעם אחת, נכנס לרשות אחת, ומקבל בדיוק את ההרשאות שלו.
              </p>
              <p>
                שירות שני, שירות ההודעות, שולח את קוד הכניסה לטלפון או למייל.
              </p>
            </div>
          </div>
          <h3 className="sol-sub">השפה של האתר</h3>
          <p>
            בכל האתר, לכל דבר יש סוג אחד מתוך חמישה. הצבע והתווית זהים בכל מקום.
          </p>
          <ul className="sol-kinds">
            {Object.keys(roleKinds).map((m) => (
              <li key={m}>
                <RoleKind k={m} />
                <span>{roleKinds[m].what}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="sol-next" onClick={() => setO(1)}>
            להמשיך לתהליך מקצה לקצה
          </button>
        </section>
      )}
      {o === 1 && (
        <section className="sol-sec">
          <h2>התהליך מקצה לקצה: נועה נכנסת למערכת</h2>
          <p className="sol-lead">
            עשרה שלבים, מהרגע שנועה מקלידה תעודת זהות ועד שהיא עובדת. בכל שלב:
            מי פועל, מה נכנס, מה קורה, מה יוצא, ומה קורה אם משהו נכשל.
          </p>
          <ol className="sol-steps" aria-label="שלבי התהליך">
            {solutionSteps.map((m, p) => (
              <li key={m.title}>
                <button
                  type="button"
                  className={p === i ? "on" : p < i ? "done" : ""}
                  aria-current={p === i ? "step" : undefined}
                  onClick={() => setI(p)}
                  aria-label={`שלב ${p + 1}: ${m.title}`}
                >
                  {p + 1}
                </button>
              </li>
            ))}
          </ol>
          <div className="sol-scene">
            <article className="sol-step" aria-live="polite">
              <p className="sol-step-no">
                <RoleKind k="step" />
                {" שלב "}
                {i + 1}
                {" מתוך "}
                {solutionSteps.length}
              </p>
              <h3>{Uu_i.title}</h3>
              <dl>
                <div>
                  <dt>מי פועל</dt>
                  <dd>{Uu_i.who}</dd>
                </div>
                <div>
                  <dt>מה נכנס</dt>
                  <dd>{Uu_i.input}</dd>
                </div>
                <div>
                  <dt>מה קורה</dt>
                  <dd>{Uu_i.does}</dd>
                </div>
                <div>
                  <dt>מה יוצא</dt>
                  <dd>{Uu_i.output}</dd>
                </div>
                <div className="fail">
                  <dt>אם משהו נכשל</dt>
                  <dd>{Uu_i.fail}</dd>
                </div>
                {Uu_i.human && (
                  <div className="human">
                    <dt>החלטה של אדם</dt>
                    <dd>{Uu_i.human}</dd>
                  </div>
                )}
              </dl>
              <div className="sol-step-nav">
                <button
                  type="button"
                  onClick={() => setI((m) => Math.max(0, m - 1))}
                  disabled={i === 0}
                >
                  השלב הקודם
                </button>
                {i < solutionSteps.length - 1 ? (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => setI((m) => m + 1)}
                  >
                    השלב הבא
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => setO(2)}
                  >
                    להמשיך: מי משתתף
                  </button>
                )}
              </div>
            </article>
            <div className="sol-scene-map">
              <SolutionMap
                lit={Uu_i.nodes}
                picked={null}
                onPick={(m) => {
                  setL(m);
                  return setO(3);
                }}
              />
              <p className="sol-hint">
                הרכיבים המוארים הם אלה שפועלים בשלב הזה.
              </p>
            </div>
          </div>
          <p className="sol-also">
            {"לארכיטקטים: "}
            <a href={routes.film}>סרטון Login באמצעות OTP, עם BFF ו־JWT</a>
            {". המסע הרחב, מהכניסה לאתר ועד הקבלה: "}
            <a href={routes.journey}>לסרטון המסע</a>
          </p>
        </section>
      )}
      {o === 2 && (
        <section className="sol-sec">
          <h2>מי משתתף</h2>
          <h3 className="sol-sub">האנשים</h3>
          <ul className="sol-cast">
            {solutionActors.map((m) => (
              <li key={m.name}>
                <RoleKind k={m.kind} />
                <b>{m.name}</b>
                <span>{m.does}</span>
              </li>
            ))}
          </ul>
          <h3 className="sol-sub">המערכות והרכיבים</h3>
          <ul className="sol-cast">
            {solutionParts.map((m) => (
              <li key={m.id}>
                <RoleKind k={m.kind} />
                <b>
                  {m.name} <bdi dir="ltr">{m.en}</bdi>
                </b>
                <span>{m.role}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="sol-next" onClick={() => setO(3)}>
            להמשיך למפת הרכיבים
          </button>
        </section>
      )}
      {o === 3 && (
        <section className="sol-sec">
          <h2>הרכיבים והמפה</h2>
          <p className="sol-lead">
            כל קו הוא מעבר מידע בין שני רכיבים. לחצו על רכיב כדי לראות את התפקיד
            שלו.
          </p>
          <div className="sol-scene">
            <div className="sol-scene-map wide">
              <SolutionMap picked={l} onPick={setL} />
              <ul className="sol-legend">
                {["system", "part", "step"].map((m) => (
                  <li key={m}>
                    <RoleKind k={m} />
                  </li>
                ))}
              </ul>
            </div>
            <SolutionHint id={l} />
          </div>
          <button type="button" className="sol-next" onClick={() => setO(4)}>
            להמשיך: העוזר והמומחים
          </button>
        </section>
      )}
      {o === 4 && (
        <section className="sol-sec">
          <h2>העוזר והמומחים</h2>
          <div className="sol-two">
            <div className="sol-box">
              <h3>העוזר (הצ׳אט)</h3>
              <p>
                <b>מתי פונים:</b>
                {" כשמשהו לא ברור, בכל דף. הכפתור הירוק העגול בפינת המסך."}
              </p>
              <p>
                <b>מה הוא מקבל:</b>
                {
                  " את השאלה שלכם, את הכרטיס של המושג שאתם בו, ואת עיקרי מסמך V2."
                }
              </p>
              <p>
                <b>מה הוא מחזיר:</b>
                {" תשובה קצרה בעברית פשוטה, עם דוגמה כשזה עוזר."}
              </p>
              <p className="sol-note">
                העוזר הוא בינה מלאכותית. הוא עונה רק אחרי שמוגדר מפתח בשרת, ויש
                מגבלה של 20 שאלות ביום למשתמש. כדאי לבדוק דברים חשובים מול
                המסמך.
              </p>
            </div>
            <div className="sol-box">
              <h3>המומחים</h3>
              <p>
                <b>מי הם:</b>
                {
                  " האנשים שבנו או הגו כל פתרון שמופיע באתר. למשל מי שיצר את Git, או מי שתיאר לראשונה קוד חד־פעמי."
                }
              </p>
              <p>
                <b>מה מקבלים:</b>
                {
                  " לכל מומחה: תמונה, רקע קצר, מה פיתח, למה זה משמש, והתפקיד של הפיתוח בתהליך."
                }
              </p>
              <p>
                <b>איפה:</b>
                {" הכול מרוכז בדף אחד."}
              </p>
              <a className="sol-next as-link" href={routes.people}>
                לדף המומחים
              </a>
            </div>
          </div>
          <button type="button" className="sol-next" onClick={() => setO(5)}>
            להמשיך: מה הוחלט ומה פתוח
          </button>
        </section>
      )}
      {o === 5 && (
        <section className="sol-sec">
          <h2>מה הוחלט ומה פתוח</h2>
          <p className="sol-lead">
            מסמך V2 הוא טיוטת הצעה. הוא מציין בעצמו שהפתרון עוד לא נבדק מול
            מערכות אמיתיות. לכן יש כאן שלוש רשימות נפרדות.
          </p>
          <div className="sol-board">
            {v2Summary.map((m) => (
              <section className={`sol-col c-${m.key}`} key={m.key}>
                <h3>
                  {m.title} <small>{m.items.length}</small>
                </h3>
                <p className="sol-col-note">{m.note}</p>
                <ul>
                  {m.items.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <h3 className="sol-sub">מה השתנה באתר בעקבות V2</h3>
          <ul className="sol-changed">
            {videoVsV2.map((m) => (
              <li key={m.was}>
                <span className="was">
                  {"קודם: "}
                  {m.was}
                </span>
                <span className="now">
                  {"עכשיו: "}
                  {m.now}
                </span>
              </li>
            ))}
          </ul>
          <h3 className="sol-sub">סדר העבודה שהמסמך מציע</h3>
          <ol className="sol-rollout">
            {openTasks.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
