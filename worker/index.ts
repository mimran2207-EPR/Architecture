// The site's server: serves the built site, plus one endpoint — POST /api/ask — where a reader asks
// Claude a clarifying question about one concept. The concept's card (and the person behind it) is
// looked up here on the server and given to Claude as background, so the browser only sends the
// concept id and the question. The API key lives only in the Worker secret ANTHROPIC_API_KEY.
// Limits: 20 questions a day per visitor, and a daily cap for the whole site.
import Anthropic from "@anthropic-ai/sdk";
import data from "../src/data/concepts.json";
import inventors from "../src/data/inventors.json";

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  ASK_KV: {
    get: (k: string) => Promise<string | null>;
    put: (k: string, v: string, o?: { expirationTtl?: number }) => Promise<void>;
  };
  ANTHROPIC_API_KEY?: string;
}

const PER_USER_DAY = 20;
const SITE_DAY = 600;
const MAX_QUESTION = 600; // characters
const MAX_TURNS = 8; // earlier questions and answers kept for follow-ups

type Concept = (typeof data.concepts)[number];
const BY_ID = new Map<string, Concept>(data.concepts.map((c) => [c.id, c]));
const CATEGORY = new Map(data.categories.map((k) => [k.id, k.name]));
const PEOPLE = inventors as unknown as Record<string, { name: string; nameHe: string; role: string }>;

// Stable instructions (identical on every request, so they cache).
const SYSTEM = `אתה מסביר מושגים טכנולוגיים באתר ההדרכה "טכנולוגיה בגובה העיניים" של חברת EPR.
הקוראים: עובדי רשויות מקומיות ומנהלים בלי רקע טכני. חלקם עם קשב קצר.

המערכת שעליה מדברים: אפליקציית ווב באנגולר, שכבת תיווך (BFF), שירותים ב־.NET בענן AWS, מסד SQL Server נפרד לכל רשות, Redis, תורי הודעות (SQS/SNS), רכיב מקומי (Local Agent) בעמדת המשתמש שמתחבר דרך Agent Gateway, ושירות זהות מרכזי.

איך לענות:
- עברית פשוטה ומדוברת. משפטים קצרים. בלי ז'רגון; מונח באנגלית רק בסוגריים, אחרי ההסבר בעברית.
- תשובה קצרה: עד 120 מילים, אלא אם ביקשו יותר. אם זה עוזר, דוגמה אחת מחיי היום־יום או מהעבודה ברשות.
- היצמד למושג שבכרטיס ולמערכת שתוארה. אם שואלים על משהו אחר, ענה בקצרה והחזר בעדינות למושג.
- אל תמציא עובדות, שמות, תאריכים או פרטים על המערכת. אם משהו לא ידוע או לא מופיע בכרטיס, אמור זאת בפשטות.
- אל תשתמש בכותרות או בטבלאות. רשימה קצרה מותרת כשהיא באמת עוזרת.`;

// What the V2 specification (12 November 2026, a draft proposal) says. Stable, so it caches.
const V2 = `עיקרי מסמך V2 (שירות הזהות ושירות ההודעות, טיוטת הצעה מיום 12 בנובמבר 2026). כשיש סתירה בין כרטיס לבין הרשימה הזאת, V2 קובע:
נקבע במסמך:
- בגרסה הראשונה מזדהים רק בקוד חד־פעמי (OTP), בהודעה לטלפון או במייל. סיסמה, אפליקציית אימות (TOTP) ומפתחות גישה (Passkeys, טביעת אצבע) שמורים לעתיד וכבויים.
- הדפדפן מחזיק רק עוגיית חיבור. אסימון המשתמש (User JWT) נשאר בצד השרת, אצל שכבת התיווך (BFF) ובזיכרון המערכת (System Redis).
- חיבור אחד הוא לרשות אחת. מעבר לרשות אחרת הוא תהליך מסודר, ולפעמים דורש הזדהות מחדש.
- מקור המשתמשים (PASS) הוא המקור המוסמך לפרטי משתמש, טלפון, מייל ושיוכים. שירות הזהות קורא ממנו בסנכרון רקע אל מסד הניהול (Management DB, PostgreSQL) ולא עורך אותו.
- שירות ההודעות (Comms Gateway) רק שולח SMS ומייל. הוא לא יוצר קוד ולא בודק קוד. אישור קבלה אינו אישור מסירה. בכשל אין מעבר שקט לספק אחר.
- ההודעה למשתמש אחידה ("אם פרטי המשתמש והערוץ מתאימים, יישלח קוד אימות"), כדי שאי אפשר יהיה לגלות מי רשום.
- בכל חידוש אסימון קוראים את ההרשאות מחדש. תפקידים מצטברים, וחסימה אישית גוברת. שינוי הרשאות מסמן חיבורים פעילים לרענון; אם הסימון נכשל, השינוי יחול בחידוש הבא או בכניסה הבאה.
- יש שני אסימונים: של השירות (Service JWT) ושל המשתמש (User JWT). שירות עסקי בודק את שניהם.
- הרכיב המקומי (Local Agent) לא פונה לשירות הזהות, אלא לשער שלו (Agent Gateway).
פתוח, עוד לא הוחלט: איזה ספק ישלח SMS ואיזה מייל; הערכים המספריים (זמן חיים של אסימון, ניתוק אחרי חוסר פעילות, מספר ניסיונות); איך ניגשים מהענן למקור המשתמשים; התיאום עם שער הרכיב המקומי בהחלפת רשות; הקמת מנהל המערכת הראשון; באיזה מוצר נשמרות הודעות שמחכות למשלוח.
הנחות שדורשות אימות: תעודת הזהות כמזהה במקור, מיפוי קוד הרשות, ומיפוי המייל.
כשמשהו פתוח או עתידי, אמור זאת במפורש ואל תציג אותו כקיים.`;

