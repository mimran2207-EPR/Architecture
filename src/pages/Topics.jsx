import { PageHead, useDocumentTitle } from "../components/ui.jsx";
import { categories, concepts } from "../data/content.js";
import { TopicList } from "./Home.jsx";

export function TopicsPage() {
  useDocumentTitle("כל הנושאים");
  return (
    <div className="wrap page">
      <PageHead
        title="כל הנושאים"
        lead={`${concepts.length} מושגים ב־${categories.length} נושאים, מהעקרונות של המערכת החדשה ועד הכלים שכבר קיימים.`}
      />
      <TopicList />
    </div>
  );
}
