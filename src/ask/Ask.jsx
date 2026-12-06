import * as React from "react";
import {
  SITE_CONTEXT,
  askContextFor,
  askHistory,
  useCurrentConcept,
} from "./askContext.js";
import { conceptById } from "../data/content.js";

export function AskButton({ raised }) {
  const [e, setE] = React.useState(false);
  const r = useCurrentConcept();
  return /[?&]render/.test(location.hash) ? null : (
    <>
      {!e && (
        <button
          type="button"
          className={`ask-fab ${raised ? "raised" : ""}`}
          onClick={() => setE(true)}
          aria-haspopup="dialog"
          aria-label="פתיחת העוזר: שאלו כל שאלה על החומר"
        >
          <svg viewBox="0 0 32 32" aria-hidden>
            <path
              d="M16 3C8.8 3 3 8.3 3 14.9c0 3.4 1.6 6.5 4.1 8.6L6 29l5.8-3.1c1.3.4 2.7.6 4.2.6 7.2 0 13-5.3 13-11.6S23.2 3 16 3z"
              fill="currentColor"
            />
            <circle cx="10.5" cy="15" r="1.8" fill="#fff" />
            <circle cx="16" cy="15" r="1.8" fill="#fff" />
            <circle cx="21.5" cy="15" r="1.8" fill="#fff" />
          </svg>
          <span className="ask-fab-tip">שאלו את העוזר</span>
        </button>
      )}
      {e && <AskDialog conceptId={r} onClose={() => setE(false)} />}
    </>
  );
}

