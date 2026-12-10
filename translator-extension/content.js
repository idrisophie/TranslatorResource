(() => {
  if (window.__darijaTranslatorContentLoaded) return;
  window.__darijaTranslatorContentLoaded = true;

  const DEBOUNCE_MS = 250;
  let timerId = null;
  let lastSentText = "";

  function getCleanSelection() {
    const selection = window.getSelection();
    const selected = selection && !selection.isCollapsed ? selection.toString() : "";
    if (selected.trim()) {
      return selected.replace(/\s+/g, " ").trim();
    }

    const active = document.activeElement;
    if (
      active &&
      (active.tagName === "TEXTAREA" ||
        (active.tagName === "INPUT" && /^(text|search|url|email|tel)$/i.test(active.type)))
    ) {
      const start = active.selectionStart ?? 0;
      const end = active.selectionEnd ?? 0;
      if (end > start) {
        return active.value.slice(start, end).replace(/\s+/g, " ").trim();
      }
    }

    return "";
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  function notifySelection() {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      const text = getCleanSelection();
      if (!text) {
        lastSentText = "";
        return;
      }
      if (text.length < 2 || text === lastSentText) return;
      lastSentText = text;

      copyToClipboard(text);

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