import * as React from "react";
import { playAudio, stopAudio, useAudio } from "../../audio.js";
import { Icon } from "../../components/Icon.jsx";
import { Scene, TechText, Translation, V2Status } from "../../components/ui.jsx";
import { categoryById, conceptById, concepts, conceptsInCategory } from "../../data/content.js";
import { AlternativeMaker, InventorBadge, InventorCard } from "../../people/inventors.jsx";
import { Logos, PhotoCredits, findMakers, makersFor } from "../../people/makers.jsx";
import { routes } from "../../router.js";
import { loadFocus, markKnown, markLater, splitSentences, takeNextConcept, useFocus } from "./focusState.js";
import { TrainingMap } from "./TrainingMap.jsx";
import "../../legacy/people.css";

const STEP_LABELS = {
  intro: "מה זה",
  metaphor: "תחשבו על זה כך",
  mapping: "איך זה מתחבר",
  more: "בהרחבה",
  market: "מי פיתח ומי המתחרים",
  where: "איפה זה אצלנו",
  check: "בדיקה קטנה",
  decide: "הבנת?",
};

const stepsFor = (concept) =>
  Object.keys(STEP_LABELS).filter((s) => (s === "more" || s === "market" ? !!concept.market : true));

/** Which recorded clip belongs to a step (the check has a question and an answer clip). */
function clipFor(concept, step, answered) {
  if (step === "decide") return { id: `${concept.id}-decide`, url: "audio/decide.mp3", text: ["הבנת את המושג?"] };
  const key = step === "check" ? (answered ? "checkA" : "checkQ") : step;
  const text = concept.speech[key];
  return text ? { id: `${concept.id}-${key}`, url: `audio/${concept.id}/${key}.mp3`, text } : null;
}

function SpeakButton({ id, url, text }) {
  const playing = useAudio(id);
  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={playing}
      onClick={() => (playing ? stopAudio() : playAudio(id, url, text))}
      aria-label={playing ? "עצירת ההקראה" : "הקראת הצעד בקול"}
      title={playing ? "עצירה" : "הקראה"}
    >
      <Icon name={playing ? "stop" : "volume"} />
    </button>
  );
}

