#!/usr/bin/env python3
"""Client Python du service Darija Translator (EN -> Darija)."""
from __future__ import annotations

import argparse
import os
import sys
import tempfile

import requests

DEFAULT_URL = "http://localhost:8080"
DEFAULT_SOURCE = "English"
DEFAULT_TARGET = "Moroccan Arabic Dialect (Darija)"
TIMEOUT_SECONDS = 30


class TranslatorError(Exception):
    """Erreur renvoyée par le service, ou backend injoignable."""


class TranslatorClient:
    """Appelle POST /api/translate avec Basic Auth.

    Configuration : arguments explicites, sinon variables d'environnement
    TRANSLATOR_URL, TRANSLATOR_USERNAME et TRANSLATOR_PASSWORD (obligatoire).
    """

    def __init__(self, base_url=None, username=None, password=None,
                 session=None, timeout=TIMEOUT_SECONDS):
        self.base_url = (base_url or os.getenv("TRANSLATOR_URL") or DEFAULT_URL).rstrip("/")
        username = username or os.getenv("TRANSLATOR_USERNAME") or "translator"
        password = password or os.getenv("TRANSLATOR_PASSWORD")
        if not password:
            raise TranslatorError("Mot de passe manquant : définissez TRANSLATOR_PASSWORD.")

        self.session = session or requests.Session()
        self.session.auth = (username, password)
        self.timeout = timeout

    @property
    def endpoint(self) -> str:
        return f"{self.base_url}/api/translate"

    def translate(self, text, source=DEFAULT_SOURCE, target=DEFAULT_TARGET) -> str:
        text = (text or "").strip()
        if not text:
            raise ValueError("Le texte est vide.")

        payload = {"text": text, "sourceLanguage": source, "targetLanguage": target}
        try:
            resp = self.session.post(self.endpoint, json=payload, timeout=self.timeout)
        except requests.RequestException as exc:
            raise TranslatorError(f"Backend injoignable : {exc}") from exc

        if resp.status_code != 200:
            raise TranslatorError(f"Erreur HTTP {resp.status_code} : {resp.text}")
        return resp.json()["translatedText"]


def listen() -> str:
    """Dictée : capture le micro et renvoie le texte anglais reconnu (nécessite PyAudio)."""
    import speech_recognition as sr

    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        print("Parlez maintenant...")
        recognizer.adjust_for_ambient_noise(source, duration=0.5)
        audio = recognizer.listen(source, timeout=5, phrase_time_limit=15)
    return recognizer.recognize_google(audio, language="en-US")


def speak(text: str, lang: str = "ar") -> None:
    """Lecture à voix haute : génère un MP3 (gTTS) et l'ouvre avec le lecteur par défaut."""
    from gtts import gTTS

    path = os.path.join(tempfile.gettempdir(), "darija.mp3")
    gTTS(text=text, lang=lang).save(path)
    if sys.platform == "win32":
        os.startfile(path)  # type: ignore[attr-defined]
    elif sys.platform == "darwin":
        os.system(f"open '{path}'")
    else:
        os.system(f"xdg-open '{path}'")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Client Python : traduction EN -> Darija")
    parser.add_argument("text", nargs="?", help="Texte à traduire")
    parser.add_argument("--listen", action="store_true", help="Dicter le texte au micro")
    parser.add_argument("--speak", action="store_true", help="Lire la traduction à voix haute")
    parser.add_argument("--source", default=DEFAULT_SOURCE, help="Langue source")
    parser.add_argument("--target", default=DEFAULT_TARGET, help="Langue cible")
    parser.add_argument("--url", help="URL du backend (défaut : TRANSLATOR_URL ou localhost:8080)")
    return parser


def main(argv=None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        client = TranslatorClient(base_url=args.url)
        text = listen() if args.listen else args.text
        if not text:
            parser.error("Fournissez un texte ou utilisez --listen")
        result = client.translate(text, args.source, args.target)
    except (TranslatorError, ValueError) as exc:
        print(f"Erreur : {exc}", file=sys.stderr)
        return 1

    print(f"Source : {text}")
    print(f"Darija : {result}")

    if args.speak:
        speak(result)
    return 0


if __name__ == "__main__":
    sys.exit(main())
