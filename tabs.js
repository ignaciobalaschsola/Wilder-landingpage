// Enhance the five static examples with one persistent, keyboard-operable phone tab bar.
(() => {
  const frame = document.querySelector("#how .app-frame");
  if (!frame) return;
  const row = frame.querySelector(".tabs-row");
  const panels = Array.from(row.children);
  const picker = document.createElement("div");
  picker.className = "app-selector";
  picker.setAttribute("role", "tablist");
  picker.setAttribute("aria-label", "App preview screens");
  row.setAttribute("role", "presentation");

  const buttons = panels.map((panel) => {
    const label = panel.querySelector("h3").textContent;
    const key = label.toLowerCase();
    const button = document.createElement("button");
    button.type = "button";
    button.id = "app-tab-" + key;
    button.textContent = label;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "app-screen-" + key);
    panel.id = "app-screen-" + key;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    panel.tabIndex = 0;
    picker.append(button);
    return button;
  });

  function select(index) {
    buttons.forEach((button, i) => {
      const active = i === index;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", (event) => {
      let next;
      switch (event.key) {
        case "ArrowLeft": next = (index + buttons.length - 1) % buttons.length; break;
        case "ArrowRight": next = (index + 1) % buttons.length; break;
        case "Home": next = 0; break;
        case "End": next = buttons.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      buttons[next].focus({ preventScroll: true });
    });
  });
  select(0);
  frame.prepend(picker);
  frame.classList.add("interactive");
})();
