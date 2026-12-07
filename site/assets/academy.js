// Academy content from the Google Sheet + full-screen slide mode.
(() => {
  const parseCSV = t => {
    const rows = [[]]; let cell = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { rows.at(-1).push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; rows.at(-1).push(cell); cell = ""; rows.push([]); }
      else cell += c;
    }
    rows.at(-1).push(cell);
    return rows.filter(r => r.some(x => x.trim()));
  };
  // Returns [{header: value}] or null when the sheet can't be read (page then uses its built-in copy).
  window.loadTab = async tab => {
    try {
      const r = await fetch("/api/academy-sheet?tab=" + encodeURIComponent(tab));
      if (!r.ok) return null;
      const [head, ...rows] = parseCSV(await r.text());
      const keys = head.map(h => h.trim().toLowerCase());
      const out = rows.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])));
      return out.length ? out : null;
    } catch { return null; }
  };
  window.safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
  window.safeLink = u => /^(https?:\/\/|\/(?!\/))/i.test(u || "") ? u : "";

  /* ---------- slide mode ---------- */
  const css = `
  .deck{position:fixed;inset:0;z-index:100;background:linear-gradient(160deg,#12355b,#0c2742);color:#fff;display:flex;flex-direction:column;font-family:inherit}
  .deck .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:6vh 7vw;overflow:auto}
  .deck .sl{max-width:1100px;width:100%;animation:dIn .25s ease}
  @keyframes dIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  .deck .k{color:#ff6b4a;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:clamp(14px,1.8vw,22px);margin-bottom:1.5vh}
  .deck h2{font-size:clamp(30px,5.6vw,76px);line-height:1.1;margin:0 0 3vh;letter-spacing:-.02em}
  .deck p{font-size:clamp(18px,2.6vw,34px);line-height:1.45;color:rgba(255,255,255,.86);margin:0 0 3vh;max-width:30em}
  .deck ul{list-style:none;padding:0;margin:0;display:grid;gap:1.6vh}
  .deck li{font-size:clamp(18px,2.4vw,32px);padding-left:1.4em;position:relative}
  .deck li::before{content:"✓";position:absolute;left:0;color:#ff6b4a;font-weight:800}
  .deck ol{list-style:none;padding:0;margin:0;display:grid;gap:1.6vh;counter-reset:n}
  .deck ol li{counter-increment:n;padding-left:2.2em}
  .deck ol li::before{content:counter(n);width:1.5em;height:1.5em;border-radius:50%;background:#ff6b4a;color:#fff;display:grid;place-items:center;font-size:.8em;top:.1em}
  .deck .nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:2vw}
  .deck .nums div{background:rgba(255,255,255,.08);border-radius:20px;padding:3vh 1vw;text-align:center}
  .deck .nums b{display:block;font-size:clamp(48px,8vw,110px);line-height:1;color:#ff6b4a}
  .deck .nums span{font-size:clamp(16px,2vw,26px)}
  .deck .icon{font-size:clamp(48px,7vw,96px);margin-bottom:2vh}
  .deck .vid{display:inline-block;margin-top:1vh;background:#ff6b4a;color:#fff;text-decoration:none;font-weight:700;padding:.6em 1.2em;border-radius:999px;font-size:clamp(16px,2vw,24px)}
  .deck .bar{display:flex;align-items:center;gap:12px;padding:12px 18px;background:rgba(0,0,0,.18)}
  .deck .bar button{background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:999px;min-width:46px;height:46px;font-size:20px;cursor:pointer;padding:0 14px}
  .deck .bar .pg{margin-left:auto;margin-right:auto;font-weight:600;opacity:.8}
  .deck .prog{height:4px;background:rgba(255,255,255,.12)}.deck .prog i{display:block;height:100%;background:#ff6b4a;transition:width .25s}
  .btn.present{background:#ff6b4a}`;
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));

  const e = s => (window.esc ? esc(s) : String(s ?? ""));
  const render = s => `<div class="sl">${s.icon ? `<div class="icon">${s.icon}</div>` : ""}${s.k ? `<div class="k">${e(s.k)}</div>` : ""}<h2>${e(s.t)}</h2>${s.p ? `<p>${e(s.p)}</p>` : ""}${s.nums ? `<div class="nums">${s.nums.map(([n, l]) => `<div><b>${e(n)}</b><span>${e(l)}</span></div>`).join("")}</div>` : ""}${s.list ? `<${s.ordered ? "ol" : "ul"}>${s.list.map(x => `<li>${e(x)}</li>`).join("")}</${s.ordered ? "ol" : "ul"}>` : ""}${s.video || s.link ? `<div style="display:flex;gap:12px;flex-wrap:wrap">${s.video ? `<a class="vid" href="${e(s.video)}" target="_blank" rel="noopener">▶ Watch video</a>` : ""}${s.link ? `<a class="vid" href="${e(s.link)}" target="_blank" rel="noopener" style="background:rgba(255,255,255,.14)">${e(s.linkLabel || "Open tool")} ↗</a>` : ""}</div>` : ""}</div>`;

  window.present = (slides, start = 0) => {
    let i = start;
    const d = document.createElement("div");
    d.className = "deck"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Presentation");
    d.innerHTML = `<div class="prog"><i></i></div><div class="stage"></div><div class="bar"><button data-a="x" aria-label="Exit">✕</button><button data-a="p" aria-label="Previous">←</button><span class="pg"></span><button data-a="f" aria-label="Full screen">⛶</button><button data-a="n" aria-label="Next">→</button></div>`;
    document.body.append(d); document.body.style.overflow = "hidden";
    const show = () => { d.querySelector(".stage").innerHTML = render(slides[i]); d.querySelector(".pg").textContent = `${i + 1} / ${slides.length}`; d.querySelector(".prog i").style.width = ((i + 1) / slides.length * 100) + "%"; };
    const go = n => { i = Math.max(0, Math.min(slides.length - 1, i + n)); show(); };
    const close = () => { removeEventListener("keydown", key); d.remove(); document.body.style.overflow = ""; if (document.fullscreenElement) document.exitFullscreen(); };
    const key = ev => { if (["ArrowRight", "PageDown", " ", "Enter"].includes(ev.key)) { ev.preventDefault(); go(1); } else if (["ArrowLeft", "PageUp"].includes(ev.key)) go(-1); else if (ev.key === "Escape") close(); };
    addEventListener("keydown", key);
    d.querySelector(".bar").onclick = ev => { const a = ev.target.closest("button")?.dataset.a; if (a === "n") go(1); if (a === "p") go(-1); if (a === "x") close(); if (a === "f") document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.(); };
    let x0 = null, swiped = false;
    d.querySelector(".stage").onclick = ev => { if (swiped) { swiped = false; return; } if (ev.target.closest("a")) return; go(ev.clientX > innerWidth / 3 ? 1 : -1); };
    d.addEventListener("touchstart", ev => { x0 = ev.touches[0].clientX; swiped = false; }, { passive: true });
    d.addEventListener("touchend", ev => { if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { swiped = true; go(dx < 0 ? 1 : -1); } x0 = null; });
    show();
  };
})();
