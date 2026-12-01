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
    const label = panel.querySelector(":scope > h3").textContent;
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
  const calendar = frame.querySelector("[data-demo-calendar]");
  const offer = frame.querySelector("[data-demo-offer]");
  const weeks = window.wilderCalendarWeeks;
  let initialTab = 0;
  if (calendar && offer && weeks) {
    const calendarIndex = panels.indexOf(calendar.closest("li"));
    const tripsIndex = panels.indexOf(offer.closest("li"));
    const tripList = panels[tripsIndex].querySelector("[data-demo-trips]");
    const tripCaption = panels[tripsIndex].querySelector(":scope > p");
    const originalCaption = tripCaption.textContent;
    const seeOffer = calendar.querySelector("[data-see-offer]");
    const result = calendar.querySelector(".demo-result");
    const dates = calendar.querySelector(".demo-dates");
    const title = calendar.querySelector("[data-demo-title]");
    const message = calendar.querySelector("[data-demo-message]");
    let dateLabel = "";
    initialTab = calendarIndex;
    calendar.hidden = false;
    panels[calendarIndex].querySelector(".tb-phone[role=img]").hidden = true;
    panels[calendarIndex].querySelector(":scope > p").textContent =
      "Your friends’ calendars stay private. Wilder suggests dates the group can share.";

    function showOffer(show) {
      offer.hidden = !show;
      tripList.hidden = show;
      tripCaption.textContent = show
        ? "Once the group agrees on dates, budget and wishes, agencies can respond with complete trips."
        : originalCaption;
    }

    dates.addEventListener("change", event => {
      const input = event.target;
      const week = weeks[input.value];
      if (!week || !input.checked) return;
      const from = Number(input.dataset.from);
      const to = Number(input.dataset.to);
      // The visitor supplies their own sample dates. Compare with the other two
      // characters' windows; only the resulting group proposal is shown.
      const match = week.windows.slice(1).every(([start, end]) => start <= from && end >= to);
      dateLabel = (week.first + from) + "–" + (week.first + to) + " July";
      result.dataset.state = match ? "match" : "miss";
      title.textContent = match ? "A trip for all three" : "No shared weekend";
      message.textContent = match
        ? "Wilder can propose " + dateLabel + " for you, Ana and Lea."
        : "There’s no trip for the whole group on " + dateLabel + ". Try another date range.";
      seeOffer.hidden = !match;
      showOffer(false);
      tripList.dispatchEvent(new CustomEvent("wilder:shared-dates", {detail: match ? dateLabel : ""}));
    });

    function openOffer() {
      if (seeOffer.hidden) return;
      offer.querySelector("[data-offer-dates]").textContent = dateLabel;
      showOffer(true);
      select(tripsIndex);
      offer.querySelector(".demo-screen").focus({ preventScroll: true });
    }
    seeOffer.addEventListener("click", openOffer);
    tripList.addEventListener("wilder:open-shared-offer", openOffer);
    offer.querySelector("[data-all-trips]").addEventListener("click", () => {
      showOffer(false);
      buttons[tripsIndex].focus({ preventScroll: true });
      tripList.dispatchEvent(new Event("wilder:show-shared-trip"));
    });
    document.querySelector("[data-try-dates]")?.addEventListener("click", event => {
      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        select(calendarIndex);
      }
    });
  }
  const feedTab = picker.querySelector("#app-tab-feed");
  frame.querySelector("[data-browse-reels]")?.addEventListener("click", event => {
    if (!feedTab || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(buttons.indexOf(feedTab));
    feedTab.focus({ preventScroll: true });
  });
  const requestedScreen = new URLSearchParams(location.search).get("demo");
  const requestedTab = buttons.findIndex(button => button.id === "app-tab-" + requestedScreen);
  select(requestedTab < 0 ? initialTab : requestedTab);
  frame.prepend(picker);
  frame.classList.add("interactive");
})();
