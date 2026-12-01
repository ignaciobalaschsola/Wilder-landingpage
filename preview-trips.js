// All trip actions take place in the sample traveller's current visit.
(() => {
  const phone = document.querySelector("[data-demo-trips]");
  const catalog = window.wilderTripCatalog;
  if (!phone || !catalog) return;
  const {places} = catalog;
  const trips = catalog.trips.map(trip => ({...trip}));
  const sections = {invites: "Invites", planning: "Planning", booked: "Booked", past: "Past"};
  const stages = ["Who & when", "Brief", "Questions", "Offers", "Vote", "Pay"];
  const friends = ["Ana", "Lea", "Marc", "Nour"];
  const heading = phone.querySelector("[data-trip-heading]");
  const add = phone.querySelector("[data-trip-new]");
  const back = phone.querySelector("[data-trip-back]");
  const tabs = phone.querySelector(".trip-tabs");
  const body = phone.querySelector("[data-trip-body]");
  const announcement = phone.querySelector(".trip-announce");
  const positions = new Map();
  let section = "planning";
  let view = "list";
  let current = null;
  let returnTo = null;
  let newId = 0;
  let sharedDates = "";

  function picture(placeKey) {
    return placeKey === "lofoten" ? "img/preview-scenes/story-mountains.svg" : "img/trips/" + placeKey + ".svg";
  }

  function progress(stage) {
    const currentStep = stages.indexOf(stage);
    return '<span class="trip-progress" aria-hidden="true">' +
      stages.map((_, i) => i <= currentStep ? '<i class="done"></i>' : '<i></i>').join("") + '</span>';
  }

  function status(trip) {
    if (trip.section === "invites") return trip.passed ? "You passed · Change reply" : trip.people[0] + " invited you";
    if (trip.section === "booked") return "Booked · View itinerary";
    if (trip.section === "past") return "Trip memories";
    if (trip.stage === "Who & when") return trip.pick === undefined ? "Who & when · Suggest dates" :
      (trip.pick === 0 ? "Who & when · Dates suggested" : "Who & when · Keeping dates open");
    if (trip.pick !== undefined) return trip.stage === "Vote" ? "Vote · Your vote is in" : "Brief · Your wish is saved";
    return trip.stage === "Vote" ? "Vote · Choose an offer" : "Brief · Add your travel wish";
  }

  function faces(names) {
    const visible = names.slice(0, 3);
    return '<span class="trip-faces" aria-label="' + (names.length ? 'With ' + names.join(", ") : 'Just you') + '">' +
      visible.map((name, i) => '<i class="face-' + i + '" aria-hidden="true">' + name[0] + '</i>').join("") +
      (names.length > 3 ? '<i aria-hidden="true">+' + (names.length - 3) + '</i>' : '') + '</span>';
  }

  function makeCard(trip) {
    const place = places[trip.place];
    const card = document.createElement("button");
    card.type = "button";
    card.tabIndex = 0;
    card.className = "trip-card";
    card.dataset.tripId = trip.id;
    card.innerHTML = '<span class="trip-band"><img width="480" height="210" loading="lazy" alt="" src="' +
      picture(trip.place) + '">' + faces(trip.people) + '</span>' +
      '<span class="trip-card-copy"><span class="trip-place">' + place.place + ' · ' + place.country + '</span>' +
      '<strong>' + trip.title + '</strong><span class="trip-dates"></span>' +
      (trip.section === "planning" ? progress(trip.stage) : '') +
      '<span class="trip-state"></span></span>';
    card.querySelector(".trip-dates").textContent = trip.dates;
    card.querySelector(".trip-state").textContent = trip.shared ? "Offers · Fjord & coast" : status(trip);
    return card;
  }

  function layout(title, list) {
    heading.textContent = title;
    add.hidden = tabs.hidden = !list;
    back.hidden = list;
    body.scrollTop = 0;
    if (list) {
      body.setAttribute("role", "tabpanel");
      body.setAttribute("aria-labelledby", "trip-tab-" + section);
    } else {
      body.removeAttribute("role");
      body.removeAttribute("aria-labelledby");
    }
  }

  function showList(which = section, focusId) {
    if (view === "list") positions.set(section, body.scrollTop);
    section = which;
    view = "list";
    current = null;
    layout("Trips", true);
    for (const tab of tabs.children) {
      const active = tab.dataset.section === section;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    const items = trips.filter(trip => trip.section === section);
    if (sharedDates && section === "planning") {
      items.unshift({id: "shared-offer", place: "lofoten", title: "Fjord & coast", dates: sharedDates, people: ["Ana", "Lea"], stage: "Offers", section, shared: true});
    }
    body.replaceChildren(...items.map(makeCard));
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "trip-empty";
      empty.textContent = "You’re all caught up. The trips you joined are in Planning.";
      body.append(empty);
    }
    body.scrollTop = positions.get(section) || 0;
    if (focusId) {
      const card = Array.from(body.children).find(button => button.dataset.tripId === focusId);
      if (card) {
        card.focus({preventScroll: true});
        const bounds = body.getBoundingClientRect();
        const box = card.getBoundingClientRect();
        if (box.top < bounds.top) body.scrollTop += box.top - bounds.top;
        else if (box.bottom > bounds.bottom) body.scrollTop += box.bottom - bounds.bottom;
      } else tabs.querySelector('[aria-selected="true"]').focus({preventScroll: true});
    }
  }

  function choiceMarkup(trip) {
    const choices = trip.choices || places[trip.place].choices;
    const prompt = trip.question || (trip.stage === "Vote" ? "Which offer gets your vote?" : "What should go in the brief?");
    return '<fieldset class="trip-options"><legend>' + prompt + '</legend>' + choices.map((label, i) =>
      '<label><input type="radio" name="trip-choice" value="' + i + '"' + (trip.pick === i ? ' checked' : '') + '><span>' + label + '</span></label>').join("") + '</fieldset>';
  }

  function highlights(place, booked) {
    const headings = ["Arrival", "During your stay", "Before you leave"];
    return '<h5>' + (booked ? 'Your itinerary' : 'On this trip') + '</h5>' + place.itinerary.map(([label, note], i) =>
      '<details class="trip-day"' + (booked && i === 0 ? ' open' : '') + '><summary tabindex="0">' +
      (booked ? '<small>' + headings[i] + '</small>' : '') + label + '</summary><p>' + note + '</p></details>').join("");
  }

  function actions(trip, place) {
    if (trip.section === "planning") return '<p class="trip-detail-state">' + trip.stage + '</p>' + progress(trip.stage) + choiceMarkup(trip) + '<p data-trip-choice-status role="status"></p>' + highlights(place, false);
    if (trip.section === "invites") {
      return '<p class="trip-detail-state">' + (trip.passed ? "You passed on this invite." : trip.people[0] + ' invited you along.') + '</p>' +
        '<div class="trip-actions"><button class="trip-primary" type="button" tabindex="0" data-trip-join>I’m in</button>' +
        '<button type="button" tabindex="0" data-trip-pass>' + (trip.passed ? 'Undo pass' : 'Not this time') + '</button></div>' + highlights(place, false);
    }
    if (trip.section === "booked") return highlights(place, true);
    return '<h5>From the trip journal</h5><blockquote>' + place.memory + '</blockquote>' +
      '<button class="trip-primary" type="button" tabindex="0" data-trip-repeat>Plan a return trip</button>';
  }

  function showTrip(trip) {
    if (view === "list") positions.set(section, body.scrollTop);
    view = "detail";
    section = trip.section;
    current = trip;
    const place = places[trip.place];
    layout(sections[section], false);
    back.textContent = "← Trips";
    body.innerHTML = '<article class="trip-detail"><img class="trip-hero" alt="" width="480" height="220" src="' + picture(trip.place) + '">' +
      '<div class="trip-detail-copy"><p class="trip-place">' + place.place + ' · ' + place.country +
      '</p><h5 class="trip-title" tabindex="-1">' + trip.title + '</h5><p class="trip-dates">' + trip.dates + '</p>' +
      '<p class="trip-people">' + (trip.people.length ? 'You, ' + trip.people.join(', ') : 'Just you') +
      '</p><p class="trip-intro">' + place.description + '</p>' + actions(trip, place) + '</div></article>';
    body.querySelector(".trip-title").focus({preventScroll: true});
  }

  function newTrip(fromTrip = null) {
    if (view === "list") positions.set(section, body.scrollTop);
    returnTo = fromTrip;
    view = "new";
    layout("Start a trip", false);
    back.textContent = fromTrip ? "← Trip" : "← Trips";
    body.innerHTML = '<form class="trip-form"><fieldset class="trip-options trip-places"><legend>Where would you go?</legend>' +
      Object.entries(places).filter(([id]) => id !== "lofoten" || fromTrip?.place === id).map(([id, place]) =>
        '<label><input type="radio" name="destination" value="' + id + '" required' + (fromTrip?.place === id ? ' checked' : '') +
        '><span><img src="' + picture(id) + '" alt="" width="42" height="38">' + place.place + '<small>' + place.activity + '</small></span></label>').join("") +
      '</fieldset><fieldset class="trip-options"><legend>Who’s coming?</legend>' +
      Array.from(new Set([...friends, ...(fromTrip?.people || [])])).map(name => '<label><input type="checkbox" name="friend" value="' + name + '"' +
        (fromTrip?.people.includes(name) ? ' checked' : '') + '><span>' + name + '</span></label>').join("") +
      '</fieldset><button type="submit" class="trip-primary" tabindex="0">Start planning</button></form>';
    heading.focus({preventScroll: true});
  }

  for (const [key, label] of Object.entries(sections)) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = "trip-tab-" + key;
    tab.dataset.section = key;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "sample-trips-body");
    tab.textContent = label;
    tab.addEventListener("click", () => showList(key));
    tabs.append(tab);
  }
  body.id = "sample-trips-body";
  tabs.addEventListener("keydown", event => {
    const keys = Object.keys(sections);
    const i = keys.indexOf(section);
    const next = {ArrowRight: (i + 1) % keys.length, ArrowLeft: (i + keys.length - 1) % keys.length, Home: 0, End: keys.length - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showList(keys[next]);
    tabs.children[next].focus({preventScroll: true});
  });

  function goBack() {
    if (view === "new" && returnTo) { showTrip(returnTo); return; }
    const id = current?.id;
    showList(section, id);
    if (!id) add.focus({preventScroll: true});
  }
  back.addEventListener("click", goBack);
  add.addEventListener("click", () => newTrip());
  phone.addEventListener("keydown", event => {
    if (event.key === "Escape" && view !== "list") { event.preventDefault(); goBack(); }
  });

  body.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.tripId === "shared-offer") {
      phone.dispatchEvent(new Event("wilder:open-shared-offer"));
    } else if (button.dataset.tripId) {
      showTrip(trips.find(trip => trip.id === button.dataset.tripId));
    } else if (button.hasAttribute("data-trip-join")) {
      current.section = "planning";
      current.stage = "Brief";
      current.passed = false;
      showList("planning", current.id);
      announcement.textContent = "You’re in. The trip is now in Planning.";
    } else if (button.hasAttribute("data-trip-pass")) {
      current.passed = !current.passed;
      announcement.textContent = current.passed ? "You passed on this invitation." : "This invitation is open again.";
      showList("invites", current.id);
    } else if (button.hasAttribute("data-trip-repeat")) {
      newTrip(current);
    }
  });
  body.addEventListener("change", event => {
    if (event.target.name !== "trip-choice" || !current) return;
    current.pick = Number(event.target.value);
    if (current.stage === "Who & when") {
      current.dates = current.pick === 0 ? current.choices[0] : "Dates to decide";
      body.querySelector(".trip-dates").textContent = current.dates;
    }
    const label = current.stage === "Vote" ? "Vote saved" : current.stage === "Brief" ? "Wish saved" : "Date preference saved";
    body.querySelector("[data-trip-choice-status]").textContent = label + " for this trip.";
  });
  body.addEventListener("submit", event => {
    if (!event.target.classList.contains("trip-form")) return;
    event.preventDefault();
    const data = new FormData(event.target);
    const key = data.get("destination");
    if (!Object.hasOwn(places, key)) return;
    const selectedFriends = data.getAll("friend");
    const members = Array.from(new Set([...friends, ...(returnTo?.people || [])])).filter(name => selectedFriends.includes(name));
    const suggested = catalog.trips.find(trip => trip.place === key && trip.section !== "past").dates;
    const trip = {id: "new-" + ++newId, place: key, title: places[key].place + " trip", dates: "Dates to decide",
      people: members, section: "planning", stage: "Who & when", question: "What dates would you suggest?", choices: [suggested, "Keep the dates flexible"]};
    trips.unshift(trip);
    showList("planning", trip.id);
    announcement.textContent = "Sample trip added to Planning.";
  });
  phone.addEventListener("wilder:shared-dates", event => {
    sharedDates = event.detail;
    if (view === "list" && section === "planning") showList(section);
  });
  phone.addEventListener("wilder:show-shared-trip", () => showList("planning", "shared-offer"));
  showList();
})();
