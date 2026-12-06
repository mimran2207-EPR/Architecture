import * as React from "react";

export function parseHash(o) {
  const [e, i] = o.replace(/^#\/?/, "").split("?")[0].split("/");
  return e === "learn"
    ? {
        page: "learn",
      }
    : e === "journey"
      ? {
          page: "journey",
        }
      : e === "topics"
        ? {
            page: "home",
          }
        : e === "category" && i
          ? {
              page: "category",
              id: decodeURIComponent(i),
            }
          : e === "concept" && i
            ? {
                page: "concept",
                id: decodeURIComponent(i),
              }
            : e === "path"
              ? {
                  page: "path",
                }
              : e === "glossary"
                ? {
                    page: "glossary",
                  }
                : e === "quiz"
                  ? {
                      page: "quiz",
                    }
                  : e === "people"
                    ? {
                        page: "people",
                      }
                    : e === "gallery"
                      ? {
                          page: "gallery",
                        }
                      : e === "focus"
                        ? {
                            page: "focus",
                          }
                        : e === "film"
                          ? {
                              page: "film",
                            }
                          : e === "explore"
                            ? {
                                page: "explore",
                              }
                            : e === "resident"
                              ? {
                                  page: "resident",
                                }
                              : e === "iyur"
                              ? {
                                  page: "iyur",
                                }
                              : {
                                  page: "solution",
                                };
}

export const routes = {
  focus: "#/focus",
  solution: "#/",
  learn: "#/learn",
  journey: "#/journey",
  film: "#/film",
  explore: "#/explore",
  resident: "#/resident",
  iyur: "#/iyur",
  home: "#/topics",
  category: (o) => `#/category/${o}`,
  concept: (o) => `#/concept/${o}`,
  path: "#/path",
  glossary: "#/glossary",
  quiz: "#/quiz",
  people: "#/people",
  gallery: "#/gallery",
};

export function useRoute() {
  const [o, setO] = React.useState(() => parseHash(window.location.hash));
  React.useEffect(() => {
    const i = () => {
      setO(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", i);
    return () => window.removeEventListener("hashchange", i);
  }, []);
  return o;
}
