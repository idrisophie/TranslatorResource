const sourceTextEl = document.getElementById("sourceText");
const charCountEl = document.getElementById("charCount");
const resultBoxEl = document.getElementById("resultBox");
const statusDotEl = document.getElementById("statusDot");
const statusTextEl = document.getElementById("statusText");
const errorBoxEl = document.getElementById("errorBox");
const translateBtn = document.getElementById("translateBtn");
const speakBtn = document.getElementById("speakBtn");
const clearBtn = document.getElementById("clearBtn");
const autoTranslateToggle = document.getElementById("autoTranslateToggle");
const apiUrlEl = document.getElementById("apiUrl");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");

let lastHandledTimestamp = 0;
let activeController = null;

function setStatus(mode, text) {
  statusDotEl.className = "dot" + (mode ? ` ${mode}` : "");
  statusTextEl.textContent = text;
}

function updateCharCount() {
  charCountEl.textContent = `${sourceTextEl.value.trim().length} car.`;
}

async function translateText(text) {
  const cleanText = (text || "").trim();
  errorBoxEl.textContent = "";
  updateCharCount();

  if (!cleanText) {
    setStatus("", "En attente d'un texte à traduire...");
    return;
  }

  if (activeController) {
    activeController.abort();
  }
  activeController = new AbortController();

  const url = apiUrlEl.value.trim() || "http://localhost:8080/api/translate";
  const username = usernameEl.value.trim();
  const password = passwordEl.value;
  const basicAuth = "Basic " + btoa(`${username}:${password}`);

  translateBtn.disabled = true;
  setStatus("loading", "Traduction automatique en cours...");

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": basicAuth
      },
      body: JSON.stringify({
        text: cleanText,
        sourceLanguage: "English",
        targetLanguage: "Moroccan Arabic Dialect (Darija)"
      }),
      signal: activeController.signal
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`Erreur serveur : ${response.status}${errBody ? " — " + errBody : ""}`);
    }

    const data = await response.json();
    const translated = data.translatedText || data.translation || "";
    resultBoxEl.textContent = translated;
    setStatus("ok", "Traduit avec succès");
  } catch (err) {
    if (err.name === "AbortError") return;
    setStatus("err", "Échec de la traduction");
    errorBoxEl.textContent = err.message || "Erreur réseau lors de l'appel au backend.";
  } finally {
    translateBtn.disabled = false;
  }
}

async function consumePendingTranslation(forceEvenIfAutoOff = false) {
  const { pendingTranslation } = await chrome.storage.session.get("pendingTranslation");
  if (
    !pendingTranslation ||
    !pendingTranslation.text ||
    pendingTranslation.timestamp === lastHandledTimestamp
  ) {
    return;
  }

  lastHandledTimestamp = pendingTranslation.timestamp;
  sourceTextEl.value = pendingTranslation.text;
  updateCharCount();

  if (forceEvenIfAutoOff || autoTranslateToggle.checked) {
    await translateText(pendingTranslation.text);
  } else {
    setStatus("", "Texte sélectionné — cliquez sur Traduire");
  }
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "session" && changes.pendingTranslation) {
    consumePendingTranslation(false);
  }
});

sourceTextEl.addEventListener("input", updateCharCount);

translateBtn.addEventListener("click", () => {
  translateText(sourceTextEl.value);
});

clearBtn.addEventListener("click", () => {
  sourceTextEl.value = "";
  resultBoxEl.textContent = "";
  errorBoxEl.textContent = "";
  updateCharCount();
  setStatus("", "Prêt — sélectionnez du texte sur la page");
});

speakBtn.addEventListener("click", () => {
  const textToRead = resultBoxEl.textContent.trim();
  if (!textToRead || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(textToRead);
  utterance.lang = "ar-MA";
  window.speechSynthesis.speak(utterance);
});

// Au démarrage du side panel, traite tout texte déjà en attente
consumePendingTranslation(true);