export function AskDialog({ conceptId, onClose }) {
  const [i, setI] = React.useState(conceptId ? "concept" : "site");
  React.useEffect(() => setI(conceptId ? "concept" : "site"), [conceptId]);
  const l = i === "concept" && conceptId ? conceptId : null;
  const c = l ?? SITE_CONTEXT;
  const d = l ? conceptById.get(l) : undefined;
  const [m, setM] = React.useState(() => askHistory.get(c) ?? []);
  React.useEffect(() => setM(askHistory.get(c) ?? []), [c]);
  const [v, setV] = React.useState("");
  const [S, setS] = React.useState(false);
  const [k, setK] = React.useState(null);
  const ARef = React.useRef(null);
  const _Ref = React.useRef(null);
  React.useEffect(() => {
    askHistory.set(c, m);
    _Ref.current?.scrollTo({
      top: _Ref.current.scrollHeight,
    });
  }, [c, m]);
  React.useEffect(() => {
    ARef.current?.focus();
    const P = (N) => N.key === "Escape" && onClose();
    addEventListener("keydown", P);
    return () => removeEventListener("keydown", P);
  }, [onClose]);
  const b = async (P) => {
    const N = P.trim();
    if (!N || S) {
      return;
    }
    setV("");
    setS(true);
    const R = m
      .filter((U) => !U.error && U.a)
      .map(({ q: q_1, a }) => ({
        q: q_1,
        a: a,
      }));
    setM((U) => [
      ...U,
      {
        q: N,
        a: "",
      },
    ]);
    const q = (U) =>
      setM((B) => B.map((O, E) => (E === B.length - 1 ? U(O) : O)));
    try {
      const U = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          id: l,
          question: N,
          history: R,
        }),
      });
      if (!U.ok || !U.body) {
        const T = await U.json().catch(() => ({
          error: "העוזר לא זמין כרגע.",
        }));
        q((I) => ({
          ...I,
          a: T.error ?? "העוזר לא זמין כרגע.",
          error: true,
        }));
        return;
      }
      const B = U.body.getReader();
      const O = new TextDecoder();
      let E = "";
      while (true) {
        const { done, value } = await B.read();
        if (done) {
          break;
        }
        E += O.decode(value, {
          stream: true,
        });
        let G;
        while (
          (G = E.indexOf(`

`)) >= 0
        ) {
          const J = E.slice(0, G).replace(/^data: /, "");
          E = E.slice(G + 2);
          try {
            const oe = JSON.parse(J);
            if (oe.t) {
              q((ue) => ({
                ...ue,
                a: ue.a + oe.t,
              }));
            }
            if (oe.error) {
              q((ue) => ({
                ...ue,
                a: ue.a
                  ? `${ue.a}

${oe.error}`
                  : oe.error,
                error: !ue.a,
              }));
            }
            if (oe.done && typeof oe.left == "number") {
              setK(oe.left);
            }
          } catch {}
        }
      }
    } catch {
      q((U) => ({
        ...U,
        a: "אין חיבור לעוזר. בדקו את האינטרנט ונסו שוב.",
        error: true,
      }));
    } finally {
      setS(false);
      ARef.current?.focus();
    }
  };
  return (
    <div
      className="ask-backdrop"
      onClick={(P) => P.target === P.currentTarget && onClose()}
    >
      <section
        className="ask-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-title"
      >
        <header className="ask-head">
          <span className="ask-avatar" aria-hidden>
            <svg viewBox="0 0 32 32">
              <path
                d="M16 3C8.8 3 3 8.3 3 14.9c0 3.4 1.6 6.5 4.1 8.6L6 29l5.8-3.1c1.3.4 2.7.6 4.2.6 7.2 0 13-5.3 13-11.6S23.2 3 16 3z"
                fill="currentColor"
              />
            </svg>
          </span>
          <div className="ask-head-text">
            <h2 id="ask-title">העוזר של טכנולוגיה בגובה העיניים</h2>
            <p>
              עונה בעברית פשוטה, על סמך החומר באתר. התשובות נכתבות בידי בינה
              מלאכותית (Claude).
            </p>
          </div>
          <button
            type="button"
            className="ask-x"
            onClick={onClose}
            aria-label="סגירת העוזר"
          >
            ✕
          </button>
        </header>
        {conceptId && (
          <div className="ask-scope" role="group" aria-label="על מה לשאול">
            <button
              type="button"
              aria-pressed={i === "concept"}
              onClick={() => setI("concept")}
            >
              {"על המושג: "}
              {conceptById.get(conceptId)?.name}
            </button>
            <button
              type="button"
              aria-pressed={i === "site"}
              onClick={() => setI("site")}
            >
              על כל החומר
            </button>
          </div>
        )}
        <div className="ask-log" ref={_Ref} aria-live="polite">
          {m.length === 0 && (
            <div className="ask-start">
              <p>
                {d
                  ? `מה לא ברור ב„${d.name}”? אפשר לשאול כל שאלה, גם הכי בסיסית.`
                  : "שלום! אפשר לשאול על כל מושג, כל שלב בתהליך, או מה ההבדל בין דברים."}
              </p>
              <div className="ask-chips">
                {askContextFor(l).map((P) => (
                  <button type="button" onClick={() => b(P)} key={P}>
                    {P}
                  </button>
                ))}
              </div>
            </div>
          )}
          {m.map((P, N) => (
            <div className="ask-turn" key={N}>
              <p className="ask-q">{P.q}</p>
              <div className={`ask-a ${P.error ? "err" : ""}`}>
                {P.a ? (
                  P.a.split(/\n{2,}/).map((R, q) => <p key={q}>{R}</p>)
                ) : (
                  <span className="ask-typing" aria-label="העוזר כותב">
                    ● ● ●
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <form
          className="ask-form"
          onSubmit={(P) => {
            P.preventDefault();
            b(v);
          }}
        >
          <label htmlFor="ask-q" className="sr-only">
            השאלה שלכם
          </label>
          <textarea
            id="ask-q"
            ref={ARef}
            value={v}
            onChange={(P) => setV(P.target.value)}
            onKeyDown={(P) => {
              if (P.key === "Enter" && !P.shiftKey) {
                P.preventDefault();
                b(v);
              }
            }}
            rows={2}
            maxLength={600}
            placeholder="כתבו שאלה ולחצו Enter"
          />
          <button type="submit" disabled={S || !v.trim()} aria-label="שליחה">
            {S ? "…" : "שליחה"}
          </button>
        </form>
        {k !== null && (
          <p className="ask-left">
            {"נשארו לכם "}
            {k}
            {" שאלות להיום."}
          </p>
        )}
      </section>
    </div>
  );
}
