const ME = new URL(document.currentScript.src), ROOT = new URL(".", ME).href; // site.js sits at the site root: every page finds assets from here
const okId = v => /^[\w-]{11}$/.test(v && v.id); // only real YouTube ids reach thumbnail/embed URLs
const BUILD = ME.search; // "?v=..." from the page's own <script> tag, passed on to the egg scripts so a new publish is never served stale
// video grids: skeleton tiles while loading, thumbnails fade in, the YouTube player only loads on click.
// One video plays at a time; it opens full-width in the top row of its box, the other tiles slide around
// it (FLIP), then the page scrolls to centre it. Rows are always filled: tiles that would leave a gap stay hidden.
(() => {
  // per grid: data-src (one or more JSON lists, comma-separated, merged newest first),
  // data-show (how many to show collapsed, default 6), data-limit (max to load), data-expand="false" (no Show all)
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = d => new Date(d).toLocaleDateString(undefined, { month: "short", year: "numeric" });
  const views = n => new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  // a tile's caption: the title (its own span, so phones can cut it to 2 lines) and "date · views" (phones show just the views)
  const caption = (title, v) => {
    const cap = document.createElement("figcaption"), t = document.createElement("time");
    cap.append(Object.assign(document.createElement("span"), { className: "vt", textContent: title }));
    t.dateTime = v.published;
    t.append(Object.assign(document.createElement("span"), { className: v.views ? "on-desktop" : "", textContent: fmt(v.published) + (v.views ? " · " : "") }), v.views ? `${views(v.views)} views` : "");
    cap.append(t); return cap;
  };
  const cols = grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  let current = null; // the open <figure>

  function thumb(fig) {
    const v = fig.video, b = document.createElement("button");
    b.className = "thumb"; b.setAttribute("aria-label", "Play: " + v.title);
    const img = new Image(); img.alt = ""; img.decoding = "async"; img.loading = "lazy";
    img.onload = () => { img.classList.add("ready"); b.classList.add("ready"); };
    img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
    b.append(img); b.onclick = () => { // carousel cards slide to the middle of the row and open the pop-up player
      const rail = fig.closest(".rail");
      if (fig.closest(".feature")) return lightbox(v, b, false);
      if (!rail) return play(fig);
      rail.glideTo?.(fig); lightbox(v, b, false);
    };
    return b;
  }

  // pop-up player (carousels): the video zooms out of its card to the middle of the screen, above a dimmed page,
  // rounded corners, its thumbnail breathing until YouTube loads. (x), Esc or a click outside zooms it back into the card.
  const played = (v, kind) => window.stat?.(`play-${kind}-${v.id}`, `Played: ${v.title}`);
  function lightbox(v, origin, tall, onClose) {
    played(v, tall ? "short" : "video");
    const dlg = document.createElement("dialog"); dlg.className = "vlight"; dlg.setAttribute("aria-label", v.title);
    dlg.innerHTML = '<div class="vl-bg"></div><div class="vl-frame loading"></div><button class="vl-x" aria-label="Close video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    const frame = dlg.querySelector(".vl-frame"), bg = dlg.querySelector(".vl-bg"), x = dlg.querySelector(".vl-x");
    frame.style.setProperty("--poster", `url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)`);
    const size = () => { // biggest 16:9 (or 9:16 for Shorts) box that fits with a margin round it
      const W = innerWidth - 32, H = innerHeight - 96, r = tall ? 9 / 16 : 16 / 9;
      let w = Math.min(W, tall ? 480 : 1120), h = w / r; if (h > H) { h = H; w = h * r; }
      frame.style.width = w + "px"; frame.style.height = h + "px";
    };
    size(); addEventListener("resize", size);
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&iv_load_policy=3`;
    f.title = v.title; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    f.onload = () => { setTimeout(() => frame.classList.remove("loading"), 250); keep(); };
    frame.append(f);
    const fx = () => ["cursor", "fx"].map(id => document.getElementById(id)).filter(Boolean);
    document.body.append(dlg); dlg.showModal(); document.documentElement.classList.add("vl-open");
    dlg.append(...fx()); // star cursor + its sparkle trail ride above the dim and blur (the dialog is in the top layer)
    const from = () => { // transform that puts the frame exactly over its card
      const a = origin.getBoundingClientRect(), b = frame.getBoundingClientRect();
      if (!a.width || a.bottom < 0 || a.top > innerHeight) return "translate(0, 40px) scale(.9)";
      return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width}, ${a.height / b.height})`;
    };
    const ease = "cubic-bezier(.22, 1, .36, 1)", T = calm ? 0 : 420;
    frame.animate([{ transform: from(), borderRadius: "14px" }, { transform: "none" }], { duration: T, easing: ease });
    bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T, easing: "ease-out" });
    x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T, delay: T * .5, fill: "backwards" });
    [T + 20, T + 400, T + 1000].forEach(t => setTimeout(() => dispatchEvent(new Event("star-check")), t)); // the video grew in under the mouse: hide the star cursor
    let closing = false;
    const close = () => {
      if (closing) return; closing = true;
      f.remove(); // sound stops at once
      x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T * .4, fill: "forwards" });
      bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T, easing: "ease-in", fill: "forwards" });
      frame.animate([{ transform: "none" }, { transform: from(), borderRadius: "14px" }], { duration: T, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "forwards" });
      setTimeout(() => { document.body.append(...fx()); dlg.close(); dlg.remove(); document.documentElement.classList.remove("vl-open"); removeEventListener("resize", size); origin.focus?.({ preventScroll: true }); onClose?.(); }, T); // a timer, not onfinish: paused/background tabs never finish animations
    };
    x.onclick = close; bg.onclick = close;
    dlg.addEventListener("cancel", e => { e.preventDefault(); close(); }); // Esc
    // a click on the YouTube player hands it the keyboard, and its keys never reach this page, so Esc would do nothing:
    // take focus straight back (clicks on the player still work: pause, seek, fullscreen)
    const keep = () => setTimeout(() => { if (!closing && document.activeElement === f) x.focus({ preventScroll: true }); }, 0);
    addEventListener("blur", keep);
    dlg.addEventListener("close", () => removeEventListener("blur", keep));
    x.focus({ preventScroll: true });
  }

  function player(v) {
    played(v, "video");
    const wrap = document.createElement("div"); wrap.className = "player poster";
    wrap.style.setProperty("--poster", `url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)`);
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&enablejsapi=1`;
    f.title = v.title; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    f.style.opacity = 0; f.style.transition = "opacity .3s ease";
    // the iframe never reports the mouse, so a clear shield over the picture keeps the star cursor alive there.
    // Click = play/pause, double-click = fullscreen (via YouTube's postMessage API); the control bar stays uncovered.
    const shield = document.createElement("div"); shield.className = "shield";
    const send = (event, func) => f.contentWindow.postMessage(JSON.stringify({ event, func, args: [], id: v.id }), "*");
    let playing = true;
    shield.onclick = () => send("command", playing ? "pauseVideo" : "playVideo");
    shield.ondblclick = () => f.requestFullscreen?.();
    const hear = e => {
      if (!f.isConnected) return removeEventListener("message", hear);
      if (e.source !== f.contentWindow) return;
      try { const s = JSON.parse(e.data).info?.playerState; if (s != null) playing = s === 1 || s === 3; } catch {}
    };
    addEventListener("message", hear);
    f.onload = () => { f.style.opacity = 1; wrap.classList.remove("poster"); wrap.style.animation = "none"; wrap.style.background = "#000"; send("listening"); };
    wrap.append(f, shield); return wrap;
  }

  // show only as many tiles as fill complete rows (the open video takes a whole row by itself)
  function layout(grid) {
    if (grid.classList.contains("feature")) return; // home: every tile always shows, the grid is laid out in CSS
    if (getComputedStyle(grid).display === "flex") return grid.tiles.forEach(f => f.hidden = false); // phone rail: every tile, side by side
    const c = cols(grid), others = grid.tiles.filter(f => f !== current);
    const full = Math.floor(others.length / c) * c;
    const cap = Math.min(Math.ceil(grid.show / c) * c, full) || others.length;
    const want = grid.expanded ? full || others.length : cap;
    others.forEach((f, i) => f.hidden = i >= want);
    if (current && current.parentElement === grid) current.hidden = false;
    if (grid.more) { grid.more.hidden = others.length <= cap; grid.more.textContent = grid.expanded ? "Show less" : `Show all ${grid.tiles.length}`; }
    if (grid.yt) grid.yt.hidden = !grid.expanded;
  }

  // every carousel: mouse wheel, click-drag, touch and arrow keys move it.
  // Rows with centred cards (the 3D ones) don't use CSS snap: Chrome snaps to each card's *transformed* box, and the
  // tilt changes as the row moves, so CSS snap kept pulling cards off-centre. Instead, after any scroll stops
  // (touch fling, drag, trackpad) the row glides to the nearest card here.
  // Wheel = Minecraft hotbar: one card per wheel click, a long spin runs through as many. Notches are told apart by
  // timing, not size (macOS shrinks a mouse notch to a few px): the first event of a scroll, or one 35ms+ after the
  // last, is one card; a dense stream (trackpad, free-spin, Logi smooth scrolling) is banked at one card per PAD px.
  // The page always wins: the wheel only moves a row when the pointer has rested on it (HOVER ms) and the page
  // wasn't just scrolling (PAGE ms), and at the first/last card the page scrolls on.
  let pageScrolled = 0;
  addEventListener("scroll", () => pageScrolled = performance.now(), { passive: true });
  function swipe(el, step) {
    const PAD = 80, HOVER = 250, PAGE = 300, D = 320, ease = t => 1 - (1 - t) ** 3;
    let bank = 0, goal = null, raf = 0, from = 0, t0 = 0, guard, lastEvent = -1e9, lastMove = -1e9, hoverSince = 1e12, touching = false, settle;
    const centred = () => [...el.children].filter(k => getComputedStyle(k).scrollSnapAlign.includes("center") && k.offsetWidth);
    const at = k => k.offsetLeft + k.offsetWidth / 2 - el.clientWidth / 2; // scroll position that centres card k
    const range = () => { const s = centred(), full = el.scrollWidth - el.clientWidth; return s.length ? [Math.max(0, at(s[0])), Math.min(full, at(s.at(-1)))] : [0, full]; };
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(guard); goal = null; raf = 0; el.style.scrollSnapType = ""; };
    const run = now => {
      const t = Math.min(1, (now - t0) / D);
      el.scrollLeft = from + (goal - from) * ease(t);
      if (t < 1) raf = requestAnimationFrame(run); else { el.scrollLeft = goal; stop(); }
    };
    const glideTo = x => {
      const [lo, hi] = range(); goal = Math.max(lo, Math.min(hi, x));
      if (calm) { el.scrollLeft = goal; goal = null; return; }
      el.style.scrollSnapType = "none"; from = el.scrollLeft; t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(run);
      clearTimeout(guard); guard = setTimeout(() => { if (goal !== null) { el.scrollLeft = goal; stop(); } }, D + 300); // frames paused (hidden tab): land anyway
    };
    el.glideTo = k => glideTo(at(k)); // slide card k to the middle
    // move n cards: from the card nearest where the row is (or is heading), so steps always land dead centre
    el.glide = n => {
      const s = centred(), base = goal ?? el.scrollLeft;
      if (!s.length) return glideTo(base + n * step());
      let i = 0; s.forEach((k, j) => { if (Math.abs(at(k) - base) < Math.abs(at(s[i]) - base)) i = j; });
      glideTo(at(s[Math.max(0, Math.min(s.length - 1, i + n))]));
    };
    // settle: when a touch fling, drag or trackpad scroll ends, ease onto the nearest card
    el.addEventListener("scroll", () => {
      if (raf || touching || !centred().length) return;
      clearTimeout(settle); settle = setTimeout(() => { if (!raf && !touching && x0 === null) el.glide(0); }, 140);
    }, { passive: true });
    el.addEventListener("touchstart", () => { touching = true; if (raf) stop(); }, { passive: true });
    addEventListener("touchend", () => { if (touching) { touching = false; el.dispatchEvent(new Event("scroll")); } }, { passive: true });
    el.addEventListener("pointerdown", () => raf && stop());
    el.addEventListener("pointerenter", () => { hoverSince = performance.now(); swipe.hovered = el; });
    el.addEventListener("pointerleave", () => { hoverSince = 1e12; if (swipe.hovered === el) swipe.hovered = null; });
    el.addEventListener("wheel", e => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // sideways trackpad swipe / tilt wheel: native, then settles
      const now = performance.now(), dir = Math.sign(e.deltaY), [lo, hi] = range(), pos = goal ?? el.scrollLeft;
      if (!dir) return;
      const busy = now - lastMove < 200; // this row is mid-spin: keep the rest of that spin
      if (!busy && (now - hoverSince < HOVER || now - pageScrolled < PAGE)) return; // just passing over, or scrolling the page: page wins
      if ((dir < 0 && pos <= lo + 2) || (dir > 0 && pos >= hi - 2)) { bank = 0; if (busy) e.preventDefault(); return; } // at the end: page scrolls on
      e.preventDefault(); lastMove = now;
      const gap = e.timeStamp - lastEvent; lastEvent = e.timeStamp;
      if (gap >= 35 || e.deltaMode === 1 || Math.sign(bank) !== dir) { bank = 0; return el.glide(dir); }
      bank += e.deltaY * (e.deltaMode === 2 ? 400 : 1);
      while (Math.abs(bank) >= PAD) { bank -= dir * PAD; el.glide(dir); }
    }, { passive: false });
    let x0 = null, s0 = 0, moved = false;
    el.addEventListener("pointerdown", e => { moved = false; if (e.pointerType !== "mouse" || e.button) return; x0 = e.clientX; s0 = el.scrollLeft; });
    addEventListener("pointermove", e => {
      if (x0 === null) return;
      if (!(e.buttons & 1)) return drop(); // the release never arrived (context menu took it)
      if (!moved && Math.abs(e.clientX - x0) > 6) { moved = true; el.style.scrollSnapType = "none"; el.classList.add("dragging"); }
      if (moved) el.scrollLeft = s0 - (e.clientX - x0);
    });
    const drop = () => {
      if (x0 === null) return; x0 = null;
      if (moved) { el.classList.remove("dragging"); el.style.scrollSnapType = ""; el.dispatchEvent(new Event("scroll")); } // settles on the nearest card
    };
    addEventListener("pointerup", drop);
    el.addEventListener("click", e => { if (moved && e.detail) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // a drag isn't a click
    el.addEventListener("dragstart", e => e.preventDefault());

  }

  // back to a normal tile: thumbnail in, close button out
  function shut(fig) { fig.classList.remove("open"); fig.firstChild.replaceWith(fig.savedThumb || thumb(fig)); fig.querySelector(".vclose")?.remove(); }

  // the (x) on an open video, bottom right of its caption: shrinks it back into the grid
  function close() {
    if (!current) return;
    const fig = current, grid = fig.parentElement, tiles = grid.tiles.filter(t => !t.hidden);
    const first = new Map(tiles.map(el => [el, el.getBoundingClientRect()])), h0 = grid.offsetHeight;
    shut(fig); current = null; layout(grid);
    fig.firstChild.focus({ preventScroll: true });
    // the box shrinks on the same curve and clock as the tiles, so everything below slides up with it instead of jumping
    if (!calm) grid.animate([{ height: h0 + "px" }, { height: grid.offsetHeight + "px" }], { duration: 520, easing: "cubic-bezier(.65, 0, .35, 1)" });
    glide(grid.tiles, first, fig, true);
    if (grid.repaint) setTimeout(grid.repaint, 560); // after the shrink, the rail gets its depth look back
  }

  function play(fig) {
    const grids = new Set([fig.parentElement, current && current.parentElement].filter(Boolean));
    const tiles = [...grids].flatMap(g => g.tiles.filter(t => !t.hidden));
    const first = new Map(tiles.map(el => [el, el.getBoundingClientRect()]));
    const r0 = first.get(fig), centreY = r0.top + r0.height / 2;
    const swap = current && current.parentElement === fig.parentElement; // player already open in this box

    if (current) { shut(current); }
    if (fig.firstChild.classList.contains("thumb")) fig.savedThumb = fig.firstChild; // reused on close, so the picture is there at once (no fade from black)
    fig.firstChild.replaceWith(player(fig.video)); fig.classList.add("open");
    const x = document.createElement("button"); x.className = "vclose"; x.setAttribute("aria-label", "Close video");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; x.onclick = close;
    fig.querySelector("figcaption").append(x);
    x.focus({ preventScroll: true });
    current = fig;
    grids.forEach(layout);
    fig.parentElement.scrollLeft = 0; // phone rail: the open video is first in the row

    // swapping inside one box: the player stays put (top row), box height is unchanged, so the page doesn't move
    if (!swap) { const r1 = fig.getBoundingClientRect(); scrollBy({ top: r1.top + r1.height / 2 - centreY, behavior: "instant" }); } // start level with the click
    glide([...grids].flatMap(g => g.tiles), first, fig, swap);
  }

  // One animation drives everything: tiles slide/grow from where they were (FLIP) while the page
  // scrolls to centre the player, on the same curve and clock, so it reads as a single motion.
  let run = 0;
  function glide(tiles, first, fig, still) {
    const id = ++run, last = new Map();
    tiles.forEach(el => { el.style.transform = el.style.opacity = ""; const b = el.getBoundingClientRect(); if (b.width) last.set(el, b); });
    const p = fig.firstChild.getBoundingClientRect(), from = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const mid = innerHeight / 2;
    const to = still ? from : Math.max(0, Math.min(max, from + p.top + p.height / 2 - mid));
    if (calm) return scrollTo({ top: to, behavior: "instant" });
    // FLIP scales from the top-left corner (the maths assumes it); a tile that changes size hides its caption
    // while it stretches and fades it back in at the end, so text never squashes
    const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, t0 = performance.now(), D = 520; // ease-in-out: no snap at the start
    const caps = new Map();
    last.forEach((b, el) => {
      el.style.transformOrigin = "0 0";
      const a = first.get(el), c = el.querySelector("figcaption");
      if (a && c && Math.abs(a.width - b.width) > 2) caps.set(el, c);
    });
    const frame = now => {
      if (id !== run) return caps.forEach(c => c.style.opacity = ""); // a newer click took over
      const t = Math.min(1, (now - t0) / D), k = 1 - ease(t);
      last.forEach((b, el) => {
        const a = first.get(el);
        if (a) el.style.transform = `translate(${k * (a.left - b.left)}px, ${k * (a.top - b.top)}px) scale(${1 + k * (a.width / b.width - 1)}, ${1 + k * (a.height / b.height - 1)})`;
        else { el.style.opacity = 1 - k; el.style.transform = `translate(${b.width * .05 * k}px, ${b.height * .05 * k}px) scale(${1 - k * .1})`; }
      });
      caps.forEach(c => c.style.opacity = Math.max(0, (t - .7) / .3));
      scrollTo({ top: to + (from - to) * k, behavior: "instant" });
      if (t < 1) requestAnimationFrame(frame);
      else { last.forEach((b, el) => el.style.transform = el.style.opacity = el.style.transformOrigin = ""); caps.forEach(c => c.style.opacity = ""); }
    };
    requestAnimationFrame(frame);
  }

  // shorts strip: tiles go in front of the YouTube button. Only the newest Short autoplays (muted, looping) while it's in view;
  // clicking any Short plays it with sound and stops the one before.
  // Scrolled out of view = back to the thumbnail. Reduced motion: no autoplay. Players load behind the same shimmer as the video grids.
  // coverflow (home Shorts): each tile tilts, shrinks and dims by its distance from the centre, recomputed on scroll.
  // Two empty "ghost" frames sit past each end so the centre always has neighbours both sides (never snap targets).
  // Tapping any Short slides it to the middle and opens it in the pop-up player.
  const coverflow = (strip, onCentre) => {
    const ghost = () => Object.assign(document.createElement("div"), { className: "ghost", ariaHidden: "true" });
    strip.prepend(ghost(), ghost()); strip.append(ghost(), ghost());
    const tiles = () => [...strip.children], real = () => tiles().filter(t => !t.classList.contains("ghost"));
    const centreOn = (t, behavior = "instant") => strip.scrollBy({ left: t.offsetLeft + t.offsetWidth / 2 - (strip.scrollLeft + strip.clientWidth / 2), behavior });
    const btns = strip.closest("section").querySelectorAll(".pg");
    let centre, settle;
    const paint = () => {
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      let best = Infinity;
      // visible size falls off with distance; each tile is placed so the visible gap to its neighbour stays GAP px
      const tw = real()[0].offsetWidth, W = tw + 12, GAP = 10;
      const look = x => ({ rot: Math.min(x * 16, 36), s: 1 - Math.min(x, 3) * .07 });
      const at = x => { let p = 0; for (let i = 0; i < 24; i++) { const k = look((i + .5) * x / 24); p += (x / 24) * (tw * k.s * Math.cos(k.rot * Math.PI / 180) + GAP); } return p; };
      tiles().forEach(t => {
        const d = (t.offsetLeft + t.offsetWidth / 2 - mid) / W, a = Math.abs(d), k = look(a);
        t.style.transform = `translateX(${Math.sign(d) * at(a) - d * W}px) rotateY(${-Math.sign(d) * k.rot}deg) scale(${k.s})`;
        t.style.filter = `brightness(${1 - Math.min(a, 2) * .2})`;
        t.style.zIndex = 10 - Math.round(a);
        t.classList.toggle("side", a > .5);
        if (!t.classList.contains("ghost") && a < best) { best = a; centre = t; }
      });
      const r = real(); btns[0].disabled = centre === r[0]; btns[1].disabled = centre === r.at(-1);
    };
    let raf; strip.addEventListener("scroll", () => {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(paint);
      clearTimeout(settle); settle = setTimeout(() => { strip.centre = centre; onCentre(centre); }, 120);
    }, { passive: true });
    addEventListener("resize", () => { centreOn(strip.centre || real()[0]); paint(); });
    // the wheel opens on the third Short, so the row is full on both sides (newest on the left); the flat phone row (no spacers) opens on the newest
    centreOn(real()[document.body.classList.contains("home") && strip.firstElementChild.offsetWidth ? 2 : 0] || real()[0]); paint(); strip.centre = centre;
    strip.addEventListener("click", e => {
      const t = e.target.closest(".shorts > *");
      if (!t?.classList.contains("side") || t.classList.contains("ghost")) return;
      e.preventDefault(); e.stopPropagation();
      if (t.video && strip.pop) strip.pop(t); // a side Short slides to the middle and opens, like the long-form row
      else strip.glideTo?.(t);
    }, true);
  };

  document.querySelectorAll(".shorts[data-src]").forEach(async strip => {
    const yt = strip.lastElementChild; yt.hidden = true;
    strip.prepend(...Array.from({ length: 4 }, () => Object.assign(document.createElement("figure"), { className: "vid skel-tile", innerHTML: '<div class="thumb skel"></div><div class="skel skel-line"></div>' })));
    let list;
    try {
      list = (await Promise.all(strip.dataset.src.split(",").map(async u => (await fetch(u.trim(), { cache: "no-store" })).json()))).flat().filter(okId);
      if (strip.dataset.sort === "views") list.sort((x, y) => y.views - x.views);
      list = list.slice(0, 7);
    }
    catch { strip.closest("section").hidden = true; return; }
    // a click opens the Short in the pop-up player, same as the long-form videos (no muted previews)
    const pop = strip.pop = fig => { strip.glideTo?.(fig); lightbox(fig.video, fig.thumbBtn, true); };
    strip.querySelectorAll(".skel-tile").forEach(t => t.remove());
    strip.prepend(...list.map(v => {
      const fig = document.createElement("figure"); fig.className = "vid"; fig.video = v;
      const cap = caption(v.title.replace(/\s*#\S+/g, ""), v); // hashtags are for YouTube search, not the tile
      const b = thumb(fig); b.onclick = () => pop(fig);
      fig.thumbBtn = b; fig.append(b, cap);
      return fig;
    }));
    yt.hidden = false;
    // < > page by one view's width (4 on desktop); swiping/trackpad scroll still works, the snap keeps pages aligned
    const btns = strip.closest("section").querySelectorAll(".pg");
    const edge = () => { const end = strip.scrollWidth - strip.clientWidth - 2; btns[0].disabled = strip.scrollLeft <= 2; btns[1].disabled = strip.scrollLeft >= end; };
    const flow = strip.classList.contains("coverflow");
    const step = () => flow ? strip.firstElementChild.offsetWidth + parseFloat(getComputedStyle(strip).columnGap) : strip.clientWidth + 12;
    btns.forEach(b => b.onclick = () => flow && strip.glide ? strip.glide(+b.dataset.dir) : strip.scrollBy({ left: b.dataset.dir * step(), behavior: calm ? "instant" : "smooth" }));
    strip.addEventListener("scroll", edge, { passive: true }); edge();
    swipe(strip, flow ? step : () => strip.firstElementChild.offsetWidth + 12);
    if (flow) coverflow(strip, () => {});
  });

  document.querySelectorAll(".grid[data-src]").forEach(async grid => {
    grid.show = +(grid.dataset.show || 6);
    // placeholder tiles until the list arrives
    grid.innerHTML = '<figure class="vid"><div class="thumb skel"></div><div class="skel skel-line"></div><div class="skel skel-line short"></div></figure>'.repeat(grid.classList.contains("feature") ? grid.show : Math.ceil(grid.show / cols(grid)) * cols(grid));
    let list;
    try {
      const lists = (await Promise.all(grid.dataset.src.split(",").map(async u => (await fetch(u.trim(), { cache: "no-store" })).json()))).map(l => l.filter(okId));
      const seen = new Set();
      list = lists.flat().sort((a, b) => b.published.localeCompare(a.published)).filter(v => !seen.has(v.id) && seen.add(v.id));
      if (grid.dataset.limit) list = list.slice(0, +grid.dataset.limit);
    } catch { grid.innerHTML = ""; return; }
    grid.tiles = list.map(v => {
      const fig = document.createElement("figure"); fig.className = "vid"; fig.video = v;
      const cap = caption(v.title, v);
      fig.append(thumb(fig), cap);
      return fig;
    });
    grid.replaceChildren(...grid.tiles);
    if (grid.classList.contains("feature") && list[0]) { // the big one gets YouTube's full-size thumbnail, when the video has one
      const big = new Image(), small = grid.tiles[0].querySelector("img");
      big.onload = () => { if (big.naturalWidth > 480) small.src = big.src; }; // no full-size version = a 120px grey placeholder
      big.src = `https://i.ytimg.com/vi/${list[0].id}/maxresdefault.jpg`;
    }
    if (grid.dataset.expand !== "false") {
      grid.more = document.createElement("button"); grid.more.className = "pill more";
      grid.more.onclick = () => {
        const h0 = grid.offsetHeight, was = new Set(grid.tiles.filter(t => !t.hidden));
        grid.expanded = !grid.expanded;
        if (!grid.expanded && current) { // Show less also closes whatever video is playing, in any box
          const g = current.parentElement;
          shut(current); current = null;
          if (g !== grid) layout(g);
        }
        layout(grid);
        if (!calm) { // box eases to its new height; newly shown tiles (and the YouTube button) fade and scale in
          const ease = "cubic-bezier(.22, 1, .36, 1)";
          grid.style.overflow = "hidden";
          grid.animate([{ height: h0 + "px" }, { height: grid.offsetHeight + "px" }], { duration: 450, easing: ease })
            .onfinish = () => grid.style.overflow = "";
          [...grid.tiles.filter(t => !t.hidden && !was.has(t)), ...(grid.expanded && grid.yt ? [grid.yt] : [])].forEach((el, i) =>
            el.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }],
              { duration: 400, delay: Math.min(i * 25, 250), easing: ease, fill: "backwards" }));
        }
        if (!grid.expanded) grid.closest("section").scrollIntoView({ block: "start" }); // don't strand the reader below a shrunk box
      };
      grid.after(grid.more);
      if (grid.dataset.yt) { // data-yt: where "Continue on YouTube" goes, shown only while expanded
        grid.yt = document.createElement("a"); grid.yt.className = "pill more social yt"; grid.yt.href = grid.dataset.yt;
        grid.yt.target = "_blank"; grid.yt.rel = "noopener";
        grid.yt.innerHTML = document.querySelector("#ytLogo").innerHTML + "Continue on YouTube";
        grid.after(grid.yt);
      }
    }
    layout(grid);
    addEventListener("resize", () => layout(grid));
    if (!grid.classList.contains("feature")) swipe(grid, () => (grid.tiles.find(t => !t.classList.contains("open"))?.offsetWidth || 0) + 12);
    if (grid.classList.contains("rail")) { // rail: same depth look as the Shorts wheel (side cards shrink, dim and tilt away)
      // two empty frames past each end, like the Shorts wheel, so the centre card always has neighbours (never snap targets)
      const ghost = () => Object.assign(document.createElement("div"), { className: "ghost", ariaHidden: "true" });
      const yt = Object.assign(document.createElement("a"), { className: "rail-yt", href: "https://www.youtube.com/@GalaxiHD/videos", target: "_blank", rel: "noopener" });
      yt.innerHTML = '<svg class="yt-play" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="6"/><path d="M11.5 6 18.5 10l-7 4z"/></svg><b>More videos</b><i>Watch on YouTube</i>';
      grid.prepend(ghost(), ghost()); grid.append(yt, ghost(), ghost());
      const paint = () => {
        const flat = getComputedStyle(grid).display !== "flex";
        if (!flat && grid.querySelector(".open")) return; // the open video's own animation owns the transforms
        const mid = grid.scrollLeft + grid.clientWidth / 2;
        [...grid.children].forEach(t => {
          if (flat) { t.style.transform = t.style.filter = ""; return; }
          const d = (t.offsetLeft + t.offsetWidth / 2 - mid) / (t.offsetWidth + 12), a = Math.min(Math.abs(d), 2);
          t.style.transform = `rotateY(${-Math.sign(d) * Math.min(a * 14, 22)}deg) scale(${1 - a * .08})`;
          t.style.filter = `brightness(${1 - a * .25})`;
        });
      };
      let raf; grid.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
      // < > step one card, same as the Shorts wheel; the first video starts in the centre
      const btns = grid.closest("section").querySelectorAll(".pg"), card = () => grid.tiles.find(t => !t.classList.contains("open"));
      const off = t => t.offsetLeft + t.offsetWidth / 2 - (grid.scrollLeft + grid.clientWidth / 2); // a card's distance from the centre
      let middle = grid.tiles[0]; // the card in the centre: a resize changes card widths, so put it back there
      grid.addEventListener("scroll", () => middle = [...grid.tiles, yt].reduce((a, b) => Math.abs(off(b)) < Math.abs(off(a)) ? b : a), { passive: true });
      addEventListener("resize", () => { if (!grid.querySelector(".open")) grid.scrollLeft += off(middle); paint(); }); paint(); grid.repaint = paint;
      const edge = () => { btns[0] && (btns[0].disabled = off(grid.tiles[0]) >= -2); btns[1] && (btns[1].disabled = off(yt) <= 2); };
      btns.forEach(b => b.onclick = () => grid.glide(+b.dataset.dir));
      grid.addEventListener("scroll", edge, { passive: true }); addEventListener("resize", edge);
      grid.scrollLeft += grid.tiles[0].offsetLeft + grid.tiles[0].offsetWidth / 2 - (grid.scrollLeft + grid.clientWidth / 2); paint(); edge();
    }
  });
})();

