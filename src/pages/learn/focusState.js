import * as React from "react";
import { concepts } from "../../data/content.js";

export const FOCUS_KEY = "tbg-focus-v1";

export const freshFocus = () => ({
  queue: concepts.map((o) => o.id),
  known: [],
  roundSize: 5,
  autoRead: false,
});

export function loadFocus() {
  try {
    const o = JSON.parse(window.localStorage.getItem(FOCUS_KEY) ?? "null");
    if (!o) {
      return freshFocus();
    }
    const e = new Set(concepts.map((l) => l.id));
    const i = o.known.filter((l) => e.has(l));
    const r = o.queue.filter((l) => e.has(l) && !i.includes(l));
    for (const l of concepts) {
      if (!i.includes(l.id) && !r.includes(l.id)) {
        r.push(l.id);
      }
    }
    return {
      queue: r,
      known: i,
      roundSize: [3, 5, 10].includes(o.roundSize) ? o.roundSize : 5,
      autoRead: !!o.autoRead,
    };
  } catch {
    return freshFocus();
  }
}

export function saveFocus(o) {
  try {
    window.localStorage.setItem(FOCUS_KEY, JSON.stringify(o));
  } catch {}
}

export const markKnown = (o, e) => ({
  ...o,
  queue: o.queue.filter((i) => i !== e),
  known: [...o.known, e],
});

export const markLater = (o, e) => ({
  ...o,
  queue: [...o.queue.filter((i) => i !== e), e],
});

export const resetFocus = (o) => ({
  ...freshFocus(),
  roundSize: o.roundSize,
  autoRead: o.autoRead,
});

export const NEXT_KEY = "tbg-focus-next";

export function setNextConcept(o) {
  try {
    window.sessionStorage.setItem(NEXT_KEY, JSON.stringify(o));
  } catch {}
}

export function takeNextConcept() {
  try {
    const o = window.sessionStorage.getItem(NEXT_KEY);
    window.sessionStorage.removeItem(NEXT_KEY);
    const e = o ? JSON.parse(o) : null;
    return e?.length ? e : null;
  } catch {
    return null;
  }
}

export function nextRound(o, e) {
  const i = e.filter((r) => !o.known.includes(r));
  return (i.length ? i : e).slice(0, o.roundSize);
}

export const splitSentences = (o) =>
  o
    .split(new RegExp("(?<=[.!?])\\s+"))
    .map((e) => e.trim())
    .filter(Boolean);

export function useFocus() {
  const [o, setO] = React.useState(loadFocus);
  return [
    o,
    (r) => {
      saveFocus(r);
      setO(r);
    },
  ];
}
