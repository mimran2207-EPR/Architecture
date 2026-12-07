import * as React from "react";

// Hash routing (#/...). Old links keep working: "#/" with ?c=N still opens the
// solution chapter N, and "#/quiz" (removed) falls back to the learning page.
export function parseHash(hash) {
  const clean = hash.replace(/^#\/?/, "");
  const [path, query = ""] = clean.split("?");
  const [page, id] = path.split("/");

  if (!page) {
    return /(^|&)c=\d/.test(query) ? { page: "solution" } : { page: "home" };
  }
  if ((page === "category" || page === "concept" || page === "people") && id) {
    return { page, id: decodeURIComponent(id) };
  }
  if (page === "quiz") return { page: "focus" };
  const known = [
    "solution",
    "topics",
    "focus",
    "learn",
    "path",
    "glossary",
    "watch",
    "iyur",
    "explore",
    "journey",
    "film",
    "resident",
    "people",
    "gallery",
  ];
  return known.includes(page) ? { page } : { page: "notfound" };
}

export const routes = {
  home: "#/",
  solution: "#/solution",
  topics: "#/topics",
  focus: "#/focus",
  learn: "#/learn",
  path: "#/path",
  glossary: "#/glossary",
  watch: "#/watch",
  iyur: "#/iyur",
  explore: "#/explore",
  journey: "#/journey",
  film: "#/film",
  resident: "#/resident",
  people: "#/people",
  gallery: "#/gallery",
  category: (id) => `#/category/${id}`,
  concept: (id) => `#/concept/${id}`,
};

export function useRoute() {
  const [route, setRoute] = React.useState(() => parseHash(window.location.hash));
  React.useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
