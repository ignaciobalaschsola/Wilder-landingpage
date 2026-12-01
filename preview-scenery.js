// Visit each illustration once before starting a new round.
(() => {
  const scenery = document.querySelector(".preview-scenery");
  if (!scenery) return;

  const pictures = [
    "preview-scenes/story-harbour", "preview-scenes/story-trail", "preview-scenes/story-midnight",
    "preview-scenes/story-beach", "preview-scenes/story-panorama", "preview-scenes/story-mountains",
    "reels/scenes/annapurna-1", "reels/scenes/annapurna-2", "reels/scenes/are-1", "reels/scenes/are-2",
    "reels/scenes/beirut-2", "trips/beirut", "reels/scenes/byron-1", "reels/scenes/byron-2",
    "reels/scenes/costa-brava-1", "reels/scenes/costa-brava-2", "reels/scenes/cyclades",
    "reels/scenes/ibiza-1", "reels/scenes/kyoto", "reels/scenes/medina"
  ];
  const key = "wilder.home.scenes.v1";

  function nextVisit(previous) {
    let visited = Array.isArray(previous) ? previous : [];
    let choices = pictures.filter(picture => !visited.includes(picture));
    if (choices.length === 0) {
      choices = pictures.filter(picture => picture !== visited[visited.length - 1]);
      visited = [];
    }
    const selected = choices[Math.floor(Math.random() * choices.length)];
    return [...visited, selected];
  }

  let round;
  try {
    round = nextVisit(JSON.parse(localStorage.getItem(key)));
    localStorage.setItem(key, JSON.stringify(round));
  } catch {
    // Reloads retain the history entry even when browser storage is unavailable or full.
    round = nextVisit(history.state?.[key]);
    try { history.replaceState({ ...history.state, [key]: round }, ""); } catch { /* The picture still displays. */ }
  }
  const image = new Image();
  image.alt = "";
  image.src = `img/${round[round.length - 1]}.webp`;
  scenery.append(image);
})();