function Lines({ text }) {
  return (
    <div className="lrn-lines">
      {splitSentences(text).map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

function StepContent({ concept, step, answer, setAnswer }) {
  const heading = (text, big = false) => (
    <h2 tabIndex={-1} style={big ? { fontSize: "clamp(1.8rem, 1.3rem + 2vw, 2.6rem)" } : undefined}>
      {text}
    </h2>
  );
  switch (step) {
    case "intro":
      return (
        <>
          <p className="lrn-kicker">{categoryById.get(concept.category)?.name}</p>
          <div className="lrn-title-row">
            <InventorBadge id={concept.id} />
            <h1 tabIndex={-1} style={{ margin: 0 }}>
              {concept.name}
            </h1>
          </div>
          <p className="term" style={{ display: "block", fontSize: "1.05rem", marginTop: 6 }}>
            <bdi dir="ltr">{concept.term}</bdi>
            {concept.abbr && (
              <>
                {" · "}
                <bdi dir="ltr">{concept.abbr.full}</bdi>
              </>
            )}
          </p>
          <V2Status id={concept.id} />
          {concept.market && <PhotoCredits list={findMakers(concept.market.maker)} />}
          <p className="lrn-big">{concept.oneLiner}</p>
        </>
      );
    case "metaphor":
      return (
        <>
          {heading("תחשבו על זה כך")}
          <Scene scene={concept.illustration.scene} alt={concept.illustration.alt} />
          <Lines text={concept.metaphor} />
        </>
      );
    case "mapping":
      return (
        <>
          {heading("איך זה מתחבר")}
          <Translation pairs={concept.mapping} />
        </>
      );
    case "more":
      return (
        <>
          {heading("בהרחבה")}
          <Lines text={concept.market.more} />
        </>
      );
    case "market":
      return (
        <>
          {heading("מי פיתח ומי המתחרים")}
          <div className="maker-line">
            <Logos list={makersFor(concept.market.maker)} big named />
            <p>{concept.market.maker}</p>
          </div>
          <PhotoCredits list={findMakers(concept.market.maker)} />
          <InventorCard id={concept.id} />
          {concept.market.alternatives?.length > 0 && (
            <>
              <h3 style={{ marginTop: 24 }}>בשוק יש גם</h3>
              <ul className="alts">
                {concept.market.alternatives.map((alt) => (
                  <li key={alt.name}>
                    <Logos list={makersFor(alt.by, 2)} />
                    <bdi dir="ltr" className="alt-name">
                      {alt.name}
                    </bdi>
                    <span className="alt-by">
                      של <bdi>{alt.by}</bdi>
                    </span>
                    <p>{alt.note}</p>
                    <AlternativeMaker name={alt.name} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      );
    case "where":
      return (
        <>
          {heading("איפה זה אצלנו")}
          <ul className="where-list">
            {concept.where.map((w) => (
              <li key={w}>
                <TechText text={w} />
              </li>
            ))}
          </ul>
        </>
      );
    case "check": {
      const right = answer === concept.check.isTrue;
      return (
        <>
          {heading(concept.check.question)}
          <blockquote className="statement">{concept.check.statement}</blockquote>
          {answer === null ? (
            <div className="yes-no">
              <button type="button" className="btn" onClick={() => setAnswer(true)}>
                כן, נכון
              </button>
              <button type="button" className="btn" onClick={() => setAnswer(false)}>
                לא נכון
              </button>
            </div>
          ) : (
            <div className={`verdict ${right ? "good" : "soft"}`} role="status">
              <p className="verdict-title">{right ? "✓ נכון!" : "כמעט. בואו נראה:"}</p>
              <p>{concept.check.isTrue ? "המשפט נכון." : concept.myth.truth}</p>
            </div>
          )}
        </>
      );
    }
    case "decide":
      return (
        <>
          {heading("הבנת את המושג?", true)}
          <p className="lrn-big" style={{ marginTop: 0 }}>
            {concept.name}
          </p>
          <p className="muted">״הבנתי״: הוא לא יחזור. ״עוד לא״: הוא יחכה לך בסוף התור.</p>
        </>
      );
    default:
      return null;
  }
}

function RoundBreak({ round, stats, onMore }) {
  const left = loadFocus().queue.length;
  return (
    <div className="lrn-break">
      <h1 tabIndex={-1}>{left ? "סיימת סבב. כל הכבוד!" : "הבנת את כל המושגים!"}</h1>
      {round.length > 0 && (
        <p className="lead" style={{ marginInline: "auto" }}>
          הבנת {stats.got}
          {stats.later > 0 && ` · ${stats.later} יחכו לסבב הבא`}
        </p>
      )}
      {left > 0 && <p className="muted">זה זמן טוב לעצור לרגע. נשארו {left} מושגים.</p>}
      {left === 0 && (
        <p>
          רוצים לראות את הכול מתחבר? <a href={routes.journey}>לסרטון המסע</a> או <a href={routes.people}>לדף המומחים</a>.
        </p>
      )}
      <div className="actions">
        {left > 0 && (
          <button type="button" className="btn btn-primary" onClick={onMore}>
            עוד סבב
            <Icon name="arrow" />
          </button>
        )}
        <a className="btn" href={routes.focus}>
          מספיק להיום
        </a>
      </div>
    </div>
  );
}

export function LearnPage() {
  const [state, setState] = useFocus();
  const [round, setRound] = React.useState(() => takeNextConcept() ?? state.queue.slice(0, state.roundSize));
  const [index, setIndex] = React.useState(0);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [answer, setAnswer] = React.useState(null);
  const [stats, setStats] = React.useState({ got: 0, later: 0 });
  const [mapOpen, setMapOpen] = React.useState(false);
  const stageRef = React.useRef(null);

  const concept = conceptById.get(round[index] ?? "");
  const steps = concept ? stepsFor(concept) : [];
  const step = steps[stepIndex];
  const canAdvance = step !== "decide" && (step !== "check" || answer !== null);

  const forward = React.useCallback(() => {
    if (canAdvance) setStepIndex((n) => Math.min(n + 1, steps.length - 1));
  }, [canAdvance, steps.length]);
  const backward = React.useCallback(() => setStepIndex((n) => Math.max(n - 1, 0)), []);

  React.useEffect(() => {
    document.title = concept ? `${concept.name} · לימוד מושגים` : "לימוד מושגים";
  }, [concept?.id]);

  React.useEffect(() => {
    window.scrollTo(0, 0);
    stageRef.current?.querySelector("h1, h2")?.focus({ preventScroll: true });
  }, [index, stepIndex]);

  const clip = concept && step ? clipFor(concept, step, answer !== null) : null;
  React.useEffect(() => {
    if (clip && state.autoRead) playAudio(clip.id, clip.url, clip.text);
    return () => stopAudio();
  }, [clip?.id]);

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || mapOpen) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "Escape") window.location.hash = routes.focus;
      else if (e.key === "ArrowLeft") forward();
      else if (e.key === "ArrowRight") backward();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [forward, backward, mapOpen]);

  const resetStep = () => {
    setStepIndex(0);
    setAnswer(null);
  };

  const decide = (understood) => {
    setState(understood ? markKnown(state, concept.id) : markLater(state, concept.id));
    setStats((s) => (understood ? { ...s, got: s.got + 1 } : { ...s, later: s.later + 1 }));
    setIndex((n) => n + 1);
    resetStep();
  };

  const newRound = () => {
    const fresh = loadFocus();
    setRound(fresh.queue.slice(0, fresh.roundSize));
    setIndex(0);
    setStats({ got: 0, later: 0 });
    resetStep();
  };

  const jumpTo = (id) => {
    setRound([id, ...state.queue.filter((q) => q !== id)].slice(0, state.roundSize));
    setIndex(0);
    resetStep();
    setMapOpen(false);
  };

  if (!concept || !step) return <RoundBreak round={round} stats={stats} onMore={newRound} />;

  const known = new Set(state.known);
  if (mapOpen) return <TrainingMap current={concept.id} known={known} onPick={jumpTo} onClose={() => setMapOpen(false)} />;

  const category = categoryById.get(concept.category);
  const inCategory = conceptsInCategory(concept.category).map((c) => c.id);

  return (
    <div className="lrn">
      <header className="lrn-top">
        <a className="icon-btn" href={routes.focus} aria-label="יציאה מהלימוד">
          <Icon name="close" />
        </a>
        <button type="button" className="icon-btn" onClick={() => setMapOpen(true)} aria-label="מפת ההדרכה: כל הנושאים והמושגים">
          <Icon name="map" />
        </button>
        <ol className="lrn-steps" aria-label="צעדי המושג">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={i < stepIndex ? "done" : i === stepIndex ? "now" : undefined}
                aria-current={i === stepIndex ? "step" : undefined}
                aria-label={`צעד ${i + 1}: ${STEP_LABELS[s]}`}
                title={STEP_LABELS[s]}
                onClick={() => setStepIndex(i)}
              />
            </li>
          ))}
        </ol>
        {clip ? <SpeakButton {...clip} /> : <span style={{ width: 44 }} />}
      </header>
      <div className="lrn-where">
        <p>
          <b>{category?.name}</b> · מושג <bdi>{inCategory.indexOf(concept.id) + 1}</bdi> מתוך <bdi>{inCategory.length}</bdi> ·{" "}
          {STEP_LABELS[step]}
        </p>
        <p className="num">
          הבנת {known.size} מתוך {concepts.length} · בסבב {index + 1} מתוך {round.length}
        </p>
      </div>
      <div className="lrn-stage" ref={stageRef} key={`${concept.id}-${step}`}>
        <StepContent concept={concept} step={step} answer={answer} setAnswer={setAnswer} />
      </div>
      <footer className="lrn-actions">
        {step === "decide" ? (
          <>
            <button type="button" className="btn" onClick={() => decide(false)}>
              עוד לא
            </button>
            <span className="spacer" />
            <button type="button" className="btn btn-primary" onClick={() => decide(true)}>
              <Icon name="check" />
              הבנתי
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-ghost" onClick={backward} disabled={stepIndex === 0} aria-label="הצעד הקודם">
              <Icon name="back" />
              הקודם
            </button>
            <span className="spacer kbd-hint" style={{ alignSelf: "center", textAlign: "center" }}>
              אפשר גם עם החיצים במקלדת
            </span>
            <button type="button" className="btn btn-primary" onClick={forward} disabled={!canAdvance}>
              הבא
              <Icon name="arrow" />
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