// sidebar menu: the button toggles it; jumping to a section keeps it open, going to another page closes it
// (every page loads closed). On phones it's a pop-over that also closes on an outside tap or Esc
(() => {
  const root = document.documentElement, btn = document.getElementById("menuBtn"), panel = document.getElementById("panel");
  const phone = matchMedia("(width < 800px)");
  const isOpen = () => root.classList.contains("menu-open");
  const set = open => { root.classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", open); };
  btn.onclick = () => { panel.classList.add("anim"); set(!isOpen()); };
  panel.addEventListener("click", e => { const a = e.target.closest("a"); if (a && (phone.matches || !a.classList.contains("sec"))) set(false); }); // a page link closes it, a section link keeps it open (on phones it covers the page, so any link closes it)
  document.addEventListener("click", e => { if (phone.matches && isOpen() && !panel.contains(e.target) && !btn.contains(e.target)) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && phone.matches && isOpen()) { set(false); btn.focus(); } });
  phone.addEventListener("change", () => { if (phone.matches) set(false); });
})();


// Mario Galaxy-style pointer: an upright pixel star (sways with movement) replaces the mouse cursor and sheds a few
// twinkling star sprites as it moves. On touch screens there's no star cursor: dragging a finger (scrolling included) sheds the sparkles.
(() => {
  const fine = matchMedia("(pointer: fine)").matches, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine && calm) return;
  const base = ROOT + "assets/";
  const star = new Image(); star.src = base + "cursor-star.png"; star.alt = ""; star.id = "cursor";
  if (fine) { document.body.append(star); star.onload = () => document.documentElement.classList.add("star-cursor"); }

  const c = document.getElementById("fx"), x = c.getContext("2d");
  const sprites = ["star-s", "star-s", "star-s", "star-m"].map(n => Object.assign(new Image(), { src: base + n + ".png" }));
  const bits = [];
  let px = -99, py = -99, running = false, carry = 0, settle;
  const size = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; x.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); x.imageSmoothingEnabled = false; };
  addEventListener("resize", size); size();

  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    star.style.translate = `${e.clientX}px ${e.clientY}px`; // position via `translate` so the CSS `rotate` spin stays centred
    star.classList.add("on");
    star.classList.toggle("hot", !!e.target.closest("a, button, [role=button]"));
    if (calm) return;
    // sway: lean toward the direction of travel, settle upright when the mouse stops
    if (px >= 0) star.style.rotate = `${Math.max(-18, Math.min(18, (e.clientX - px) * 1.2))}deg`;
    clearTimeout(settle); settle = setTimeout(() => star.style.rotate = "0deg", 90);
    shed(e.clientX, e.clientY);
  });
  // a few sparkles per distance travelled, so a slow drift barely sheds and a quick flick glitters
  function shed(cx, cy) {
    carry += Math.hypot(cx - px, cy - py) / 38;
    if (px < 0) carry = 0;
    for (; carry >= 1; carry--) bits.push({
      img: sprites[Math.random() * 4 | 0], x: cx + (Math.random() - .5) * 14, y: cy + (Math.random() - .5) * 14,
      vx: (Math.random() - .5) * .6, vy: .2 + Math.random() * .5, life: 1, spin: Math.random() * 6
    });
    px = cx; py = cy;
    if (!running && bits.length) { running = true; requestAnimationFrame(tick); }
  }
  // touch: touchmove keeps firing while the page scrolls under the finger (pointermove stops), and passive never blocks the scroll
  if (!calm) {
    addEventListener("touchstart", e => { px = py = -99; shed(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    addEventListener("touchmove", e => shed(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  }
  // fade out over the YouTube player and when leaving the window: a cross-origin iframe never reports the mouse
  // position, so the star can't follow inside it; the player shows the normal cursor instead
  const off = () => { star.classList.remove("on"); px = py = -99; };
  document.addEventListener("mouseout", e => { if (!e.relatedTarget || e.relatedTarget.tagName === "IFRAME") off(); });
  document.addEventListener("pointerover", e => { if (e.target.tagName === "IFRAME") off(); });
  // a player can also grow in under a still mouse (the pop-up player), where no mouse event fires at all:
  // check what's under the star whenever the page asks
  addEventListener("star-check", () => {
    const [sx, sy] = (star.style.translate || "").split(" ").map(parseFloat);
    if (star.classList.contains("on") && document.elementFromPoint(sx, sy)?.tagName === "IFRAME") off();
  });

  function tick() {
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.life -= .022; b.x += b.vx; b.y += b.vy; b.spin += .25;
      if (b.life <= 0) { bits.splice(i, 1); continue; }
      x.globalAlpha = b.life * (.55 + .45 * Math.abs(Math.sin(b.spin))); // twinkle as it fades
      const s = b.img.naturalWidth * 3;
      if (s) x.drawImage(b.img, Math.round(b.x - s / 2), Math.round(b.y - s / 2), s, s);
    }
    x.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(tick); else running = false;
  }
})();

// keep stat numbers that come from a list (e.g. client video count) up to date
document.querySelectorAll("[data-count]").forEach(async el => {
  try {
    const lists = await Promise.all(el.dataset.count.split(",").map(async u => (await fetch(u.trim(), { cache: "no-store" })).json()));
    const n = lists.flat().length;
    el.textContent = n >= 10 ? Math.floor(n / 5) * 5 + "+" : n; // round down to a safe "45+" style figure
  } catch {}
});

// count-up shared by the view and subscriber numbers. An inline number is held at its final width while it counts
// (centred), so the label and the chips beside it never move; the width is released at the end for resizes
const countUp = (el, from, to, ms, draw) => {
  cancelAnimationFrame(el.rolling);
  el.style.display = el.style.minWidth = el.style.textAlign = "";
  if (getComputedStyle(el).display === "inline") {
    draw(to);
    Object.assign(el.style, { minWidth: el.getBoundingClientRect().width + "px", display: "inline-block", textAlign: "center" });
  }
  draw(from);
  const t0 = performance.now(), f = t => {
    const k = Math.min(1, Math.max(0, (t - t0) / ms));
    if (k === 1) el.style.display = el.style.minWidth = el.style.textAlign = "";
    draw(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
    if (k < 1) el.rolling = requestAnimationFrame(f);
  };
  el.rolling = requestAnimationFrame(f);
};

// headline view numbers from stats.json (update_videos.py, refreshed every 30 min): data-key picks the figure. 3 significant
// figures rounded down (1.14M, 11.4M, 114M) so it never overstates; the big one rolls up from 0 when it first scrolls
// into view and hovering its tile shows the exact total. data-plain = just the short figure, no roll or hover.
document.querySelectorAll("[data-stat]").forEach(async el => {
  let n;
  try { n = (await (await fetch(el.dataset.stat, { cache: "no-store" })).json())[el.dataset.key]; } catch { return; }
  if (!n) return;
  const short = x => {
    const [d, u] = x >= 1e9 ? [1e9, "B"] : x >= 1e6 ? [1e6, "M"] : x >= 1e3 ? [1e3, "K"] : [1, ""], v = x / d;
    const dp = d === 1 ? 0 : v < 10 ? 2 : v < 100 ? 1 : 0, p = 10 ** dp;
    return (Math.floor(v * p) / p).toFixed(dp) + u; // toFixed keeps the trailing zero: 8.30M, not 8.3M
  };
  if ("plain" in el.dataset) return el.textContent = short(n);
  // while counting, keep the final unit and decimals (0.0M up to 11.8M), not K then M
  const [d, u] = n >= 1e9 ? [1e9, "B"] : n >= 1e6 ? [1e6, "M"] : n >= 1e3 ? [1e3, "K"] : [1, ""];
  const dp = d === 1 ? 0 : n / d < 10 ? 2 : n / d < 100 ? 1 : 0, fixed = x => (Math.floor(x / d * 10 ** dp) / 10 ** dp).toFixed(dp) + u;
  let hover = false, now = n; const tile = el.closest(".stats > div") || el.parentElement;
  const draw = x => { now = x; el.textContent = hover ? x.toLocaleString("en") : fixed(x); };
  tile.addEventListener("mouseenter", () => { hover = true; draw(now); });
  tile.addEventListener("mouseleave", () => { hover = false; draw(now); });
  tile.title = n.toLocaleString("en") + " views";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return draw(n);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    countUp(el, 0, n, 2000, draw);
  }).observe(el);
});

// a star sprite that fails to load (a dropped request) would show as a broken-image box: retry it once, then drop it
const keepStar = img => { img.onerror = () => {
  if (img.dataset.retry) return img.remove();
  img.dataset.retry = 1; setTimeout(() => img.src = img.src.split("?")[0] + "?retry", 400);
}; return img; };

// Minecraft-style night sky: pixel star sprites at random spots, spaced out so they rarely overlap,
// each twinkling on its own slow clock. Positions are in % so they survive window resizes.
(() => {
  const sky = document.createElement("div"); sky.id = "stars"; sky.setAttribute("aria-hidden", "true");
  document.body.prepend(sky);
  const base = ROOT + "assets/";
  const sprites = [["star-s", 3, 6], ["star-m", 5, 3], ["star-l", 7, 1]]; // name, pixel size, weight (small ones most common)
  const pick = () => { let r = Math.random() * 10; for (const s of sprites) if ((r -= s[2]) < 0) return s; return sprites[0]; };
  const W = innerWidth, H = innerHeight, n = Math.round(W * H / 14000), gap = 56, placed = [];
  for (let tries = 0; placed.length < n && tries < n * 30; tries++) {
    const x = Math.random() * W, y = Math.random() * H;
    if (placed.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < gap * gap)) continue; // keep stars apart
    placed.push({ x, y });
    const [name, px] = pick(), img = keepStar(new Image());
    img.src = base + name + ".png"; img.alt = "";
    img.width = img.height = px * 3; // 3x nearest-neighbour
    img.style.cssText = `left:${x / W * 100}%;top:${y / H * 100}%;--o:${(.5 + Math.random() * .5).toFixed(2)};--d:${(2.5 + Math.random() * 4).toFixed(1)}s;--delay:-${(Math.random() * 6).toFixed(1)}s`;
    sky.append(img);
  }
})();

