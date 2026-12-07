// POST {password} → sets the team cookie when it matches TEAM_PASSWORD (a Netlify environment variable).
import { COOKIE, DAYS, makeToken, samePassword } from "../team-token.mjs";

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

export default async req => {
  if (req.method !== "POST") return json(405, { error: "Use POST" });
  const pw = Netlify.env.get("TEAM_PASSWORD");
  if (!pw) return json(503, { error: "Team login is not set up yet." });
  let given = "";
  try { given = String((await req.json()).password || ""); } catch { return json(400, { error: "Bad request" }); }
  if (!given || given.length > 200 || !(await samePassword(given, pw))) {
    await new Promise(r => setTimeout(r, 800)); // slow down guessing
    return json(401, { error: "Wrong password." });
  }
  const cookie = `${COOKIE}=${await makeToken(pw)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
  return json(200, { ok: true }, { "set-cookie": cookie });
};

export const config = { path: "/api/team-login" };
