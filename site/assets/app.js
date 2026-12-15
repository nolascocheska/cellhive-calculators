/* Binds a calculator form to CellhiveCalcs.compute: live results, remembered inputs, currency symbol. */
(function () {
  "use strict";
  const CUR_KEY = "cellhive-currency";
  const getCur = () => localStorage.getItem(CUR_KEY) || "$";

  function fmt(v, kind) {
    if (v === null || v === undefined || !isFinite(v)) return "—";
    const cur = getCur();
    const neg = v < 0 ? "-" : "";
    const a = Math.abs(v);
    switch (kind) {
      case "money": return neg + cur + a.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case "money0": return neg + cur + Math.round(a).toLocaleString();
      case "money3": return neg + cur + a.toFixed(3);
      case "pct": return (v * 100).toFixed(1) + "%";
      case "pct0": return Math.round(v * 100) + "%";
      case "num0": return Math.round(v).toLocaleString();
      case "num1": return v.toFixed(1);
      default: return String(v);
    }
  }

  function bind(section) {
    const id = section.dataset.calc;
    const inputs = Array.from(section.querySelectorAll("input[name]"));
    const store = "cellhive-calc-" + id;
    try {
      const saved = JSON.parse(localStorage.getItem(store) || "{}");
      inputs.forEach((el) => { if (saved[el.name] !== undefined) el.value = saved[el.name]; });
    } catch (e) { /* ignore bad storage */ }

    function run() {
      const vals = {};
      inputs.forEach((el) => { vals[el.name] = el.value === "" ? 0 : Number(el.value); });
      const out = window.CellhiveCalcs.compute(id, vals);
      section.querySelectorAll("[data-out]").forEach((el) => { el.textContent = fmt(out[el.dataset.out], el.dataset.fmt); });
      section.querySelectorAll(".cur").forEach((el) => { el.textContent = getCur(); });
      try { localStorage.setItem(store, JSON.stringify(Object.fromEntries(inputs.map((el) => [el.name, el.value])))); } catch (e) { /* private mode */ }
    }

    inputs.forEach((el) => el.addEventListener("input", run));
    const reset = section.querySelector("[data-reset]");
    if (reset) reset.addEventListener("click", (e) => {
      e.preventDefault();
      inputs.forEach((el) => { el.value = el.dataset.default; });
      run();
    });
    run();
    return run;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const runs = Array.from(document.querySelectorAll("section.calc[data-calc]")).map(bind);
    const sel = document.getElementById("currency");
    if (sel) {
      sel.value = getCur();
      sel.addEventListener("change", () => { localStorage.setItem(CUR_KEY, sel.value); runs.forEach((r) => r()); });
    }
  });
})();