// Discord bar: a few of the page's twinkling stars, gold, scattered behind the text
document.querySelectorAll(".discord.galaxi").forEach(bar => {
  const base = ROOT + "assets/discord/";
  const sky = document.createElement("span"); sky.className = "gx-sky"; sky.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 9; i++) {
    const [name, px] = [["star-s", 3], ["star-s", 3], ["star-m", 5], ["star-l", 7]][i % 4], img = keepStar(new Image());
    img.src = base + name + "-gold.png"; img.alt = ""; img.width = img.height = px * 3;
    img.style.cssText = `left:${(i + .2 + Math.random() * .6) / 9 * 100}%;top:${10 + Math.random() * 70}%;--o:${(.45 + Math.random() * .4).toFixed(2)};--d:${(2.5 + Math.random() * 4).toFixed(1)}s;--delay:-${(Math.random() * 6).toFixed(1)}s`;
    sky.append(img);
  }
  bar.prepend(sky);
});

// glass cards: a soft light follows the mouse across the card
document.querySelectorAll(".glass").forEach(card => card.addEventListener("pointermove", e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", e.clientX - r.left + "px"); card.style.setProperty("--my", e.clientY - r.top + "px");
}));

// brand logos: once they don't fit the card, duplicate the row and loop it as a carousel
document.querySelectorAll(".brand-row").forEach(row => {
  if (row.scrollWidth <= row.parentElement.clientWidth) return;
  row.append(...[...row.children].map(li => Object.assign(li.cloneNode(true), { ariaHidden: "true" })));
  row.querySelectorAll("[aria-hidden] a").forEach(a => a.tabIndex = -1); // hidden copies: out of the tab order too
  row.classList.add("scroll");
});

