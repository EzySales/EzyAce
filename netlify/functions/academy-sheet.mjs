// GET /api/academy-sheet?tab=Syllabus|Slides|Targets|Rhythm|Contacts
// Reads one tab of the "EzySales Academy – Training syllabus" Google Sheet as CSV.
// The sheet must be shared "Anyone with the link: Viewer" (or published to the web).
import { COOKIE, checkToken, readCookie } from "../team-token.mjs";

const SHEET_ID = "1BH6uHMJw9fg5Ssyr00G2jhOWLpi99X0wcQzjQe5FTQo";
const TABS = ["Syllabus", "Slides", "Targets", "Rhythm", "Contacts"];

export default async req => {
  const pw = Netlify.env.get("TEAM_PASSWORD");
  if (pw && !(await checkToken(pw, readCookie(req, COOKIE)))) return new Response("Sign in first", { status: 401 });
  const tab = new URL(req.url).searchParams.get("tab");
  if (!TABS.includes(tab)) return new Response("Unknown tab", { status: 400 });
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
  try {
    const r = await fetch(url, { redirect: "follow" });
    const type = r.headers.get("content-type") || "";
    if (!r.ok || type.includes("html")) return new Response("Sheet not shared", { status: 502 });
    return new Response(await r.text(), { headers: {
      "content-type": "text/csv; charset=utf-8",
      "cache-control": pw ? "private, max-age=60" : "public, max-age=60",
      "netlify-cdn-cache-control": pw ? "no-store" : "public, s-maxage=60, stale-while-revalidate=300",
    } });
  } catch { return new Response("Sheet not reachable", { status: 502 }); }
};

export const config = { path: "/api/academy-sheet" };