function cardText(c: Concept): string {
  const p = PEOPLE[c.id];
  const lines = [
    `המושג: ${c.name} (${c.term})${c.abbr ? `, קיצור: ${c.abbr.short} = ${c.abbr.full}` : ""}`,
    `נושא: ${CATEGORY.get(c.category) ?? c.category}`,
    `במשפט אחד: ${c.oneLiner}`,
    `דימוי: ${c.metaphor}`,
    `איך זה מתחבר: ${c.mapping.map((m) => `${m.real} = ${m.tech}`).join("; ")}`,
    `איפה זה אצלנו: ${c.where.join("; ")}`,
    `איפה הדימוי לא מדויק: ${c.breaks}`,
    `טעות נפוצה: ${c.myth.myth} האמת: ${c.myth.truth}`,
  ];
  if (c.market) {
    lines.push(`בהרחבה: ${c.market.more}`, `מי פיתח: ${c.market.maker}`);
    lines.push(`חלופות בשוק: ${c.market.alternatives.map((a) => `${a.name} (${a.by}): ${a.note}`).join("; ")}`);
  }
  if (p) lines.push(`האדם שמאחורי הרעיון: ${p.nameHe} (${p.name}), ${p.role}`);
  return lines.join("\n");
}

// The whole site in short: every concept with its topic and one sentence (stable, so it caches).
const INDEX =
  "כל המושגים באתר, לפי נושא (שם בעברית, מונח באנגלית: במשפט אחד):\n" +
  data.categories
    .map((k) => `## ${k.name}\n` + data.concepts.filter((c) => c.category === k.id).map((c) => `- ${c.name} (${c.term}): ${c.oneLiner}`).join("\n"))
    .join("\n");

