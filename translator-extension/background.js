const MENU_ID = "translate-selection-darija";

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(() => {});

async function injectContentScriptIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
    for (const tab of tabs) {
      if (!tab.id) continue;
      chrome.scripting
        .executeScript({
          target: { tabId: tab.id, allFrames: true },
          files: ["content.js"]
        })
        .catch(() => {});
    }
  } catch {
    // Ignore if tabs query fails
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Traduire en Darija",
      contexts: ["selection"]
    });
  });
  injectContentScriptIntoOpenTabs();
});

async function queueTranslation(text, openPanel = false, windowId = undefined) {
  const clean = (text || "").trim();
  if (!clean) return;

  const payload = {
    text: clean,
    timestamp: Date.now()
  };

  await chrome.storage.session.set({
    pendingTranslation: payload
  });

  // Notifie directement le side panel s'il est déjà ouvert
  chrome.runtime
    .sendMessage({
      type: "TRANSLATE_NOW",
      ...payload
    })
    .catch(() => {});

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
