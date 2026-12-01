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
  let returnTo;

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
    if (!dialog.open) dialog.showModal();
  }

  function syncFromLocation() {
    const key = new URL(location.href).searchParams.get("survey");
    if (!Object.hasOwn(titles, key)) {
      if (dialog.open) dialog.close();
      const { wilderSurveyReturn, ...state } = history.state || {};
      const place = wilderSurveyReturn || returnTo;
      returnTo = null;
      if (place && Object.hasOwn(titles, place.key)) {
        // After reloading an open form, Back may restore a different document.
        // Its original trigger can be restored even though the old node is gone.
        const links = document.querySelectorAll(`a[data-survey="${place.key}"]`);
        const original = links[place.index];
        opener = original || links[0];
        if (wilderSurveyReturn) history.replaceState(state, "");
        // Chromium restores the #research anchor after popstate. Put the reader
        // back at the topic they had open once native history scrolling finishes.
        requestAnimationFrame(() => {
          if (dialog.open) return;
          if (original && Number.isFinite(place.y)) window.scrollTo({ top: place.y, behavior: "instant" });
          opener?.focus({ preventScroll: Boolean(original) });
        });
      }
      return;
    }
    const link = opener?.isConnected && opener.dataset.survey === key
      ? opener : document.querySelector(`a[data-survey="${key}"]`);
    returnTo = history.state?.wilderSurveyReturn;
    if (link) showForm(link);
  }

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[data-survey]");
    if (!link || !Object.hasOwn(titles, link.dataset.survey)) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set("survey", link.dataset.survey);
    // Keep filters and film chapters in the URL. Back returns to the page underneath.
    const state = history.state;
    const links = [...document.querySelectorAll(`a[data-survey="${link.dataset.survey}"]`)];
    returnTo = { key: link.dataset.survey, index: links.indexOf(link), y: window.scrollY };
    const entry = { ...state, wilderSurveyReturn: returnTo };
    history.replaceState(entry, "");
    history.pushState({ ...entry, wilderSurvey: link.dataset.survey }, "", url);
    showForm(link);
  });

  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    if (history.state?.wilderSurvey) {
      history.back();
    } else {
      // A shared survey URL can be the first entry in this tab.
      const url = new URL(location.href);
      url.searchParams.delete("survey");
      history.replaceState(history.state, "", url);
    }
  }
  dialog.querySelector(".survey-close").addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) opener?.focus({ preventScroll: true });
  });
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("pageshow", syncFromLocation);
  syncFromLocation();
})();