// creator pfps: tooltip + label from the link's @ and data-subs, size by audience (1x, 1.2x at 100K+, 1.5x at 1M+)
document.querySelectorAll(".creators li[data-subs]").forEach(li => {
  const a = li.querySelector("a"), subs = +li.dataset.subs, at = "@" + a.href.split("@").pop().replace(/\/.*/, "");
  const n = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(subs) + " subscribers";
  li.style.setProperty("--s", subs >= 1e6 ? 1.5 : subs >= 1e5 ? 1.2 : 1);
  a.setAttribute("aria-label", `${at}${li.hasAttribute("data-verified") ? " (verified)" : ""}, ${n}`);
  a.insertAdjacentHTML("beforeend", `<span class="tip">${at}<small>${n}</small></span>`);
  if (li.hasAttribute("data-verified")) a.insertAdjacentHTML("beforeend", '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1d9bf0"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
});

// creator cloud: rows alternate long/short (honeycomb feel), every pfp the same gap apart, each row centred
const scatter = ul => {
  const items = [...ul.children], W = ul.clientWidth, gap = 16;
  const ws = items.map(li => li.offsetWidth), hs = items.map(li => li.offsetHeight), maxH = Math.max(...hs);
  const avg = ws.reduce((a, b) => a + b, 0) / ws.length, cols = Math.max(2, Math.floor((W + gap) / (avg + gap)));
  let i = 0, r = 0, y = 34;
  while (i < items.length) {
    let per = Math.min(cols - (r % 2), items.length - i);
    while (per > 1 && ws.slice(i, i + per).reduce((a, b) => a + b, 0) + gap * (per - 1) > W) per--; // big pfps: fit the row
    const row = items.slice(i, i + per), rowW = ws.slice(i, i + per).reduce((a, b) => a + b, 0) + gap * (per - 1);
    let x = (W - rowW) / 2;
    row.forEach((li, c) => { li.style.animationDelay = -((i + c) * .9 % 4) + "s"; li.style.left = x + "px"; li.style.top = y + (maxH - hs[i + c]) / 2 + "px"; x += ws[i + c] + gap; });
    i += per; r++; y += maxH + gap * .75;
  }
  ul.style.height = y - gap * .75 + 4 + "px";
};
document.querySelectorAll(".creators").forEach(ul => {
  if (!ul.children.length) return;
  scatter(ul); addEventListener("resize", () => scatter(ul));
});

// live subscriber count (socialcounts.org estimate, no key needed). Rolls up from 0 the first time it's on screen,
// towards the number written in the page until the estimate arrives, then polls every 15s and only ever rolls UP while
// you watch. Coming back to the tab (or reloading) shows the accurate number even if it dropped. If the API is down the
// static "35K+" stays.
document.querySelectorAll("[data-live]").forEach(el => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const written = el.textContent, base = parseFloat(written) * (/M/.test(written) ? 1e6 : /K/.test(written) ? 1e3 : 1);
  // 32.0K / 322K / 3.2M / 32M (one decimal under 100K and under 10M), rounded down so it never overstates; hovering shows the exact estimate
  const fixed = n => {
    const [d, u] = n >= 1e6 ? [1e6, "M"] : n >= 1e3 ? [1e3, "K"] : [1, ""], dp = d > 1 && n / d < (u === "M" ? 10 : 100) ? 1 : 0;
    return x => (Math.floor(x / d * 10 ** dp) / 10 ** dp).toFixed(dp) + u;
  };
  let shown = 0, goal = 0, live = 0, seen = false, hover = false;
  const text = (n, short) => hover ? n.toLocaleString("en") : short(n);
  const hovering = on => { hover = on; if (live) el.textContent = text(shown, fixed(goal)); };
  el.parentElement.addEventListener("mouseenter", () => hovering(true));
  el.parentElement.addEventListener("mouseleave", () => hovering(false));
  const go = (to, ms) => {
    const short = fixed(goal = to);
    const draw = x => { shown = x; el.textContent = !live && x === to ? written : text(x, short); };
    if (calm) { cancelAnimationFrame(el.rolling); return draw(to); }
    countUp(el, shown, to, ms, draw);
  };
  const update = async accurate => {
    try {
      const r = await fetch(`https://api.socialcounts.org/youtube-live-subscriber-count/${el.dataset.live}`);
      const n = (await r.json()).counters.estimation.subscriberCount;
      if (!(n > 0)) return;
      const first = !live; live = n;
      if (seen && (first || n > goal || (accurate && n !== goal))) go(n, 1200);
    } catch {}
  };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { seen = true; o.disconnect(); if (!calm || live) go(live || base, 2000); } }).observe(el);
  update(true);
  setInterval(() => { if (!document.hidden) update(false); }, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) update(true); });
});

