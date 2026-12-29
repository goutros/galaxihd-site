// Terms & Conditions dialog (moved out of the page so the CSP can block all inline script)
{
  const layer = () => ["cursor", "fx"].map(id => document.getElementById(id)).filter(Boolean); // a modal sits in the top layer, so the star cursor + sparkles ride inside it while open
  const t = document.getElementById("terms"), openTerms = () => { t.showModal(); t.append(...layer()); };
  document.querySelectorAll("[data-terms]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openTerms(); }));
  if (location.hash === "#terms") addEventListener("load", openTerms); // a link straight to them, from the privacy page or an email
  t.addEventListener("close", () => document.body.append(...layer()));
  const ok = t.querySelector("button"), agree = t.querySelector("[name=agree]");
  agree.addEventListener("change", () => ok.disabled = !agree.checked); // can't close until they tick it (stays ticked for the visit)
  t.addEventListener("cancel", e => { if (!agree.checked) e.preventDefault(); }); // Esc
  t.addEventListener("click", e => { if (e.target === t && agree.checked) t.close(); });
}
