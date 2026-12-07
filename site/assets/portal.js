// Shared header, footer and helpers for every page inside /portal/.
(() => {
  const NAV = [
    ["/portal/", "Home"],
    ["/portal/onboarding.html", "Onboarding"],
    ["/portal/coaching.html", "Coaching"],
    ["/portal/toolkit/", "Scripts"],
    ["/portal/toolkit/marketing.html", "Copywriting"],
    ["/portal/calculators.html", "Calculators"],
    ["/portal/projects.html", "Projects"],
    ["/portal/library.html", "Library"],
    ["https://ezysales.site/", "Listings ↗"],
  ];
  const here = location.pathname.replace(/index\.html$/, "");
  const top = document.getElementById("top");
  if (top) {
    top.className = "top";
    top.innerHTML = `<div class="wrap">
      <a class="brand" href="/portal/"><img src="/assets/ezysales-shield-white.png" alt=""><span>EzySales<small>Academy</small></span></a>
      <button class="menu-btn" aria-label="Menu" aria-expanded="false">☰</button>
      <nav class="nav">${NAV.map(([h, t]) => `<a href="${h}"${h === here ? ' class="on" aria-current="page"' : ""}${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`).join("")}</nav></div>`;
    const b = top.querySelector(".menu-btn"), n = top.querySelector(".nav");
    b.onclick = () => b.setAttribute("aria-expanded", n.classList.toggle("open"));
  }
  document.addEventListener("DOMContentLoaded", () => {
  const foot = document.getElementById("foot");
  if (foot) foot.innerHTML = `<div class="wrap"><div>© ${new Date().getFullYear()} EzySales Academy · For team members only</div></div>`;
  });

  window.toast = t => { const d = Object.assign(document.createElement("div"), { className: "toast", textContent: t }); document.body.append(d); setTimeout(() => d.remove(), 1600); };
  window.copyText = async t => {
    try { await navigator.clipboard.writeText(t); }
    catch { const a = Object.assign(document.createElement("textarea"), { value: t }); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); }
    toast("Copied ✓");
  };
  window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
})();
