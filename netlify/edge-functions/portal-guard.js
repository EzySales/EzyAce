// Team portal guard.
// No TEAM_PASSWORD set in Netlify → the portal is open to everyone.
// Once TEAM_PASSWORD is added, every /portal request needs the team cookie, else it goes to the login page.
import { COOKIE, checkToken, readCookie } from "../team-token.mjs";

export default async (req, context) => {
  const pw = Netlify.env.get("TEAM_PASSWORD");
  if (!pw || await checkToken(pw, readCookie(req, COOKIE))) {
    const res = await context.next();
    res.headers.set("cache-control", "private, no-store");
    res.headers.set("x-robots-tag", "noindex");
    return res;
  }
  const url = new URL(req.url);
  return Response.redirect(new URL("/login.html?next=" + encodeURIComponent(url.pathname + url.search), url), 302);
};

export const config = { path: ["/portal", "/portal/*"] };
