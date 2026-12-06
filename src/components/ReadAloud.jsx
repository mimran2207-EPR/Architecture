import * as React from "react";
import { speak, stopSpeaking, useSpeech } from "../speech.js";

export function readAloudParts(o) {
  return [
    `${o.name}.`,
    ...(o.abbr ? [`בקיצור ${o.abbr.short}. ${o.abbr.full}.`] : []),
    `במשפט אחד. ${o.oneLiner}`,
    `המטאפורה. ${o.metaphor}`,
    `איך המטאפורה מתאימה. ${o.mapping.map((e) => `${e.real}, זה ${e.tech}.`).join(" ")}`,
    `איפה זה אצלנו. ${o.where.join(". ")}.`,
    `איפה המטאפורה נשברת. ${o.breaks}`,
    `טעות נפוצה. ${o.myth.myth} ${o.myth.truth}`,
  ];
}

export function ReadAloud({ id, parts }) {
  const { playing, supported, hebrew } = useSpeech(id);
  React.useEffect(() => () => stopSpeaking(), []);
  return supported ? (
    <div className="read-aloud">
      <button
        type="button"
        className={`btn btn-read ${playing ? "is-playing" : ""}`}
        onClick={() => (playing ? stopSpeaking() : speak(id, parts))}
        aria-pressed={playing}
      >
        <span aria-hidden>{playing ? "⏹" : "🔊"}</span>
        {playing ? "עצור את ההקראה" : "הקרא לי את הכרטיס"}
      </button>
      {!hebrew && (
        <p className="hint">
          אם לא שומעים עברית, אפשר להוסיף קול עברי בהגדרות הטלפון או המחשב.
        </p>
      )}
    </div>
  ) : null;
}
