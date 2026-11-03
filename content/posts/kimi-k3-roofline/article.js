// context toggle: show each context-dependent chart at the selected context
for (const btn of document.querySelectorAll(".ctx-toggle button"))
  btn.addEventListener("click", () => {
    for (const b of document.querySelectorAll(".ctx-toggle button")) b.classList.toggle("on", b === btn);
    for (const f of document.querySelectorAll(".ctx-fig")) f.hidden = f.dataset.ctx !== btn.dataset.ctx;
  });
// ranking chart: hover tooltip and filters (FSDP rows follow the family filter only)
const tip = document.createElement("div");
tip.id = "rk-tip"; tip.hidden = true; document.body.append(tip);
for (const row of document.querySelectorAll(".rk-row[data-tip]")) {
  const show = e => {
    tip.innerHTML = row.dataset.tip; tip.hidden = false;
    const r = row.getBoundingClientRect(), x = e && e.clientX ? e.clientX : r.left + r.width / 2;
    const left = Math.min(x + 16, window.innerWidth - tip.offsetWidth - 8);
    const top = r.bottom + 6 + tip.offsetHeight > window.innerHeight ? r.top - tip.offsetHeight - 6 : r.bottom + 6;
    tip.style.left = left + "px"; tip.style.top = top + "px";
  };
  row.addEventListener("mousemove", show); row.addEventListener("focus", () => show());
  row.addEventListener("mouseleave", () => tip.hidden = true); row.addEventListener("blur", () => tip.hidden = true);
}
// sort ascending, the biggest last; both contexts' charts follow the same choice
for (const btn of document.querySelectorAll(".rk-sort"))
  btn.addEventListener("click", () => {
    const key = btn.dataset.sort;
    for (const b of document.querySelectorAll(".rk-sort")) b.classList.toggle("on", b.dataset.sort === key);
    for (const box of document.querySelectorAll(".rk-rows")) {
      const rows = [...box.children];
      rows.sort((a, b) => (parseFloat(a.dataset[key]) - parseFloat(b.dataset[key]))
                          || parseFloat(a.dataset.step) - parseFloat(b.dataset.step));
      for (const r of rows) box.append(r);
    }
  });
const rkOn = (key, val) => document.querySelector(`.rk-chip[data-key="${key}"][data-val="${val}"]`).classList.contains("on");
for (const chip of document.querySelectorAll(".rk-chip"))
  chip.addEventListener("click", () => {
    const on = !chip.classList.contains("on");
    for (const c of document.querySelectorAll(`.rk-chip[data-key="${chip.dataset.key}"][data-val="${chip.dataset.val}"]`)) {
      c.classList.toggle("on", on); c.setAttribute("aria-pressed", on);
    }
    for (const row of document.querySelectorAll(".rk-row[data-fam]"))
      row.hidden = !rkOn("fam", row.dataset.fam) ||
        (row.dataset.fam !== "1" && !rkOn("v", row.dataset.v));
  });
