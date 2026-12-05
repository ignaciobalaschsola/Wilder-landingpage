// Plan flags on See it in action (Ignacio, 5 Dec 2026): the drawings stay as mock-ups for now, and each one
// carries a small flag saying what it will become. Every scene is to be a 30-second film made in Higgsfield
// (or Runway) that starts and ends on the same frame, with generated video assets animated over it; app
// screens stay code. A flag shows one line; a click opens the rest. Nothing here changes the drawings.
(() => {
  const LOOP = "30 s film in Higgsfield, looping (first frame = last), people shifting slightly in their relaxed positions";
  const ROOMS = [
    { who: "Blue room · sofa", assets: "phone glow on his face, city lights and the moon moving in the window" },
    { who: "Orange room · attic bed", assets: "phone glow on the floor, sunset light sliding through the round window" },
    { who: "Teal room · beanbag", assets: "the sea and the boat moving in the window, lighthouse blink" },
    { who: "Gold room · reading chair", assets: "lamp glow, snow falling outside the arched window" },
  ];
  const SCENES = {
    idea: "the four calendars lining up stays code (app); behind it a filmed desk or bed moment",
    invitation: "filmed: each friend reading the invitation; the Interested / Pass card stays code",
    "group-chat": "filmed: hands typing on a phone; the chat and the brief stay code",
    bureau: "filmed: a travel agent planning the trip at a desk; the brief card stays code",
    offers: "filmed: the friends looking at one phone; the offers and the vote stay code",
    shares: "filmed: four hands tapping pay; the shares and the organiser's name stay code",
    tickets: "filmed: packing a bag; the booked trip stays code",
    flyover: "filmed: leaving the flat with the bag",
    mountains: "filmed: arriving among the mountains and the red cabins",
    beach: "filmed: the friends at the sea",
    harbour: "filmed: the harbour, everyone there",
    trail: "filmed: the hike",
    midnight: "filmed: night together, phones away",
  };
  const make = (title, body) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "plan-flag";
    el.setAttribute("aria-expanded", "false");
    el.innerHTML = `<b>Plan</b><span class="pf-title"></span><span class="pf-body"></span>`;
    el.querySelector(".pf-title").textContent = title;
    el.querySelector(".pf-body").textContent = body;
    el.addEventListener("click", () => el.setAttribute("aria-expanded", String(el.getAttribute("aria-expanded") !== "true")));
    return el;
  };

  // Under each of the four rooms.
  const stage = document.querySelector(".beds .beds-stage");
  if (stage) {
    const flags = ROOMS.map(r => stage.appendChild(make(`${r.who}: 30 s Higgsfield film`, `${LOOP}. Video assets over it: ${r.assets}.`)));
    let raf = 0;
    const place = () => {
      raf = 0;
      const cords = window.wilderBedCords?.();
      if (!cords) return;
      const b = stage.getBoundingClientRect();
      const entrance = -stage.parentElement.getBoundingClientRect().top / innerHeight;
      cords.rooms.forEach(({ rect }, k) => {
        const f = flags[k];
        f.style.left = `${rect.left - b.left}px`;
        // Under the room on a wide screen; inside its foot on a phone, where another room sits below.
        const wide = innerWidth / innerHeight > 1.05;
        f.classList.toggle("plan-flag-inside", !wide);
        f.style.top = wide ? `${rect.bottom - b.top + 8}px` : `${rect.bottom - b.top - f.offsetHeight - 6}px`;
        f.style.width = `${rect.right - rect.left}px`;
        // A flag shows with its room, never before it.
        const shown = window.wilderRoomPhase?.reveal(k, entrance) ?? 1;
        f.style.opacity = String(shown);
        f.style.visibility = shown > 0 ? "visible" : "hidden";
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    schedule();
  }

  // One flag for the film scene on screen, updated as the scene changes.
  const film = document.querySelector("#wilder-press .wp-stage");
  if (film) {
    const flag = film.appendChild(make("", ""));
    flag.classList.add("plan-flag-film");
    const update = () => {
      const what = SCENES[film.dataset.scene] || "filmed scene";
      flag.querySelector(".pf-title").textContent = "This scene: 30 s Higgsfield film";
      flag.querySelector(".pf-body").textContent = `${LOOP}. ${what[0].toUpperCase() + what.slice(1)}.`;
    };
    new MutationObserver(update).observe(film, { attributes: true, attributeFilter: ["data-scene"] });
    update();
  }

  // The four doors at the end.
  const doors = document.querySelector(".mission-story .ms-stage");
  if (doors) {
    const flag = doors.appendChild(make("Four doors: 30 s Higgsfield film", `${LOOP}. The four friends walk out of their doors into the light, filmed; the mission words stay code.`));
    flag.classList.add("plan-flag-film");
  }
})();
