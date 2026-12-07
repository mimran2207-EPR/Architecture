import * as React from "react";
import "../legacy/journey.css";
import "../legacy/people.css";
import { stopAudio } from "../audio.js";
import { conceptById } from "../data/content.js";
import { JourneyScene } from "./scene.js";
import { sceneData } from "./sceneData.js";
import { InventorMini, InventorPhotoCredits } from "../people/inventors.jsx";
import { routes } from "../router.js";

export const { nodes, scenes } = sceneData;

export const nodeById = new Map(nodes.map((o) => [o.id, o]));

export const taskStates = [
  "Created · נוצרה",
  "Delivered · נמסרה",
  "Running · רצה",
  "Completed · הושלמה",
];

export const RENDER_MODE =
  typeof window !== "undefined" && window.location.hash.includes("render");

export const forSpeech = (o) =>
  o
    .replace(/CI\/CD/g, "C I, C D")
    .replace(/\b([A-Z]{2,5})\b/g, (e) => e.split("").join(" "));

export function JourneyPage() {
  const [o, setO] = React.useState(0);
  const [i, setI] = React.useState(false);
  const [l, setL] = React.useState(false);
  const [d, setD] = React.useState(0);
  const PRef = React.useRef(null);
  const VRef = React.useRef(undefined);
  const GRef = React.useRef(null);
  const SRef = React.useRef(null);
  const YRef = React.useRef(null);
  const KRef = React.useRef(null);
  const XRef = React.useRef(null);
  const ARef = React.useRef({
    t: 0,
    sceneStart: 0,
  });
  const scenes_o = scenes[o];
  const b = o === scenes.length - 1;
  React.useEffect(() => {
    const g_current = GRef.current;
    const E = new JourneyScene(
      g_current,
      nodes,
      sceneData.zone,
      window.innerWidth < 700 ? "low" : "high",
    );
    XRef.current = E;
    const T = () => {
      const ue = SRef.current.getBoundingClientRect();
      E.resize(Math.max(1, ue.width), Math.max(1, ue.height));
    };
    T();
    const I = new ResizeObserver(T);
    I.observe(SRef.current);
    E.setScene(0, scenes[0], 0);
    let G = 0;
    const J = performance.now();
    const oe = () => {
      ARef.current.t = (performance.now() - J) / 1000; /* 1e3 */
      P(ARef.current.t);
      G = requestAnimationFrame(oe);
    };
    if (!RENDER_MODE) {
      G = requestAnimationFrame(oe);
    }
    return () => {
      cancelAnimationFrame(G);
      I.disconnect();
      E.dispose();
    };
  }, []);
  function P(O) {
    const x_current = XRef.current;
    if (!x_current) {
      return;
    }
    x_current.update(O);
    const y_current = YRef.current;
    const I = SRef.current?.getBoundingClientRect();
    const G = x_current.hereId ? nodeById.get(x_current.hereId) : null;
    const J = G && I ? x_current.project(G.id, I.width, I.height) : null;
    if (y_current && G && J?.visible) {
      y_current.style.opacity = "1";
      y_current.style.transform = `translate(${J.x}px, ${J.y}px) translate(-50%, -100%)`;
      y_current.style.setProperty("--c", G.color);
      y_current.querySelector("strong").textContent = G.label;
      y_current.querySelector("bdi").textContent = G.short;
      const oe = y_current.querySelector("img");
      if (!oe.src.endsWith(`brand/${G.id}.svg`)) {
        oe.src = `brand/${G.id}.svg`;
      }
    } else {
      if (y_current) {
        y_current.style.opacity = "0";
      }
    }
  }
  React.useEffect(() => {
    XRef.current?.setScene(o, scenes_o, ARef.current.t);
    ARef.current.sceneStart = ARef.current.t;
    setD(0);
    if (RENDER_MODE) {
      return;
    }
    const O = setInterval(
      () => setD((E) => Math.min(E + 1, taskStates.length - 1)),
      1100,
    );
    return () => clearInterval(O);
  }, [o]);
  React.useEffect(() => {
    if (RENDER_MODE) {
      window.__journeyFrame = async (O, E) => {
        await XRef.current?.ready;
        ARef.current.t = E;
        if (O !== NRef.current) {
          NRef.current = O;
          ARef.current.sceneStart = E;
          setO(O);
          await new Promise((I) => setTimeout(I, 0));
          await new Promise((I) => requestAnimationFrame(() => I(null)));
        }
        const T = E - ARef.current.sceneStart;
        setD(Math.min(taskStates.length - 1, Math.floor(T / 1.1)));
        for (const I of document.getAnimations()) {
          const G = I.effect?.target;
          I.pause();
          I.currentTime =
            G && KRef.current?.contains(G)
              ? T * 1000 /* 1e3 */
              : E * 1000; /* 1e3 */
        }
        P(E);
      };
    }
  }, []);
  const NRef = React.useRef(0);
  React.useEffect(() => {
    if (RENDER_MODE) {
      return;
    }
    stopAudio();
    clearTimeout(VRef.current);
    const p_current = PRef.current;
    if (p_current) {
      p_current.src = `audio/journey/${o}.mp3`;
      if (i) {
        p_current.play().catch(() => q());
      }
      return () => clearTimeout(VRef.current);
    }
  }, [o]);
  React.useEffect(() => {
    const p_current = PRef.current;
    if (p_current && l) {
      if (i) {
        p_current.play().catch(() => q());
      } else {
        p_current.pause();
        clearTimeout(VRef.current);
        window.speechSynthesis?.cancel();
      }
    }
  }, [i]);
  React.useEffect(
    () => () => {
      clearTimeout(VRef.current);
      window.speechSynthesis?.cancel();
    },
    [],
  );
  function R() {
    clearTimeout(VRef.current);
    VRef.current = setTimeout(() => {
      if (b) {
        setI(false);
      } else {
        setO((O) => O + 1);
      }
    }, 1200);
  }
  function q() {
    const window_speechSynthesis = window.speechSynthesis;
    if (window_speechSynthesis) {
      window_speechSynthesis.cancel();
      const E = new SpeechSynthesisUtterance(forSpeech(scenes_o.text));
      E.lang = "he-IL";
      E.rate = 0.95;
      E.onend = () => R();
      E.onerror = () => R();
      window_speechSynthesis.speak(E);
    } else {
      VRef.current = setTimeout(R, scenes_o.text.length * 70);
    }
  }
  function U(O) {
    window.speechSynthesis?.cancel();
    setO(Math.max(0, Math.min(scenes.length - 1, O)));
  }
  const B = scenes_o.title.split(" ");
  return (
    <div className={`journey cine ${RENDER_MODE ? "is-render" : ""}`}>
      <div className="cine-sky" aria-hidden />
      <header className="journey-top">
        <a className="focus-exit" href={routes.focus} aria-label="יציאה">
          ✕
        </a>
        <p className="journey-name">התהליך מקצה לקצה</p>
      </header>
      <div className="journey-stage gl" ref={SRef} aria-hidden>
        <canvas ref={GRef} />
        <div className="gl-label" ref={YRef}>
          <img alt="" />
          <span>
            <strong />
            <bdi dir="ltr" />
          </span>
        </div>
      </div>
      <section
        className="journey-caption"
        aria-live="polite"
        ref={KRef}
        key={`c${o}`}
      >
        <p className="cine-num">
          <bdi>{String(o + 1).padStart(2, "0")}</bdi>
          <span>
            {" "}
            {"/ "}
            <bdi>{String(scenes.length).padStart(2, "0")}</bdi>
          </span>
        </p>
        <h1 className="cine-title">
          {B.map((O, E) => (
            <span
              style={{
                animationDelay: `${0.08 * E}s`,
              }}
              key={E}
            >
              {O}{" "}
            </span>
          ))}
        </h1>
        <p className="journey-text">{scenes_o.text}</p>
        {scenes_o.lifecycle && (
          <ol className="journey-life" aria-label="מצב הפקודה">
            {taskStates.map((O, E) => (
              <li className={E < d ? "done" : E === d ? "now" : ""} key={O}>
                <bdi>{O}</bdi>
              </li>
            ))}
          </ol>
        )}
        {scenes_o.concepts.length > 0 && (
          <ul className="journey-chips" aria-label="המושגים בסצנה">
            {scenes_o.concepts.map((O, E) => {
              const T = conceptById.get(O);
              return T ? (
                <li
                  style={{
                    animationDelay: `${0.35 + 0.1 * E}s`,
                  }}
                  key={O}
                >
                  <span className="chip-top">
                    <bdi
                      dir="ltr"
                      className={`chip-abbr ${(T.abbr ? T.abbr.short : T.term).length > 8 ? "long" : ""}`}
                    >
                      {T.abbr ? T.abbr.short : T.term}
                    </bdi>
                  </span>
                  <span className="chip-name">{T.name}</span>
                  {T.abbr && (
                    <bdi dir="ltr" className="chip-full">
                      {T.abbr.full}
                    </bdi>
                  )}
                  <InventorMini id={O} />
                </li>
              ) : null;
            })}
          </ul>
        )}
        <InventorPhotoCredits ids={scenes_o.concepts} />
      </section>
      <footer className="journey-controls">
        <ol className="journey-dots" aria-label="סצנות">
          {scenes.map((O, E) => (
            <li key={E}>
              <button
                type="button"
                className={E < o ? "done" : E === o ? "now" : ""}
                aria-label={`סצנה ${E + 1}: ${O.title}`}
                aria-current={E === o ? "step" : undefined}
                onClick={() => U(E)}
              />
            </li>
          ))}
        </ol>
        <div className="journey-buttons">
          <button
            type="button"
            className="focus-btn ghost"
            onClick={() => U(o - 1)}
            disabled={o === 0}
            aria-label="הסצנה הקודמת"
          >
            →
          </button>
          <button
            type="button"
            className="focus-btn primary"
            onClick={() => {
              setL(true);
              setI((O) => !O);
            }}
          >
            {i ? (
              "⏸ השהיה"
            ) : l ? (
              "▶ המשך"
            ) : (
              <>
                ▶ הפעלה<span className="wide-only">{" "}של הסרטון</span>
              </>
            )}
          </button>
          <button
            type="button"
            className="focus-btn ghost"
            onClick={() => U(o + 1)}
            disabled={b}
            aria-label="הסצנה הבאה"
          >
            ←
          </button>
        </div>
      </footer>
      <audio ref={PRef} preload="auto" onEnded={R} onError={() => i && q()} />
    </div>
  );
}
