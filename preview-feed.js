// The sample feed keeps reactions on this page and only loads the clip currently in view.
(() => {
  const phone = document.querySelector("[data-demo-feed]");
  if (!phone) return;
  const deck = phone.querySelector(".reel-deck");
  const cards = Array.from(deck.children);
  const title = index => cards[index].querySelector("h4").textContent;
  const actions = phone.querySelector(".reel-actions");
  const like = phone.querySelector("[data-reel-like]");
  const save = phone.querySelector("[data-reel-save]");
  const previous = phone.querySelector("[data-reel-prev]");
  const next = phone.querySelector("[data-reel-next]");
  const play = phone.querySelector("[data-reel-play]");
  const stage = phone.querySelector(".reel-stage");
  const navigator = phone.querySelector(".reel-navigator");
  const views = phone.querySelector(".reel-views");
  const wishlist = phone.querySelector(".reel-wishlist");
  const announcement = phone.querySelector(".reel-announcement");
  const liked = new Set();
  const saved = new Set();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  video.preload = "none";

  let index = 0;
  let onScreen = false;
  let wantsPlay = !motion.matches;
  let clip = "";

  function playbackLabel() {
    const playing = !video.paused && !video.ended;
    play.classList.toggle("reel-playing", playing);
    play.lastElementChild.textContent = playing ? "Pause" : "Play";
    play.setAttribute("aria-label", (playing ? "Pause" : "Play") + " reel");
  }

  function syncVideo() {
    if (!onScreen || document.hidden || !wishlist.hidden || !wantsPlay) {
      video.pause();
      return;
    }
    const card = cards[index];
    if (clip !== card.dataset.clip) {
      clip = card.dataset.clip;
      video.hidden = true;
      video.src = "img/reels/" + clip + ".mp4";
      card.insertBefore(video, card.querySelector(".reel-copy"));
    }
    video.hidden = video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA;
    video.play().catch(playbackLabel);
  }

  function reaction(button, selected, label, activeLabel) {
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", label + " " + title(index));
    button.lastElementChild.textContent = selected ? activeLabel : label;
  }

  function updateControls() {
    reaction(like, liked.has(index), "Like", "Liked");
    reaction(save, saved.has(index), "Save", "Saved");
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    phone.querySelector("[data-reel-position]").textContent = (index + 1) + " / " + cards.length;
  }

  function currentCard() {
    if (!deck.clientHeight) return;
    const visible = Math.max(0, Math.min(cards.length - 1, Math.round(deck.scrollTop / deck.clientHeight)));
    if (visible === index) return;
    index = visible;
    // A paused reel keeps its frame. The next reel starts with its own poster.
    if (video.parentElement !== cards[index]) video.hidden = true;
    updateControls();
    syncVideo();
    announcement.textContent = "Reel " + (index + 1) + " of " + cards.length + ". " + title(index);
  }

  function goTo(target, smooth = true) {
    if (target < 0 || target >= cards.length || !deck.clientHeight) return;
    deck.scrollTo({top: target * deck.clientHeight, behavior: smooth && !motion.matches ? "smooth" : "instant"});
    currentCard();
  }

  function renderWishlist() {
    const list = phone.querySelector("[data-reel-saved-items]");
    list.replaceChildren();
    phone.querySelector("[data-reel-empty]").hidden = saved.size > 0;
    saved.forEach(i => {
      const row = document.createElement("button");
      row.type = "button";
      row.dataset.reelOpen = String(i);
      const thumb = cards[i].querySelector("img").cloneNode(false);
      row.append(thumb, document.createTextNode(title(i)));
      list.append(row);
    });
  }

  function showWishlist(show, target = index) {
    stage.hidden = show;
    navigator.hidden = show;
    wishlist.hidden = !show;
    for (const button of views.children) {
      button.setAttribute("aria-pressed", String((button.dataset.reelView === "wishlist") === show));
    }
    if (show) renderWishlist();
    else goTo(target, false);
    syncVideo();
  }

  views.addEventListener("click", event => {
    const button = event.target.closest("[data-reel-view]");
    if (button) showWishlist(button.dataset.reelView === "wishlist");
  });
  wishlist.addEventListener("click", event => {
    const button = event.target.closest("[data-reel-open]");
    if (!button) return;
    showWishlist(false, Number(button.dataset.reelOpen));
    deck.focus({preventScroll: true});
  });
  actions.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const selection = button === like ? liked : saved;
    if (selection.has(index)) selection.delete(index);
    else selection.add(index);
    updateControls();
  });

  deck.addEventListener("scroll", currentCard, {passive: true});
  deck.addEventListener("keydown", event => {
    let target;
    switch (event.key) {
      case "ArrowUp": case "PageUp": target = index - 1; break;
      case "ArrowDown": case "PageDown": target = index + 1; break;
      case "Home": target = 0; break;
      case "End": target = cards.length - 1; break;
      default: return;
    }
    if (target < 0 || target >= cards.length) return;
    event.preventDefault();
    goTo(target);
  });
  previous.addEventListener("click", () => goTo(index - 1));
  next.addEventListener("click", () => goTo(index + 1));
  play.addEventListener("click", () => {
    wantsPlay = video.paused;
    syncVideo();
  });
  video.addEventListener("loadeddata", () => { video.hidden = false; });
  video.addEventListener("error", () => { video.hidden = true; });
  for (const name of ["play", "pause", "error"]) video.addEventListener(name, playbackLabel);
  motion.addEventListener("change", () => {
    wantsPlay = !motion.matches;
    syncVideo();
  });
  document.addEventListener("visibilitychange", syncVideo);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncVideo();
  }, {threshold: .05}).observe(phone);

  actions.hidden = navigator.hidden = views.hidden = false;
  updateControls();
  playbackLabel();
})();
