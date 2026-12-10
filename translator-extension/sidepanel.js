const API_CONFIG = {
  url: "http://localhost:8080/api/translate",
  username: "translator",
  password: "translator123"
};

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
const autoSpeakToggle = document.getElementById("autoSpeakToggle");

let lastHandledTimestamp = 0;
let activeController = null;
let isSpeaking = false;

function setStatus(mode, text) {
  statusDotEl.className = "dot" + (mode ? ` ${mode}` : "");
  statusTextEl.textContent = text;
}

function updateCharCount() {
  charCountEl.textContent = `${sourceTextEl.value.trim().length} car.`;
}

function setSpeakingState(speaking) {
  isSpeaking = speaking;
  speakBtn.classList.toggle("speaking", speaking);
  speakBtn.textContent = speaking ? "⏹ Arrêter" : "🔊 Écouter";
}

function pickArabicVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === "ar-ma") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("ar-")) ||
    voices.find((v) => v.lang.toLowerCase() === "ar") ||
    null
  );
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  setSpeakingState(false);
}

function speakDarijaText(text) {
  const clean = (text || "").trim();
  if (!clean) return;

  if (!("speechSynthesis" in window)) {
    errorBoxEl.textContent = "La synthèse vocale n'est pas supportée par ce navigateur.";
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(clean);
  const voice = pickArabicVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "ar-MA";
  }
  utterance.rate = 0.95;

  utterance.onstart = () => setSpeakingState(true);
  utterance.onend = () => setSpeakingState(false);
  utterance.onerror = (event) => {
    setSpeakingState(false);
    if (event.error !== "interrupted" && event.error !== "canceled") {
      errorBoxEl.textContent = "Impossible de lire l'audio Darija (vérifiez qu'une voix arabe est installée sur le système).";
    }
  };

  setSpeakingState(true);
  window.speechSynthesis.speak(utterance);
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

  const basicAuth = "Basic " + btoa(`${API_CONFIG.username}:${API_CONFIG.password}`);

  translateBtn.disabled = true;
  speakBtn.disabled = true;
  stopSpeaking();
  setStatus("loading", "Traduction automatique en cours...");

  try {
    const response = await fetch(API_CONFIG.url, {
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
    const translated = (data.translatedText || data.translation || "").trim();
    resultBoxEl.textContent = translated;
    speakBtn.disabled = !translated;
    setStatus("ok", "Traduit avec succès");

    if (autoSpeakToggle.checked && translated) {
      speakDarijaText(translated);
    }
  } catch (err) {
    if (err.name === "AbortError") return;
    setStatus("err", "Échec de la traduction");
    errorBoxEl.textContent = err.message || "Erreur réseau lors de l'appel au backend.";
  } finally {
    translateBtn.disabled = false;
  }
}

async function handleIncomingSelection(payload, forceEvenIfAutoOff = false) {
  if (!payload || !payload.text || payload.timestamp === lastHandledTimestamp) {
    return;
  }

  lastHandledTimestamp = payload.timestamp;
  sourceTextEl.value = payload.text;
  updateCharCount();

  if (forceEvenIfAutoOff || autoTranslateToggle.checked) {
    await translateText(payload.text);
  } else {
    setStatus("", "Texte copié/collé — cliquez sur Traduire");
  }
}

async function consumePendingTranslation(forceEvenIfAutoOff = false) {
  const { pendingTranslation } = await chrome.storage.session.get("pendingTranslation");
  await handleIncomingSelection(pendingTranslation, forceEvenIfAutoOff);
}

async function loadPreferences() {
  const prefs = await chrome.storage.local.get({
    autoTranslate: true,
    autoSpeak: false
  });
  autoTranslateToggle.checked = Boolean(prefs.autoTranslate);
  autoSpeakToggle.checked = Boolean(prefs.autoSpeak);
}

autoTranslateToggle.addEventListener("change", () => {
  chrome.storage.local.set({ autoTranslate: autoTranslateToggle.checked });
});

autoSpeakToggle.addEventListener("change", () => {
  chrome.storage.local.set({ autoSpeak: autoSpeakToggle.checked });
});

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "TRANSLATE_NOW") {
    handleIncomingSelection(message, false);
  }
});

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
  stopSpeaking();
  sourceTextEl.value = "";
  resultBoxEl.textContent = "";
  errorBoxEl.textContent = "";
  speakBtn.disabled = true;
  updateCharCount();
  setStatus("", "Prêt — sélectionnez du texte sur la page");
});

speakBtn.addEventListener("click", () => {
  if (isSpeaking) {
    stopSpeaking();
    return;
  }
  speakDarijaText(resultBoxEl.textContent);
});

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

loadPreferences().then(() => consumePendingTranslation(true));
