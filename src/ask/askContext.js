import * as React from "react";
import { conceptById } from "../data/content.js";

export const SITE_CONTEXT = "__site__";

export const askHistory = new Map();

export let currentConceptId = null;

export const askListeners = new Set();

export function setCurrentConcept(o) {
  if (currentConceptId !== o) {
    currentConceptId = o;
    askListeners.forEach((e) => e());
  }
}

export const useCurrentConcept = () =>
  React.useSyncExternalStore(
    (o) => {
      askListeners.add(o);
      return () => askListeners.delete(o);
    },
    () => currentConceptId,
  );

export function askContextFor(o) {
  const e = o ? conceptById.get(o) : undefined;
  if (!e) {
    return [
      "מאיפה כדאי להתחיל ללמוד?",
      "מה ההבדל בין BFF לבין API Gateway?",
      "תסביר לי את כל התהליך מקצה לקצה במשפטים פשוטים",
    ];
  }
  const i = e.related.map((r) => conceptById.get(r)?.name).find(Boolean);
  return [
    "תן לי דוגמה מהעבודה ברשות",
    "למה צריך את זה אצלנו?",
    i ? `מה ההבדל בינו לבין ${i}?` : "מה יקרה אם לא נשתמש בזה?",
  ];
}
