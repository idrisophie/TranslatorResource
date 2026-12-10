import json

import pytest
import requests
import responses

from client import DEFAULT_TARGET, TranslatorClient, TranslatorError

URL = "http://localhost:8080/api/translate"


@pytest.fixture
def client():
    return TranslatorClient(base_url="http://localhost:8080", username="translator", password="secret")


@responses.activate
def test_translate_returns_translated_text(client):
    responses.add(responses.POST, URL, json={"translatedText": "صباح الخير"}, status=200)
    assert client.translate("Good morning") == "صباح الخير"


@responses.activate
def test_request_has_basic_auth_and_payload(client):
    responses.add(responses.POST, URL, json={"translatedText": "x"}, status=200)
    client.translate("Hello")

    request = responses.calls[0].request
    assert request.headers["Authorization"].startswith("Basic ")
    body = json.loads(request.body)
    assert body["text"] == "Hello"
    assert body["targetLanguage"] == DEFAULT_TARGET


@responses.activate
def test_unauthorized_raises_translator_error(client):
    responses.add(responses.POST, URL, json={"status": 401}, status=401)
    with pytest.raises(TranslatorError, match="401"):
        client.translate("Hello")


@responses.activate
def test_service_unavailable_raises_translator_error(client):
    responses.add(responses.POST, URL, body="Service Gemini indisponible", status=503)
    with pytest.raises(TranslatorError, match="503"):
        client.translate("Hello")


@responses.activate
def test_network_error_raises_translator_error(client):
    responses.add(responses.POST, URL, body=requests.ConnectionError("boom"))
    with pytest.raises(TranslatorError, match="injoignable"):
        client.translate("Hello")


def test_empty_text_raises_value_error_without_request(client):
    with pytest.raises(ValueError):
        client.translate("   ")


def test_missing_password_raises_error(monkeypatch):
    monkeypatch.delenv("TRANSLATOR_PASSWORD", raising=False)
    with pytest.raises(TranslatorError, match="TRANSLATOR_PASSWORD"):
        TranslatorClient(base_url="http://localhost:8080", username="translator")
