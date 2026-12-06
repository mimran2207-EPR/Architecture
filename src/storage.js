import * as React from "react";

export function readStored(o, e) {
  try {
    const i = window.localStorage.getItem(o);
    return i === null ? e : JSON.parse(i);
  } catch {
    return e;
  }
}

export function writeStored(o, e) {
  try {
    window.localStorage.setItem(o, JSON.stringify(e));
  } catch {}
}

export function useSeenConcepts() {
  const [o, setO] = React.useState(() => new Set(readStored("tbg-read", [])));
  return [
    o,
    (r) =>
      setO((l) => {
        if (l.has(r)) {
          return l;
        }
        const c = new Set(l).add(r);
        writeStored("tbg-read", [...c]);
        return c;
      }),
  ];
}

export function useTheme() {
  const [o, setO] = React.useState(() => {
    const r = document.documentElement.dataset.theme;
    return r === "dark" || r === "light"
      ? r
      : window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  });
  return [
    o,
    () => {
      const r = o === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = r;
      try {
        window.localStorage.setItem("tbg-theme", r);
      } catch {}
      setO(r);
    },
  ];
}
