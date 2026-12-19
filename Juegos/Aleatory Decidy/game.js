(() => {
  "use strict";

  if (window.GameI18n) GameI18n.init("aleatory-decidy");

  const COUNT = 100;
  const values = Array(COUNT).fill(0);
  const host = document.getElementById("histogram");

  function maxValue() {
    return Math.max(1, ...values);
  }

  function render() {
    const max = maxValue();
    host.innerHTML = "";
    for (let i = 0; i < COUNT; i += 1) {
      const n = i + 1;
      const col = document.createElement("div");
      col.className = "col";
      col.dataset.n = String(n);

      const slot = document.createElement("div");
      slot.className = "bar-slot";
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = Math.max(2, (values[i] / max) * 280) + "px";
      slot.appendChild(bar);

      const value = document.createElement("div");
      value.className = "value";
      value.textContent = String(values[i]);

      const num = document.createElement("div");
      num.className = "num";
      num.textContent = String(n);

      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "plus";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Sumar 1 a " + n);
      plus.addEventListener("click", () => {
        values[i] += 1;
        render();
      });

      col.append(slot, value, num, plus);
      host.appendChild(col);
    }
  }

  function reset() {
    for (let i = 0; i < COUNT; i += 1) values[i] = 0;
  }

  window.addEventListener("pagehide", reset);
  window.addEventListener("beforeunload", reset);
  const back = document.getElementById("btnBackToAdmin");
  if (back) {
    back.addEventListener("click", reset);
  }

  render();
})();
