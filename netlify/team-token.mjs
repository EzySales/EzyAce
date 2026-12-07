// Shared by the login function and the portal guard.
// The cookie holds "<expiry>.<signature>". The signature is an HMAC keyed on
// TEAM_PASSWORD, so changing the password in Netlify signs everyone out.
export const COOKIE = "ezy_team";
export const DAYS = 30;
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const key = pw => crypto.subtle.importKey("raw", enc.encode("ezysales-team:" + pw), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
const sign = async (pw, msg) => b64(await crypto.subtle.sign("HMAC", await key(pw), enc.encode(msg)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export const makeToken = async pw => { const exp = String(Date.now() + DAYS * 864e5); return exp + "." + await sign(pw, exp); };
export const checkToken = async (pw, token) => {
  if (!pw || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(+exp > Date.now())) return false;
  return same(sig, await sign(pw, exp));
};
// Compare two passwords without leaking timing: hash both, then compare.
export const samePassword = async (a, b) => {
  const h = async s => b64(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return same(await h(a), await h(b));
};
export const readCookie = (req, name) => {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : "";
};
