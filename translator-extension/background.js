const MENU_ID = "translate-selection-darija";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Traduire en Darija",
    contexts: ["selection"]
  });
});

async function queueTranslation(text, openPanel = false, windowId = undefined) {
  const clean = (text || "").trim();
  if (!clean) return;

  await chrome.storage.session.set({
    pendingTranslation: {
      text: clean,
      timestamp: Date.now()
    }
  });

  if (openPanel && windowId !== undefined) {
    try {
      await chrome.sidePanel.open({ windowId });
    } catch {
      // Ignore si déjà ouvert ou sans geste utilisateur direct
    }
  }
}

// Clic droit -> ouvre le panneau latéral et lance la traduction
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !info.selectionText) return;
  await queueTranslation(info.selectionText, true, tab?.windowId);
});

// Sélection automatique à la souris -> met à jour la traduction si le sidePanel est ouvert
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "TEXT_SELECTED" && message.text) {
    queueTranslation(message.text, false)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
});