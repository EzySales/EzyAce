// Shared header, footer and helpers for every page inside /portal/.
(() => {
  const top = document.getElementById("top");
  if (top) {
    top.className = "top";
    const home = /^\/portal\/?(index\.html)?$/.test(location.pathname);
    top.innerHTML = `<div class="wrap">
      <a class="brand" href="/portal/"><img src="/assets/ezysales-shield-white.png" alt=""><span>EzySales<small>Academy</small></span></a>
      <div class="top-btns"><a class="home-btn" href="https://ezysales.site/" target="_blank" rel="noopener">Listings ↗</a>
      <a class="home-btn${home ? " on" : ""}" href="/portal/"${home ? ' aria-current="page"' : ""}>🏠 Home</a></div></div>`;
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