const norm = (t: string) => t.toLowerCase().replace(/[׳'"״\-־]/g, "");
/** Concepts the question names (by Hebrew name, English term or abbreviation), best first. */
function mentioned(text: string, max = 3): Concept[] {
  const t = norm(text);
  const hits: { c: Concept; len: number }[] = [];
  for (const c of data.concepts) {
    const keys = [c.name, ...c.term.split(/\s*\/\s*/), c.abbr?.short ?? ""].map(norm).filter((k) => k.length >= 3);
    const k = keys.find((k) => t.includes(k));
    if (k) hits.push({ c, len: k.length });
  }
  return hits.sort((a, b) => b.len - a.len).slice(0, max).map((h) => h.c);
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

async function bump(env: Env, key: string, limit: number): Promise<number | null> {
  const n = Number((await env.ASK_KV.get(key)) ?? "0");
  if (n >= limit) return null;
  await env.ASK_KV.put(key, String(n + 1), { expirationTtl: 60 * 60 * 48 });
  return limit - n - 1;
}

async function visitorKey(req: Request): Promise<string> {
  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function ask(req: Request, env: Env): Promise<Response> {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "העוזר עוד לא הופעל באתר הזה." }, 503);
  let body: { id?: string; question?: string; history?: { q: string; a: string }[] };
  try {
    body = await req.json();
  } catch {
    return json({ error: "הבקשה לא תקינה." }, 400);
  }
  // a concept id means "about this concept"; no id means "about everything on the site"
  const concept = body.id ? BY_ID.get(String(body.id)) : undefined;
  const question = String(body.question ?? "").trim();
  if (body.id && !concept) return json({ error: "המושג לא נמצא." }, 404);
  if (!question) return json({ error: "כתבו שאלה." }, 400);
  if (question.length > MAX_QUESTION) return json({ error: `השאלה ארוכה מדי. עד ${MAX_QUESTION} תווים.` }, 400);

  const day = new Date().toISOString().slice(0, 10);
  const who = await visitorKey(req);
  const siteLeft = await bump(env, `site:${day}`, SITE_DAY);
  if (siteLeft === null) return json({ error: "הגענו למכסת השאלות של היום באתר. נסו שוב מחר." }, 429);
  const left = await bump(env, `user:${who}:${day}`, PER_USER_DAY);
  if (left === null) return json({ error: `שאלתם כבר ${PER_USER_DAY} שאלות היום. נסו שוב מחר.` }, 429);

  // Earlier turns about this concept, trimmed, so follow-up questions make sense
  const history = (Array.isArray(body.history) ? body.history : []).slice(-MAX_TURNS);
  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  for (const t of history) {
    const q = String(t?.q ?? "").slice(0, MAX_QUESTION);
    const a = String(t?.a ?? "").slice(0, 3000);
    if (q && a) messages.push({ role: "user", content: q }, { role: "assistant", content: a });
  }
  messages.push({ role: "user", content: question });

  // Background: the card being studied, or the cards the question (and the last turn) names
  const recent = [question, ...history.slice(-1).map((t) => String(t?.q ?? ""))].join(" ");
  const cards = concept ? [concept, ...mentioned(recent, 2).filter((c) => c.id !== concept.id)] : mentioned(recent, 3);
  const background = concept
    ? `הקורא נמצא עכשיו בכרטיס של המושג "${concept.name}" ושואל עליו.\n\n` + cards.map(cardText).join("\n\n")
    : cards.length
      ? "הקורא שואל שאלה כללית. כרטיסי המושגים שהוזכרו בשאלה:\n\n" + cards.map(cardText).join("\n\n")
      : "הקורא שואל שאלה כללית על החומר באתר. היעזר ברשימת המושגים, והפנה למושגים הרלוונטיים בשמם.";

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const enc = new TextEncoder();
  const out = new TransformStream<Uint8Array, Uint8Array>();
  const w = out.writable.getWriter();
  const send = (o: unknown) => w.write(enc.encode(`data: ${JSON.stringify(o)}\n\n`));

  (async () => {
    try {
      const stream = client.beta.messages.stream({
        model: "claude-opus-5-5",
        max_tokens: 4000,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: [
          { type: "text", text: SYSTEM },
          { type: "text", text: V2 },
          { type: "text", text: INDEX, cache_control: { type: "ephemeral" } },
          { type: "text", text: background },
        ],
        messages,
      });
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") await send({ t: ev.delta.text });
      }
      const final = await stream.finalMessage();
      if (final.stop_reason === "refusal") await send({ t: "\n\nעל השאלה הזאת אין לי אפשרות לענות כאן. נסו לנסח אותה אחרת, סביב המושג." });
      if (final.stop_reason === "max_tokens") await send({ t: "…" });
      await send({ done: true, left });
    } catch (err) {
      const msg =
        err instanceof Anthropic.RateLimitError
          ? "העוזר עמוס כרגע. נסו שוב בעוד דקה."
          : err instanceof Anthropic.AuthenticationError
            ? "העוזר לא מוגדר נכון באתר (מפתח לא תקין)."
            : err instanceof Anthropic.APIError
              ? "העוזר לא זמין כרגע. נסו שוב בעוד רגע."
              : "החיבור לעוזר נקטע. נסו שוב.";
      console.error("ask failed", err instanceof Anthropic.APIError ? err.status : err);
      await send({ error: msg });
    } finally {
      await w.close();
    }
  })();

  return new Response(out.readable, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store" } });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/api/ask") {
      if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
      return ask(req, env);
    }
    return env.ASSETS.fetch(req);
  },
};
