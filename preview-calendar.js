// The Calendar tab of the sample app on Home, drawn the way the app itself draws it (Wilder-planning,
// workspace/ui/application/screens/calendar.md, decided 30 Nov 2026): one big month grid, each day one of
// four colours, no legend. Tap a day, or drag across several, and a sheet slides up to choose:
// Can travel (green), Maybe (orange), Busy (red, hatched), Travelling (blue), or Clear.
//
// The page only ever sees the visitor's own marks. Ana and Lea's free days live in this file, as they would on
// Wilder's side: once the visitor marks two days in a row that suit all three of them, the phone says so.
// Example: mark 9–11 July as Can travel and it reads "9–11 July works for you, Ana and Lea".
(() => {
  const YEAR = 2027, MONTH = 6; // July (months count from 0)
  const MONTH_NAME = "July";
  const DAYS = 31;
  const FIRST_WEEKDAY = (new Date(YEAR, MONTH, 1).getDay() + 6) % 7; // Monday = 0; 1 July 2027 is a Thursday
  const STATUSES = {
    can: "Can travel",
    maybe: "Maybe",
    busy: "Busy",
    travelling: "Travelling",
  };
  // Days already marked when the visitor arrives, so the month looks lived in.
  const START = { 12: "busy", 13: "busy", 14: "busy", 15: "busy", 16: "busy", 19: "maybe", 20: "maybe",
    26: "travelling", 27: "travelling", 28: "travelling" };
  // Days both friends could go (from the film's three sample weeks): 9–11 July and 23 July.
  const FRIENDS_FREE = new Set([9, 10, 11, 23]);

  const range = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => Math.min(a, b) + i);
  const label = days => days.length === 1 ? days[0] + " " + MONTH_NAME
    : days[0] + "–" + days.at(-1) + " " + MONTH_NAME;

  // Mounts the screen inside `root` and calls onResult({match, dates}) whenever the visitor's marks change.
  window.wilderCalendarDemo = function mount(root, onResult) {
    const grid = root.querySelector("[data-cal-grid]");
    const sheet = root.querySelector("[data-cal-sheet]");
    const sheetTitle = root.querySelector("[data-cal-sheet-title]");
    const receipt = root.querySelector("[data-cal-receipt]");
    if (!grid || !sheet) return;
    const marks = { ...START };
    const cells = [];
    let picked = [], undo = null;

    for (const name of ["M", "T", "W", "T", "F", "S", "S"]) {
      const head = document.createElement("span");
      head.className = "cal-head";
      head.textContent = name;
      head.setAttribute("aria-hidden", "true");
      grid.append(head);
    }
    for (let i = 0; i < FIRST_WEEKDAY; i++) grid.append(document.createElement("i"));
    for (let day = 1; day <= DAYS; day++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day";
      cell.dataset.day = day;
      cell.textContent = day;
      grid.append(cell);
      cells[day] = cell;
    }

    function paint() {
      for (let day = 1; day <= DAYS; day++) {
        const status = marks[day] || "";
        const cell = cells[day];
        cell.dataset.status = status;
        cell.classList.toggle("picked", picked.includes(day));
        cell.setAttribute("aria-label", day + " " + MONTH_NAME + (status ? ", " + STATUSES[status] : ", not marked"));
      }
    }

    // The longest run of days the visitor can travel on that also suits Ana and Lea.
    function report() {
      let best = [], run = [];
      for (let day = 1; day <= DAYS + 1; day++) {
        if (marks[day] === "can" && FRIENDS_FREE.has(day)) run.push(day);
        else { if (run.length > best.length) best = run; run = []; }
      }
      const anyGreen = Object.values(marks).includes("can");
      onResult?.({ match: best.length >= 2, dates: best.length >= 2 ? label(best) : "", tried: anyGreen });
    }

    function openSheet(days) {
      picked = days;
      sheetTitle.textContent = label(days);
      sheet.hidden = false;
      paint();
      sheet.querySelector("button").focus({ preventScroll: true });
    }
    function closeSheet() {
      const first = picked[0];
      sheet.hidden = true;
      picked = [];
      paint();
      if (first) cells[first].focus({ preventScroll: true });
    }
    function choose(status) {
      const before = Object.fromEntries(picked.map(day => [day, marks[day]]));
      for (const day of picked) {
        if (status === "clear") delete marks[day];
        else marks[day] = status;
      }
      undo = before;
      receipt.replaceChildren(
        (status === "clear" ? "Cleared " + label(picked) : "Marked " + label(picked) + " as " + STATUSES[status]) + ". ");
      const back = document.createElement("button");
      back.type = "button";
      back.textContent = "Undo";
      back.addEventListener("click", () => {
        for (const [day, was] of Object.entries(undo || {})) {
          if (was) marks[day] = was; else delete marks[day];
        }
        undo = null;
        receipt.textContent = "";
        paint(); report();
      });
      receipt.append(back);
      closeSheet();
      report();
    }
    sheet.addEventListener("click", event => {
      const button = event.target.closest("[data-status]");
      if (button) choose(button.dataset.status);
    });
    sheet.addEventListener("keydown", event => { if (event.key === "Escape") closeSheet(); });

    // A press on one day and a release on another picks the whole stretch between them.
    let anchor = 0, moved = false;
    const dayAt = event => Number(document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".cal-day")?.dataset.day || 0);
    grid.addEventListener("pointerdown", event => {
      const day = dayAt(event);
      if (!day || event.button !== 0) return;
      anchor = day; moved = false;
      picked = [day]; paint();
      grid.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    grid.addEventListener("pointermove", event => {
      if (!anchor) return;
      const day = dayAt(event);
      if (day && range(anchor, day).length !== picked.length) { picked = range(anchor, day); moved = true; paint(); }
    });
    const release = () => {
      if (!anchor) return;
      const days = picked.length ? picked : [anchor];
      anchor = 0;
      openSheet(days);
    };
    grid.addEventListener("pointerup", release);
    grid.addEventListener("pointercancel", () => { anchor = 0; picked = []; paint(); });
    // Keyboard and screen readers: Enter or Space on a day opens the sheet for that day.
    grid.addEventListener("click", event => {
      if (event.detail !== 0) return; // a pointer click was already handled
      const day = Number(event.target.closest(".cal-day")?.dataset.day || 0);
      if (day) openSheet([day]);
    });

    paint();
  };
})();
