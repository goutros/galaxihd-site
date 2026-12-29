// Visitor stats, sent to GoatCounter: page views, clicks on the links that matter, video plays and how boss fights end. No cookies, nothing that identifies a person.
// CODE is the GoatCounter account name: the numbers are at galaxihd.goatcounter.com. Anywhere but galaxihd.com it only prints to the console.
(() => {
  const CODE = "galaxihd";
  const OFF = "skipgc"; // the same opt-out flag GoatCounter's own script uses; only written when a visitor opts out
  const live = location.hostname === "galaxihd.com";
  const optedOut = () => { try { return localStorage.getItem(OFF) === "t"; } catch { return false; } };
  const browserSaysNo = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";

  // only the tags from my own bio links are kept, never the rest of the address
  const tags = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => ["utm_source", "utm_campaign", "ref"].includes(k)));

  function count(path, title, event) {
    if (optedOut() || browserSaysNo || navigator.webdriver) return;
    const q = new URLSearchParams({ p: path, t: title, s: screen.width, b: 0, rnd: Math.random().toString(36).slice(2, 7) });
    if (event) q.set("e", "true");
    else {
      if (document.referrer && new URL(document.referrer).host !== location.host) q.set("r", document.referrer);
      if (tags.size) q.set("q", "?" + tags);
    }
    if (!live) return console.info("stats:", q.toString());
    if (CODE) navigator.sendBeacon(`https://${CODE}.goatcounter.com/count?${q}`);
  }

  count(location.pathname, document.title);
  window.stat = (name, title) => count(name, title, true); // for site.js (video plays) and the boss fight

  const NAMES = { "youtube.com": "youtube", "discord.gg": "discord", "x.com": "x", "instagram.com": "instagram", "tiktok.com": "tiktok", "throne.com": "throne", "shockbyte.com": "sponsor-shockbyte", "curseforge.com": "curseforge" };
  function nameOf(a) {
    const u = new URL(a.href);
    if (u.protocol === "mailto:") return "email-" + (u.searchParams.get("subject") || "general").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (!u.protocol.startsWith("http") || u.host === location.host) return "";
    const host = u.hostname.replace(/^www\./, "");
    return NAMES[host] || "link-" + host;
  }
  const clicked = e => {
    if (e.type === "auxclick" && e.button !== 1) return; // middle click opens a link too, right click doesn't
    const a = e.target.closest?.("a[href]"), name = a && nameOf(a);
    if (name) count("click-" + name, "Clicked: " + name, true);
  };
  addEventListener("click", clicked, true);
  addEventListener("auxclick", clicked, true);

  // the opt-out button on the privacy page
  const btn = document.getElementById("stats-toggle"), say = document.getElementById("stats-state");
  if (!btn) return;
  const show = () => {
    btn.hidden = browserSaysNo;
    btn.textContent = optedOut() ? "Count my visits again" : "Don't count my visits";
    say.textContent = browserSaysNo ? "Your browser asks sites not to track you, so your visits aren't counted." : optedOut() ? "Your visits aren't counted in this browser." : "Your visits are counted.";
  };
  btn.onclick = () => {
    try { optedOut() ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, "t"); show(); }
    catch { say.textContent = "Your browser blocked saving this choice."; }
  };
  show();
})();
