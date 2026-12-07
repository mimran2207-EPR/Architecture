import * as React from "react";
import "./legacy/museum.css";

import { stages, purposeFor, people } from "./pages/people/peopleData.js";
import { routes } from "./router.js";
const X = people;

const p = X.slice().sort(
  (t, c) =>
    t.stage - c.stage ||
    Number(c.what.some((h) => h.type === "concept")) -
      Number(t.what.some((h) => h.type === "concept")) ||
    t.nameHe.localeCompare(c.nameHe, "he"),
);

const _ = [...new Set(p.map((t) => t.stage))].sort((t, c) => t - c);

const z = [
  "#6fc3b5",
  "#7aa7d6",
  "#9b97e0",
  "#b496d8",
  "#d494bb",
  "#dc9a8e",
  "#d9aa6e",
  "#8bb8c4",
  "#86c08f",
];

const A = (t) => z[(t - 1) % z.length];

const $ = (t) => String(t).padStart(2, "0");

const k = (t) =>
  t
    .toLowerCase()
    .replace(/[׳'"״\-־.]/g, "")
    .replace(/\s+/g, " ");

const G = (t) =>
  t.nameHe
    .replace(/["׳״']/g, "")
    .split(/[\s־-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((c) => c[0])
    .join("");

const U = (t) =>
  t.wikiKind === "he"
    ? "לקריאה בוויקיפדיה"
    : t.wikiKind === "en"
      ? "לקריאה בוויקיפדיה (אנגלית)"
      : "לאתר האישי";

const D = (t) => p.filter((c) => c.stage === t);

function S({ text }) {
  const c = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(text);
  return !c || !/[֐-׿]/.test(c[1]) ? (
    <bdi>{text}</bdi>
  ) : (
    <>
      <span>{c[1]}</span>{" "}
      <bdi dir="ltr" className="mu-term">
        ({c[2]})
      </bdi>
    </>
  );
}
function J({ st }) {
  const h = {
    fill: "none",
    stroke: A(st),
    strokeWidth: 1.2,
  };

  const f = {
    1: (
      <g {...h}>
        {Array.from(
          {
            length: 6,
          },
          (i, a) =>
            Array.from(
              {
                length: 9,
              },
              (x, o) => (
                <rect
                  x={60 + o * 120}
                  y={60 + a * 110}
                  width="84"
                  height="64"
                  rx="8"
                  opacity={0.25 + ((a + o) % 3) * 0.2}
                  key={`${a}-${o}`}
                />
              ),
            ),
        )}
      </g>
    ),
    2: (
      <g {...h}>
        {Array.from(
          {
            length: 8,
          },
          (i, a) => (
            <path
              d={`M${80 + a * 140} 760 V300 a60 60 0 0 1 120 0 V760`}
              opacity={0.5}
              key={a}
            />
          ),
        )}
        <line x1="40" y1="300" x2="1240" y2="300" opacity={0.4} />
      </g>
    ),
    3: (
      <g {...h}>
        {Array.from(
          {
            length: 10,
          },
          (i, a) =>
            Array.from(
              {
                length: 8,
              },
              (x, o) => (
                <rect
                  x={(a % 2 ? 0 : 75) + o * 150}
                  y={40 + a * 72}
                  width="140"
                  height="62"
                  opacity={0.35}
                  key={`${a}-${o}`}
                />
              ),
            ),
        )}
      </g>
    ),
    4: (
      <g {...h}>
        {Array.from(
          {
            length: 6,
          },
          (i, a) => (
            <ellipse
              cx="640"
              cy={180 + a * 90}
              rx="420"
              ry="70"
              opacity={0.25 + a * 0.08}
              key={a}
            />
          ),
        )}
      </g>
    ),
    5: (
      <g {...h}>
        {Array.from(
          {
            length: 9,
          },
          (i, a) => (
            <path
              d={`M0 ${120 + a * 70} C 220 ${60 + a * 70}, 420 ${
                180 + a * 70
              }, 640 ${120 + a * 70} S 1060 ${60 + a * 70}, 1280 ${
                120 + a * 70
              }`}
              opacity={0.45}
              key={a}
            />
          ),
        )}
      </g>
    ),
    6: (
      <g {...h}>
        {Array.from(
          {
            length: 7,
          },
          (i, a) => (
            <circle
              cx="640"
              cy="400"
              r={70 + a * 70}
              opacity={0.6 - a * 0.07}
              key={a}
            />
          ),
        )}
        <path
          d="M640 330 a42 42 0 1 1 -0.1 0 M622 400 h36 l-8 90 h-20z"
          opacity={0.6}
        />
      </g>
    ),
    7: (
      <g {...h}>
        <path d="M120 400 H1160" opacity={0.6} />
        {[260, 520, 780].map((i, a) => (
          <path
            d={`M${i} 400 C ${i + 80} 400, ${i + 80} ${a % 2 ? 560 : 240}, ${
              i + 200
            } ${a % 2 ? 560 : 240} H ${i + 330} C ${i + 410} ${
              a % 2 ? 560 : 240
            }, ${i + 410} 400, ${i + 500} 400`}
            opacity={0.5}
            key={a}
          />
        ))}
        {Array.from(
          {
            length: 11,
          },
          (i, a) => (
            <circle cx={120 + a * 104} cy="400" r="9" opacity={0.7} key={a} />
          ),
        )}
      </g>
    ),
    8: (
      <g {...h}>
        {[
          [300, 260, 120],
          [430, 220, 160],
          [600, 250, 130],
          [820, 520, 150],
          [960, 480, 190],
          [1110, 520, 120],
        ].map(([i, a, x], o) => (
          <circle cx={i} cy={a} r={x} opacity={0.35} key={o} />
        ))}
      </g>
    ),
    9: (
      <g {...h}>
        <path
          d="M0 420 H380 l40 -140 l50 300 l50 -260 l40 100 H1280"
          strokeWidth={2}
          opacity={0.7}
        />
        {Array.from(
          {
            length: 5,
          },
          (i, a) => (
            <line
              x1="0"
              y1={180 + a * 120}
              x2="1280"
              y2={180 + a * 120}
              opacity={0.12}
              key={a}
            />
          ),
        )}
      </g>
    ),
  };

  return (
    <svg
      className="mu-motif"
      viewBox="0 0 1280 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      key={st}
    >
      {f[st] ?? f[1]}
    </svg>
  );
}
function C({ p: p_1, size }) {
  return p_1.photo ? (
    <img
      className={`mu-face ${size}`}
      src={`people/${p_1.photo.file}.jpg`}
      alt={size === "stage" ? p_1.nameHe : ""}
    />
  ) : (
    <span
      className={`mu-face mono ${size}`}
      role={size === "stage" ? "img" : undefined}
      aria-label={
        size === "stage" ? `${p_1.nameHe}, אין תמונה בשימוש חופשי` : undefined
      }
    >
      {G(p_1)}
    </span>
  );
}
function Museum() {
  const [t, setT] = React.useState(() => {
    const s = /[?&]p=(\d+)/.exec(location.hash);
    return s ? Math.min(p.length - 1, Number(s[1])) : 0;
  });

  const [h, setH] = React.useState(1);
  const [i, setI] = React.useState(false);
  const [x, setX] = React.useState(false);
  const [v, setV] = React.useState(false);
  const [b, setB] = React.useState("");
  const [l, setL] = React.useState(0);
  const ERef = React.useRef(null);
  const p_t = p[t];
  const p_t_stage = p_t.stage;

  const O = React.useMemo(() => D(p_t_stage), [p_t_stage]);

  const Y = O.indexOf(p_t);
  const P = _.indexOf(p_t_stage) + 1;
  React.useEffect(() => {
    document.title = `${p_t.nameHe} · האנשים שבנו את העתיד`;
  }, [p_t]);

  const H = (s) => {
    setH(s);
    setI(false);

    setT((n) => (n + s + p.length) % p.length);
  };

  const L = (s) => {
    setH(s >= t ? 1 : -1);
    setI(false);
    setT(s);
  };

  const B = (s) => {
    setX(false);

    L(p.findIndex((n) => n.stage === s));
  };

  React.useEffect(() => {
    const s = (n) => {
      if (!n.target.closest("input, textarea, select")) {
        if (x || v) {
          if (n.key === "Escape") {
            setX(false);
            setV(false);
          }

          return;
        }

        switch (n.key) {
          case "ArrowLeft":
            H(1);
            break;
          case "ArrowRight":
            H(-1);
            break;
          case "Escape":
            setI(false);
            break;
          case "/":
            n.preventDefault();
            ERef.current?.focus();
            break;
        }
      }
    };
    addEventListener("keydown", s);

    return () => removeEventListener("keydown", s);
  });
  const MRef = React.useRef(null);

  const Q = (s) =>
    (MRef.current = {
      x: s.touches[0].clientX,
      y: s.touches[0].clientY,
    });

  const V = (s) => {
    if (!MRef.current) {
      return;
    }
    const n = s.changedTouches[0].clientX - MRef.current.x;
    const d = s.changedTouches[0].clientY - MRef.current.y;
    MRef.current = null;

    if (Math.abs(n) > 50 && Math.abs(n) > Math.abs(d) * 1.4) {
      H(n > 0 ? 1 : -1);
    }
  };

  const N = React.useMemo(() => {
    const s = k(b.trim());
    return s
      ? p
          .map((n, d) => ({
            x: n,
            i: d,
          }))
          .filter(({ x: x_1 }) =>
            k(
              [
                x_1.nameHe,
                x_1.name,
                x_1.field,
                stages[x_1.stage]?.name ?? "",
                ...x_1.what.map((d) => d.label),
              ].join(" "),
            ).includes(s),
          )
          .sort(
            (n, d) =>
              +!k(`${n.x.nameHe} ${n.x.name}`).includes(s) -
              +!k(`${d.x.nameHe} ${d.x.name}`).includes(s),
          )
          .slice(0, 8)
      : [];
  }, [b]);

  const F = (s) => {
    setB("");
    L(s);
  };

  const R = p[(t - 1 + p.length) % p.length];
  const T = p[(t + 1) % p.length];
  const q = p_t.what[0];
  return (
    <div
      className="mu"
      style={{
        "--t": A(p_t_stage),
      }}
      onTouchStart={Q}
      onTouchEnd={V}
    >
      <J st={p_t_stage} />
      <header className="mu-top">
        <a className="mu-brand" href={routes.people}>
          המומחים
        </a>
        <div className="mu-search" role="search">
          <label htmlFor="mu-q" className="sr-only">
            חיפוש דמות לפי שם, תחום או פיתוח
          </label>
          <input
            id="mu-q"
            ref={ERef}
            type="search"
            value={b}
            placeholder="חיפוש דמות: שם, תחום או פיתוח"
            autoComplete="off"
            role="combobox"
            aria-expanded={!!b.trim()}
            aria-controls="mu-results"
            aria-activedescendant={N[l] ? `mu-r-${N[l].i}` : undefined}
            onChange={(s) => {
              setB(s.target.value);
              return setL(0);
            }}
            onKeyDown={(s) => {
              if (s.key === "ArrowDown") {
                s.preventDefault();
                setL((n) => Math.min(n + 1, N.length - 1));
              }

              if (s.key === "ArrowUp") {
                s.preventDefault();
                setL((n) => Math.max(n - 1, 0));
              }

              if (s.key === "Enter" && N[l]) {
                F(N[l].i);
              }

              if (s.key === "Escape") {
                setB("");
              }
            }}
          />
          {b.trim() && (
            <ul id="mu-results" role="listbox" className="mu-results">
              {N.length === 0 ? (
                <li
                  className="mu-empty"
                  role="option"
                  aria-selected={false}
                  aria-disabled
                >
                  לא מצאנו דמות בשם „{b.trim()}”. נסו שם באנגלית, או פתחו את{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setB("");
                      return setV(true);
                    }}
                  >
                    כל הדמויות
                  </button>
                </li>
              ) : (
                N.map(({ x: x_1, i: i_1 }, d) => (
                  <li
                    id={`mu-r-${i_1}`}
                    role="option"
                    aria-selected={d === l}
                    className={d === l ? "on" : ""}
                    onMouseEnter={() => setL(d)}
                    onClick={() => F(i_1)}
                    key={i_1}
                  >
                    <C p={x_1} size="mini" />
                    <span>
                      <b>{x_1.nameHe}</b> <bdi dir="ltr">{x_1.name}</bdi>
                      <small>
                        <S text={x_1.what[0]?.label ?? ""} />
                      </small>
                    </span>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
        <button type="button" className="mu-allbtn" onClick={() => setV(true)}>
          כל המומחים
        </button>
      </header>
      <div className="mu-chapter">
        <span className="mu-count">
          פרק{" "}
          <span dir="ltr" className="mu-num">
            {$(P)}
            {" / "}
            {$(_.length)}
          </span>
        </span>
        <h2>{stages[p_t_stage]?.name}</h2>
        <button
          type="button"
          className="mu-chbtn"
          onClick={() => setX(true)}
          aria-haspopup="dialog"
        >
          בחירת פרק
        </button>
      </div>
      <main className="mu-stage" aria-live="polite">
        <div className={`mu-figure ${h > 0 ? "fwd" : "back"}`} key={`f${t}`}>
          <div className="mu-niche">
            <C p={p_t} size="stage" />
          </div>
        </div>
        <div className={`mu-text ${h > 0 ? "fwd" : "back"}`} key={`t${t}`}>
          <p className="mu-pos">
            <bdi>{$(Y + 1)}</bdi>
            {" מתוך "}
            <bdi>{$(O.length)}</bdi>
            {" בפרק"}
          </p>
          <h1 className="mu-name">{p_t.nameHe}</h1>
          <p className="mu-en">
            <bdi dir="ltr">{p_t.name}</bdi>
            {p_t.countries.map((s) => (
              <img
                className="flag"
                src={`flags/${s.code.toLowerCase()}.svg`}
                alt={s.he}
                title={s.he}
                key={s.code}
              />
            ))}
          </p>
          {p_t.field && <p className="mu-field">{p_t.field}</p>}
          <p className="mu-contrib">{q?.role}</p>
          <p className="mu-made">
            פיתח:{" "}
            <b>
              <S text={q?.label ?? ""} />
            </b>
            {p_t.what.length > 1 && (
              <span>
                {" ועוד "}
                {p_t.what.length - 1}
              </span>
            )}
          </p>
          <button
            type="button"
            className="mu-story-btn"
            onClick={() => setI(true)}
            aria-expanded={i}
            aria-controls="mu-story"
          >
            גלו את הסיפור
          </button>
        </div>
      </main>
      <nav className="mu-nav" aria-label="מעבר בין דמויות">
        <button
          type="button"
          className="mu-peek prev"
          onClick={() => H(-1)}
          aria-label={`הדמות הקודמת: ${R.nameHe}`}
        >
          <span className="mu-arrow" aria-hidden>
            →
          </span>
          <C p={R} size="mini" />
          <span className="mu-peek-name">{R.nameHe}</span>
        </button>
        <button
          type="button"
          className="mu-peek next"
          onClick={() => H(1)}
          aria-label={`הדמות הבאה: ${T.nameHe}`}
        >
          <span className="mu-peek-name">{T.nameHe}</span>
          <C p={T} size="mini" />
          <span className="mu-arrow" aria-hidden>
            ←
          </span>
        </button>
      </nav>
      {i && (
        <aside
          id="mu-story"
          className="mu-story"
          aria-label={`הסיפור של ${p_t.nameHe}`}
        >
          <button
            type="button"
            className="mu-x"
            onClick={() => setI(false)}
            aria-label="סגירת הסיפור"
          >
            ✕
          </button>
          <h2>{p_t.nameHe}</h2>
          <p className="mu-story-step">
            {"פרק "}
            {P}
            {": "}
            {stages[p_t_stage]?.name}
          </p>
          {p_t.bio && (
            <section>
              <h3>מי זה</h3>
              <p>{p_t.bio}</p>
            </section>
          )}
          {p_t.process && (
            <section>
              <h3>התפקיד בתהליך הפיתוח</h3>
              <p>{p_t.process}</p>
            </section>
          )}
          <section>
            <h3>מה פיתח</h3>
            <ul className="mu-what">
              {p_t.what.map((s, n) => (
                <li key={n}>
                  {s.type === "concept" && s.id ? (
                    <a href={routes.concept(s.id)}>
                      <S text={s.label} />
                    </a>
                  ) : (
                    <S text={s.label} />
                  )}
                  {s.type === "alt" && <span className="mu-alt">מתחרה</span>}
                  {purposeFor(s) && (
                    <span className="mu-purpose">{purposeFor(s)}</span>
                  )}
                  {s.role && <span className="mu-role">{s.role}</span>}
                </li>
              ))}
            </ul>
          </section>
          <p className="mu-link">
            <a href={p_t.wiki} target="_blank" rel="noreferrer">
              {U(p_t)}
            </a>
          </p>
          <p className="mu-credit">
            {p_t.photo ? (
              <>
                צילום:{" "}
                <a href={p_t.photo.source} target="_blank" rel="noreferrer">
                  <bdi dir="ltr">
                    {p_t.photo.credit}
                    {", "}
                    {p_t.photo.license}
                  </bdi>
                </a>
              </>
            ) : (
              "אין תמונה בשימוש חופשי, ולכן מוצג מונוגרמה של השם."
            )}
          </p>
        </aside>
      )}
      {x && (
        <div
          className="mu-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="בחירת פרק"
          onClick={(s) => s.target === s.currentTarget && setX(false)}
        >
          <div className="mu-sheet">
            <div className="mu-sheet-head">
              <h2>הפרקים</h2>
              <button
                type="button"
                className="mu-x"
                onClick={() => setX(false)}
                aria-label="סגירה"
                autoFocus
              >
                ✕
              </button>
            </div>
            <ol className="mu-chapters">
              {_.map((s, n) => (
                <li
                  style={{
                    "--t": A(s),
                  }}
                  key={s}
                >
                  <button
                    type="button"
                    className={s === p_t_stage ? "on" : ""}
                    onClick={() => B(s)}
                  >
                    <span className="mu-ch-no">{$(n + 1)}</span>
                    <span className="mu-ch-name">{stages[s]?.name}</span>
                    <span className="mu-ch-faces" aria-hidden>
                      {D(s)
                        .filter((d) => d.photo)
                        .slice(0, 4)
                        .map((d) => (
                          <C p={d} size="mini" key={d.name} />
                        ))}
                    </span>
                    <span className="mu-ch-count">
                      {D(s).length}
                      {" אנשים"}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
      {v && (
        <Z
          current={t}
          onPick={(s) => {
            setV(false);
            return L(s);
          }}
          onClose={() => setV(false)}
        />
      )}
    </div>
  );
}
function Z({ current, onPick, onClose }) {
  const [f, setF] = React.useState("");
  const [a, setA] = React.useState(null);
  const [o, setO] = React.useState(30);
  const GRef = React.useRef(null);
  const b = k(f.trim());

  const j = p
    .map((l, u) => ({
      x: l,
      i: u,
    }))
    .filter(
      ({ x: x_1 }) =>
        (a === null || x_1.stage === a) &&
        (!b ||
          k(
            [
              x_1.nameHe,
              x_1.name,
              x_1.field,
              ...x_1.what.map((u) => u.label),
            ].join(" "),
          ).includes(b)),
    );

  React.useEffect(() => setO(30), [f, a]);

  React.useEffect(() => {
    const g_current = GRef.current;
    if (!g_current) {
      return;
    }
    const u = new IntersectionObserver(
      (E) => E[0].isIntersecting && setO((r) => r + 30),
      {
        rootMargin: "300px",
      },
    );
    u.observe(g_current);

    return () => u.disconnect();
  }, [j.length, o]);

  return (
    <div
      className="mu-all"
      role="dialog"
      aria-modal="true"
      aria-label="כל הדמויות"
    >
      <div className="mu-all-head">
        <h2>
          {"כל הדמויות "}
          <small>
            {j.length}
            {" מתוך "}
            {p.length}
          </small>
        </h2>
        <button
          type="button"
          className="mu-x"
          onClick={onClose}
          aria-label="חזרה לבמה"
        >
          ✕
        </button>
        <label className="mu-all-search">
          <span className="sr-only">חיפוש בגלריה</span>
          <input
            type="search"
            value={f}
            onChange={(l) => setF(l.target.value)}
            placeholder="חיפוש לפי שם, תחום או פיתוח"
            autoFocus
          />
        </label>
        <div className="mu-filter" role="group" aria-label="סינון לפי פרק">
          <button
            type="button"
            aria-pressed={a === null}
            onClick={() => setA(null)}
          >
            הכול
          </button>
          {_.map((l, u) => (
            <button
              type="button"
              aria-pressed={a === l}
              onClick={() => setA(a === l ? null : l)}
              style={{
                "--t": A(l),
              }}
              key={l}
            >
              <i aria-hidden /> {$(u + 1)} {stages[l]?.name}
            </button>
          ))}
          {(f || a !== null) && (
            <button
              type="button"
              className="mu-reset"
              onClick={() => {
                setF("");
                return setA(null);
              }}
            >
              איפוס
            </button>
          )}
        </div>
      </div>
      {j.length === 0 ? (
        <p className="mu-none">
          אין דמות שמתאימה לחיפוש הזה.{" "}
          <button
            type="button"
            onClick={() => {
              setF("");
              return setA(null);
            }}
          >
            איפוס החיפוש והסינון
          </button>
        </p>
      ) : (
        <ul className="mu-grid">
          {j.slice(0, o).map(({ x: x_1, i: i_1 }) => (
            <li
              style={{
                "--t": A(x_1.stage),
              }}
              key={i_1}
            >
              <button
                type="button"
                className={i_1 === current ? "on" : ""}
                onClick={() => onPick(i_1)}
              >
                <C p={x_1} size="card" />
                <b>{x_1.nameHe}</b>
                <span className="mu-card-en">
                  <bdi dir="ltr">{x_1.name}</bdi>
                </span>
                <span className="mu-card-what">
                  <S text={x_1.what[0]?.label ?? ""} />
                </span>
                <span className="mu-card-ch">{stages[x_1.stage]?.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {o < j.length && (
        <div ref={GRef} className="mu-more">
          <button type="button" onClick={() => setO((l) => l + 30)}>
            הצגת עוד ({j.length - o})
          </button>
        </div>
      )}
    </div>
  );
}
export default Museum;