// fanart: one group per artist, platform icon + @handle as the credit (Discord has no public profile URL by name, so no link)
(async () => {
  const box = document.getElementById("artists");
  if (!box) return;
  const urls = { x: "https://x.com/", instagram: "https://www.instagram.com/", tiktok: "https://www.tiktok.com/@", youtube: "https://www.youtube.com/@" };
  let artists = [];
  try { artists = await (await fetch(box.dataset.src, { cache: "no-store" })).json(); } catch { return; }
  for (const a of artists) {
    const group = document.createElement("div"); group.className = "artist";
    const h = document.createElement("h3");
    h.setAttribute("aria-level", "2"); // directly under the page h1
    const credit = document.createElement(urls[a.platform] ? "a" : "span");
    if (urls[a.platform]) { credit.href = urls[a.platform] + a.handle; credit.target = "_blank"; credit.rel = "noopener"; }
    if (document.getElementById("i-" + a.platform)) credit.innerHTML = `<svg aria-hidden="true"><use href="#i-${a.platform}"/></svg>`;
    credit.append("@" + a.handle);
    credit.title = a.platform[0].toUpperCase() + a.platform.slice(1);
    h.append(credit);
    // favourites first; pieces are dealt across the columns left to right so "first" means the top row
    const starred = a.starred || [];
    const wall = document.createElement("div"); wall.className = "fanart";
    wall.pieces = [...starred, ...a.images.filter(s => !starred.includes(s))].map(src => {
      const link = document.createElement("a"), img = document.createElement("img");
      img.decoding = "async";
      link.href = "../" + src;
      img.onerror = () => { img.onerror = null; img.src = link.href; }; // no thumbnail yet (brand new art): the full picture
      img.src = "../" + src.replace("assets/fanart/", "assets/fanart-thumbs/") + ".webp"; img.loading = "lazy"; img.alt = `Fanart by @${a.handle}`;
      img.onload = () => { if (img.naturalWidth < 400) img.classList.add("tiny"); }; // small pixel art: keep pixels sharp when scaled up
      if (starred.includes(src)) link.className = "starred";
      link.append(img); return link;
    });
    wall.append(...wall.pieces); // in the page before deal() measures it (the gallery card stays hidden until it holds art)
    group.append(h, wall);
    // artists with a single piece share a row, up to 3 side by side; 2+ pieces get their own row
    if (a.images.length < 2) {
      let row = box.lastElementChild;
      if (!row?.classList.contains("artist-row") || row.children.length === 3) { row = document.createElement("div"); row.className = "artist-row"; box.append(row); }
      row.append(group);
    } else box.append(group);
  }

  const deal = () => box.querySelectorAll(".fanart").forEach(wall => {
    const n = Math.max(1, Math.min(3, Math.floor((wall.clientWidth + 12) / 212))); // up to 3 columns, each at least 200px
    if (wall.n === n) return;
    wall.n = n;
    const cols = Array.from({ length: n }, () => { const c = document.createElement("div"); c.className = "col"; return c; });
    wall.pieces.forEach((p, i) => cols[i % n].append(p));
    wall.replaceChildren(...cols);
  });
  deal(); addEventListener("resize", deal);

  // viewer: the thumbnail glides to the centre (FLIP), page dims + blurs; outside click, the X, Esc or a double-click on the art glides it back
  const lb = document.getElementById("lightbox"), frame = lb.querySelector(".lb-frame"), big = lb.querySelector("img");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let thumb = null;
  const topLayer = () => ["cursor", "fx"].map(id => document.getElementById(id)).filter(Boolean); // the modal sits in the top layer, so these move inside it while open
  const flip = () => { // transform that puts the big image exactly over the thumbnail
    const a = thumb.getBoundingClientRect(), b = frame.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width})`;
  };
  const ease = { duration: still ? 0 : 380, easing: "cubic-bezier(.2, .8, .2, 1)" };
  box.addEventListener("click", async e => {
    const link = e.target.closest(".fanart a");
    if (!link) return;
    e.preventDefault();
    if (lb.open) return;
    const t = thumb = link.querySelector("img");
    big.src = link.href; big.alt = thumb.alt; big.classList.toggle("tiny", thumb.classList.contains("tiny"));
    lb.querySelector(".lb-fav").hidden = !link.classList.contains("starred");
    await big.decode().catch(() => {});
    if (thumb !== t || lb.open) return; // clicked another piece while this one was loading
    lb.classList.add("dim"); lb.showModal();
    lb.append(...topLayer()); // star cursor + its sparkle trail ride above the blur
    lb.offsetWidth; lb.classList.remove("dim"); // fade the dim + blur in
    frame.animate([{ transform: flip() }, { transform: "none" }], ease);
    thumb.style.visibility = "hidden"; // it looks like the thumbnail itself lifted off the grid
  });
  const close = () => {
    if (!lb.open || lb.classList.contains("dim")) return;
    lb.classList.add("dim");
    frame.animate([{ transform: "none" }, { transform: flip() }], { ...ease, fill: "forwards" });
    const t = thumb;
    setTimeout(() => { lb.close(); document.body.append(...topLayer()); frame.getAnimations().forEach(a => a.cancel()); t.style.visibility = ""; }, ease.duration); // a timer, not .finished: paused/background tabs never finish animations
  };
  lb.addEventListener("click", e => { if (e.target !== big) close(); }); // backdrop or X
  big.addEventListener("dblclick", close); // double-click the art itself
  lb.addEventListener("cancel", e => { e.preventDefault(); close(); }); // Esc
})();

// easter egg: mine the pfp like a Minecraft block for an Undertale-style boss fight. Each click cracks it one stage, holding
// mines it continuously (~1.2s, like stone with a wooden pickaxe); after 10 stages it breaks with block particles and the fight
// opens. Stop for 1.5s and the cracks heal. Cracks + stone sounds: Minecraft 1.21.1 (assets via mcasset.cloud) in assets/egg/mc/.
// The fight code (assets/egg/) only downloads when it's triggered. Content lives in assets/egg/boss.js, its lines in assets/egg/dialogue.js.
(() => {
  const base = ROOT;
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + src + BUILD; s.onload = ok; s.onerror = no; document.head.append(s); });
  const MC = base + "assets/egg/mc/", STAGES = 10, HOLD = 120; // ms per stage while holding
  const img = src => Object.assign(new Image(), { src });
  let cracks = null; // loaded on the first hit
  // Minecraft's sounds: hitting = the block's step sound at 1/4 volume, half pitch, every 4 ticks; breaking = its dig sound at pitch .8.
  // Played through Web Audio from buffers decoded ahead of time: a new Audio() per hit had to fetch + decode first (late, or silent
  // on a slow connection), iOS ignores an <audio>'s volume, and iOS refuses to start one outside a tap (held mining runs from rAF)
  const AC = window.AudioContext || window.webkitAudioContext, ac = AC && new AC(), buffers = {};
  const preload = () => { if (!ac) return;
    for (const [name, n] of [["step_stone", 6], ["dig_stone", 4]]) for (let i = 1; i <= n; i++) { const url = MC + name + i + ".mp3"; if (buffers[url]) continue;
      buffers[url] = fetch(url).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(buf => buffers[url] = buf).catch(() => delete buffers[url]); } };
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(preload); // 10 small files, ready before anyone starts mining
  const unlock = () => { if (!ac || ac.state === "running") return; ac.resume(); try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(); } catch {} }; // iOS: audio starts inside a tap
  const sound = (name, n, volume, rate) => { const buf = buffers[MC + name + (1 + Math.floor(Math.random() * n)) + ".mp3"]; if (!(buf instanceof AudioBuffer)) return;
    try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = volume; s.connect(g).connect(ac.destination); s.start(); } catch {} };

  document.querySelectorAll(".avatar").forEach(av => {
    const original = av.src, S = 512; // cracked copies are drawn at 512px (crisp at 280px on 2x screens)
    const clean = img(original); // always crack / sample the clean picture, never the last cracked copy
    let progress = 0, holding = false, last = 0, lastSound = 0, lastBit = 0, idle, texture, busy = false, shown = -1;
    av.draggable = false; av.style.webkitTouchCallout = "none"; av.style.touchAction = "none"; av.style.userSelect = "none";
    // the pfp shrunk to a 16x16 "block texture", for the particles (like a Minecraft block's own texture)
    const tex = () => { if (texture) return texture; const c = document.createElement("canvas"); c.width = c.height = 16;
      const x = c.getContext("2d"); x.drawImage(clean, 0, 0, 16, 16); return texture = c; };
    // Minecraft draws the crack texture over the block as dst * src * 2 (dark lines darken, light ones brighten a little)
    const show = stage => {
      if (stage < 0) { av.src = original; return; }
      const crack = cracks[stage]; if (!crack.complete || !clean.complete) return;
      const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d");
      x.drawImage(clean, 0, 0, S, S); const d = x.getImageData(0, 0, S, S);
      const k = document.createElement("canvas"); k.width = k.height = 16; const kx = k.getContext("2d"); kx.drawImage(crack, 0, 0); const m = kx.getImageData(0, 0, 16, 16).data;
      for (let y = 0; y < S; y++) for (let x2 = 0; x2 < S; x2++) {
        const t = (Math.floor(y * 16 / S) * 16 + Math.floor(x2 * 16 / S)) * 4; if (m[t + 3] < 128) continue; // transparent: no crack here
        const i = (y * S + x2) * 4, f = m[t] / 255 * 2;
        d.data[i] = Math.min(255, d.data[i] * f); d.data[i + 1] = Math.min(255, d.data[i + 1] * f); d.data[i + 2] = Math.min(255, d.data[i + 2] * f);
      }
      x.putImageData(d, 0, 0); av.src = c.toDataURL();
    };
    const setProgress = p => { progress = p; const st = Math.min(STAGES - 1, Math.floor(progress) - 1); if (st !== shown) { shown = st; show(st); } };
    const heal = () => { holding = false; setProgress(0); };
    const hit = bits => { // the hit sound every 4 ticks, 1 particle a tick while mining (a click gets a few at once)
      const now = performance.now();
      if (now - lastSound >= 200) { lastSound = now; sound("step_stone", 6, .25, .5); }
      if (bits || now - lastBit >= 50) { lastBit = now; particles(av, tex(), bits || 1, false); }
    };
    const breakIt = async () => {
      busy = true; holding = false; sound("dig_stone", 4, 1, .8);
      particles(av, tex(), 64, true); av.style.visibility = "hidden"; show(-1); shown = -1; progress = 0;
      try { if (!window.startBattle) { await load("assets/egg/dialogue.js"); await load("assets/egg/boss.js"); await load("assets/egg/battle.js"); await Promise.all((window.GALAXI_BOSS.eventFiles || []).map(n => load(`assets/egg/events/${n}.js`).catch(() => {}))); } } catch { av.style.visibility = ""; busy = false; return; } // events: a missing one just never happens
      setTimeout(() => { av.style.visibility = ""; busy = false; try { window.startBattle(window.GALAXI_BOSS, base); } catch {} }, 650); // let the particles fly first
    };
    const tick = now => {
      if (!holding) return;
      const dt = Math.min(50, now - last); last = now;
      if (progress < STAGES) { setProgress(progress + dt / HOLD); hit(); }
      if (progress >= STAGES) return breakIt();
      requestAnimationFrame(tick);
    };
    av.addEventListener("pointerdown", e => {
      if (busy || e.button > 0) return; e.preventDefault(); unlock(); preload();
      if (!cracks) cracks = Array.from({ length: STAGES }, (_, i) => img(`${MC}destroy_stage_${i}.png`));
      clearTimeout(idle); try { av.setPointerCapture(e.pointerId); } catch {}
      lastSound = 0; setProgress(Math.floor(progress) + 1); hit(3); // a click is worth one whole stage
      if (progress >= STAGES) return breakIt();
      holding = true; last = performance.now(); requestAnimationFrame(tick);
    });
    const release = () => { holding = false; clearTimeout(idle); idle = setTimeout(heal, 1500); };
    av.addEventListener("pointerup", release); av.addEventListener("pointercancel", release); av.addEventListener("lostpointercapture", release);
    av.addEventListener("contextmenu", e => e.preventDefault());
  });

  // Minecraft's block particles (TerrainParticle): each shows a random 4x4-texel chunk of the block's 16x16 texture, falls with
  // gravity .04 blocks/tick², drag .98 per tick, lives 4 / (random * .9 + .1) ticks. A hit spawns a few at the face; breaking
  // spawns a 4x4x4 grid of 64 that pop outward from the middle. 1 block = the pfp's size on screen, 1 tick = 50ms.
  let cv, ctx, live = [];
  function particles(av, tex, n, burst) {
    const r = av.getBoundingClientRect(), B = r.width;
    if (!cv) { cv = Object.assign(document.createElement("canvas"), { className: "mc-particles" });
      Object.assign(cv.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 2147483646 });
      document.body.append(cv); ctx = cv.getContext("2d"); }
    for (let i = 0; i < n; i++) {
      let x, y, vx, vy;
      if (burst) { const gx = (i % 4 + .5) / 4, gy = (Math.floor(i / 4) % 4 + .5) / 4; x = gx; y = gy; // grid over the block
        vx = (gx - .5) * .3 + (Math.random() - .5) * .08; vy = (gy - .5) * .3 - Math.random() * .12; }
      else { x = Math.random(); y = Math.random(); vx = (Math.random() - .5) * .08; vy = -Math.random() * .06; }
      live.push({ x: r.left + x * B, y: r.top + y * B, vx: vx * B, vy: vy * B, B, u: Math.floor(Math.random() * 13), v: Math.floor(Math.random() * 13),
        size: Math.round(B * (.1 + Math.random() * .1)), life: 4 / (Math.random() * .9 + .1) * 50, age: 0, tex });
    }
    if (live.length === n) { let last = performance.now(); requestAnimationFrame(function step(now) {
      const dt = Math.min(50, now - last) / 50; last = now; // in ticks
      const dpr = devicePixelRatio || 1; if (cv.width !== innerWidth * dpr) { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.imageSmoothingEnabled = false;
      live = live.filter(p => (p.age += dt * 50) < p.life);
      for (const p of live) { p.vy += .04 * p.B * dt; p.vx *= .98 ** dt; p.vy *= .98 ** dt; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.drawImage(p.tex, p.u, p.v, 4, 4, Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size); }
      if (live.length) requestAnimationFrame(step); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    }); }
  }
})();

// galaxy ring: pixel stars orbit the home avatar like the ring around the Discord mascot, passing behind it and back in front:
// the night sky's own star sprites, twinkling, in a faint trail of dust in the site's blues.
// Two low-res canvases (one each side of the avatar) scaled up 3x (2x on phones). Clicks pass through; stops off screen; off for reduced motion.
(() => {
  const box = document.querySelector(".orbit");
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let PX = 3; const TILT = -.32, COLORS = ["#2ec5f5", "#1a8fe0", "#8fe3ff", "#8fe3ff", "#f2f8ff"];
  const layers = ["back", "front"].map(n => { const c = document.createElement("canvas"); c.className = "ring " + n; c.setAttribute("aria-hidden", "true"); box.append(c); return c; });
  const rand = (a, b) => a + Math.random() * (b - a);
  const dust = Array.from({ length: 130 }, () => ({ a: rand(0, 6.283), r: rand(.86, 1.08), v: rand(.32, .42), c: COLORS[Math.random() * COLORS.length | 0], o: rand(.18, .5) }));
  const sprites = ["star-s", "star-m", "star-l"].map(n => Object.assign(new Image(), { src: ROOT + "assets/" + n + ".png" }));
  const stars = [2, 1, 0, 1, 2, 0, 1, 1, 2, 0, 1, 0].map((k, i, all) => ({ a: (i + rand(-.3, .3)) / all.length * 6.283, r: rand(.92, 1.04), v: .37, o: 1, img: sprites[k], t: rand(0, 6.283) }));
  let raf = 0, last = 0, born = 0, W, H;
  const size = () => { PX = box.offsetWidth <= 120 ? 2 : 3; W = Math.round(box.offsetWidth * 1.7 / PX); H = Math.round(box.offsetHeight * 1.3 / PX);
    layers.forEach(c => { c.width = W; c.height = H; c.style.width = W * PX + "px"; c.style.height = H * PX + "px"; }); };
  const draw = now => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; born ||= now;
    const grow = 1 - (1 - Math.min(1, (now - born) / 1400)) ** 3; // on load the ring opens out from behind the avatar
    const ctx = layers.map(c => { const x = c.getContext("2d"); x.clearRect(0, 0, W, H); return x; });
    const half = box.offsetWidth / PX / 2, R = half * 1.36 * grow, cos = Math.cos(TILT), sin = Math.sin(TILT);
    for (const p of [...dust, ...stars]) {
      p.a += p.v * dt * (1 + (1 - grow) * 6);
      const ex = Math.cos(p.a) * R * p.r, ey = Math.sin(p.a) * R * .4 * p.r, near = Math.sin(p.a);
      const x = Math.round(W / 2 + ex * cos - ey * sin), y = Math.round(H / 2 + ex * sin + ey * cos), g = ctx[near > 0 ? 1 : 0];
      // over the avatar the ring fades to 30%, easing in from the avatar's edge, so it never hides the face
      const inside = Math.max(0, Math.min(1, (half - Math.max(Math.abs(x - W / 2), Math.abs(y - H / 2))) / (half * .35)));
      g.globalAlpha = p.o * (.75 + near * .25) * (near > 0 ? 1 - .7 * inside : 1);
      if (!p.img) { g.fillStyle = p.c; g.fillRect(x, y, 1, 1); continue; }
      if (!p.img.naturalWidth) continue; // not loaded (yet)
      g.globalAlpha *= .8 + Math.round(Math.sin(now / 700 + p.t) * 2) / 2 * .2; // stepped twinkle, like the sky
      g.drawImage(p.img, x - (p.img.width >> 1), y - (p.img.height >> 1));
    }
  };
  size(); addEventListener("resize", size);
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(draw); } }).observe(box);
})();
