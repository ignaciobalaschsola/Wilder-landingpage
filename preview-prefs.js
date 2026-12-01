// The sample's inputs live in the page so visiting another phone tab preserves each choice.
(() => {
  const phone = document.querySelector("[data-demo-prefs]");
  if (!phone) return;

  const tabs = phone.querySelector(".prefs-tabs");
  const body = phone.querySelector(".prefs-body");
  const sections = Array.from(body.querySelectorAll("[data-prefs-section]"));
  const kinds = phone.querySelectorAll("[data-kind]");
  const budgetKind = phone.querySelector("[data-budget-kind]");
  const budgetAmount = phone.querySelector("[data-budget-amount]");
  const budgetFeedback = phone.querySelector("[data-budget-feedback]");
  const budgets = new Map();
  const choices = [
    ["neutral", "No preference"],
    ["like", "I’d like this"],
    ["skip", "Not for me"]
  ];

  for (const kind of kinds) {
    const { dataset } = kind;
    const title = kind.querySelector("b");
    const status = kind.querySelector("small");
    const field = document.createElement("select");
    title.id = "prefs-kind-" + dataset.kind;
    field.setAttribute("aria-labelledby", title.id);
    for (const [value, label] of choices) field.add(new Option(label, value));
    field.value = dataset.choice || "neutral";
    field.addEventListener("change", () => {
      dataset.choice = field.value;
      status.textContent = field.selectedOptions[0].textContent;
    });
    kind.append(field);

    budgetKind.add(new Option(title.textContent, dataset.kind));
    if (dataset.budget) budgets.set(dataset.kind, dataset.budget);
  }

  function showAmount() {
    budgetAmount.value = budgets.get(budgetKind.value) || "";
    budgetFeedback.textContent = "";
    budgetAmount.removeAttribute("aria-invalid");
  }

  budgetKind.addEventListener("change", showAmount);
  budgetAmount.addEventListener("input", () => {
    const valid = budgetAmount.validity.valid;
    budgetAmount.setAttribute("aria-invalid", String(!valid));
    budgetFeedback.textContent = valid ? "" : "Enter a whole amount above zero.";
    if (valid) budgets.set(budgetKind.value, budgetAmount.value);
  });
  budgetAmount.addEventListener("change", () => {
    if (!budgetAmount.validity.valid) return;
    const type = budgetKind.selectedOptions[0].textContent;
    budgetFeedback.textContent = type + (budgetAmount.value ? " budget updated." : " budget cleared.");
  });
  budgetAmount.setAttribute("aria-describedby", "prefs-budget-feedback");
  budgetFeedback.id = "prefs-budget-feedback";
  showAmount();
  phone.querySelector(".prefs-money").hidden = false;

  function select(index) {
    sections.forEach((section, i) => {
      const active = index === i;
      const button = tabs.children[i];
      section.hidden = !active;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    body.scrollTop = 0;
  }

  for (const [index, section] of sections.entries()) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = section.id + "-tab";
    tab.textContent = section.dataset.prefsSection;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", section.id);
    section.setAttribute("role", "tabpanel");
    section.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", event => {
      const last = sections.length - 1;
      const next = {
        ArrowLeft: index ? index - 1 : last,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs.children[next].focus({ preventScroll: true });
    });
    tabs.append(tab);
  }
  select(0);
  tabs.hidden = false;
})();
