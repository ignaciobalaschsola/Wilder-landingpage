// The ordinary response links also work without JavaScript or modal dialog support.
(() => {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  const titles = { travellers: "Traveller survey", agencies: "Travel agency survey" };
  const dialog = document.createElement("dialog");
  dialog.className = "survey-dialog";
  dialog.setAttribute("aria-labelledby", "survey-dialog-title");
  dialog.innerHTML = `
    <header class="survey-dialog-bar">
      <h2 id="survey-dialog-title"></h2>
      <a class="survey-direct" target="_blank" rel="noopener">Open in Microsoft Forms ↗</a>
      <button type="button" class="survey-close" autofocus>Close</button>
    </header>
    <div class="survey-frame-box">
      <p class="survey-loading" role="status" hidden>Loading survey…</p>
    </div>`;
  document.body.append(dialog);
  const heading = dialog.querySelector("h2");
  const direct = dialog.querySelector(".survey-direct");
  const box = dialog.querySelector(".survey-frame-box");
  const loading = dialog.querySelector(".survey-loading");
  const frames = new Map();
  let opener;

  function showForm(link) {
    const key = link.dataset.survey;
    heading.textContent = titles[key];
    direct.href = link.href;
    // Keep each browsing context attached so closing the dialog or switching
    // audiences does not discard the respondent's place or unfinished answers.
    for (const [otherKey, frame] of frames) frame.hidden = otherKey !== key;
    let frame = frames.get(key);
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = titles[key] + " on Microsoft Forms";
      frame.addEventListener("load", () => {
        frame.dataset.loaded = "true";
        if (!frame.hidden) loading.hidden = true;
      }, { once: true });
      const url = new URL(link.href);
      url.searchParams.set("embed", "true");
      frame.src = url.href;
      frames.set(key, frame);
      box.append(frame);
    }
    loading.hidden = frame.dataset.loaded === "true";
    opener = link;
    dialog.showModal();
  }

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[data-survey]");
    if (!link || !Object.hasOwn(titles, link.dataset.survey)) return;
    showForm(link);
    event.preventDefault();
  });
  dialog.querySelector(".survey-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (!dialog.open) opener?.focus({ preventScroll: true });
  });
})();
