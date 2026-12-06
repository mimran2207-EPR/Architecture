import conceptsData from "./concepts.json";

export const { categories, concepts, beginnerPath } = conceptsData;

export const conceptById = new Map(concepts.map((o) => [o.id, o]));

export const categoryById = new Map(categories.map((o) => [o.id, o]));

export const conceptsInCategory = (o) =>
  concepts.filter((e) => e.category === o);

export const firstSentence = (o) =>
  o.metaphor.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? o.metaphor;

export const normalizeSearch = (o) =>
  o
    .toLowerCase()
    .replace(/[־\-–]/g, " ")
    .replace(/[֑-ׇ]/g, "")
    .replace(/[׳'`"״]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function searchConcepts(o) {
  const e = normalizeSearch(o);
  if (!e) {
    return [];
  }
  const i = (r) => {
    const l = normalizeSearch(`${r.name} ${r.term}`);
    const c = (p) => p.replace(/ /g, "");
    if (l.startsWith(e) || c(l).startsWith(c(e))) {
      return 3;
    }
    if (l.includes(e) || c(l).includes(c(e))) {
      return 2;
    }
    const d = normalizeSearch(
      `${r.oneLiner} ${r.metaphor} ${r.where.join(" ")}`,
    ).split(" ");
    const m = (p) =>
      /^[הובלמשכ]/.test(p) &&
      p.length > e.length + 1 &&
      p.slice(1).startsWith(e);
    return d.some((p) => p.startsWith(e) || (e.length > 2 && m(p))) ? 1 : 0;
  };
  return concepts
    .map((r) => [r, i(r)])
    .filter(([, r]) => r > 0)
    .sort((r, l) => l[1] - r[1])
    .map(([r]) => r);
}
