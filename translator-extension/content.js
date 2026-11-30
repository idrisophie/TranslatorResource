(() => {
  const DEBOUNCE_MS = 450;
  let timerId = null;
  let lastSentText = "";

  function getCleanSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return "";
    return selection.toString().replace(/\s+/g, " ").trim();
  }

  function notifySelection() {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      const text = getCleanSelection();
      if (!text || text.length < 2) return;
      if (text === lastSentText) return;
      lastSentText = text;

      try {
        chrome.runtime.sendMessage({
          type: "TEXT_SELECTED",
          text
        });
      } catch {
        // Ignore si le contexte d'extension est rechargé
      }
    }, DEBOUNCE_MS);
  }

  document.addEventListener("mouseup", notifySelection);
  document.addEventListener("keyup", (e) => {
    if (e.key === "Shift" || e.key.startsWith("Arrow")) {
      notifySelection();
    }
  });
})();