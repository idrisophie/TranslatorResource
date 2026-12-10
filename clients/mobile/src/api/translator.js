import { encode as btoa } from 'base-64';

export const DEFAULT_SOURCE = 'English';
export const DEFAULT_TARGET = 'Moroccan Arabic Dialect (Darija)';

/**
 * Appelle POST /api/translate avec Basic Auth.
 * fetchImpl est injectable pour les tests.
 */
export async function translateText({ url, username, password, text, fetchImpl = fetch }) {
  const cleanText = (text || '').trim();
  if (!cleanText) throw new Error('Le texte est vide.');
  if (!url) throw new Error("L'URL du backend est manquante.");
  if (!password) throw new Error('Renseignez le mot de passe.');

  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + btoa(`${username}:${password}`),
      },
      body: JSON.stringify({
        text: cleanText,
        sourceLanguage: DEFAULT_SOURCE,
        targetLanguage: DEFAULT_TARGET,
      }),
    });
  } catch {
    throw new Error('Backend injoignable. Vérifiez l’URL et la connexion Wi-Fi.');
  }

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Erreur ${response.status}${body ? ' : ' + body : ''}`);
  }

  const data = await response.json();
  return data.translatedText ?? '';
}
