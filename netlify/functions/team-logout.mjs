// Clears the team cookie and goes back to the public home page.
import { COOKIE } from "../team-token.mjs";

export default async () => new Response(null, { status: 302, headers: { location: "/", "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, "cache-control": "no-store" } });

export const config = { path: "/api/team-logout" };
