import { translateText, DEFAULT_TARGET } from '../src/api/translator';

const URL = 'http://192.168.1.10:8080/api/translate';

describe('translateText', () => {
  it('renvoie translatedText et envoie Basic Auth', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ translatedText: 'صباح الخير' }),
    });

    const result = await translateText({
      url: URL, username: 'translator', password: 'secret', text: 'Good morning', fetchImpl,
    });

    expect(result).toBe('صباح الخير');
    const [calledUrl, options] = fetchImpl.mock.calls[0];
    expect(calledUrl).toBe(URL);
    expect(options.headers.Authorization).toMatch(/^Basic /);
    expect(JSON.parse(options.body).targetLanguage).toBe(DEFAULT_TARGET);
  });

  it('lève une erreur explicite sur 401', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: false, status: 401, text: async () => '' });

    await expect(
      translateText({ url: URL, username: 'x', password: 'y', text: 'Hi', fetchImpl }),
    ).rejects.toThrow('Erreur 401');
  });

  it('refuse un texte vide sans appeler le réseau', async () => {
    const fetchImpl = jest.fn();

    await expect(
      translateText({ url: URL, username: 'x', password: 'y', text: '   ', fetchImpl }),
    ).rejects.toThrow('vide');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('signale un backend injoignable', async () => {
    const fetchImpl = jest.fn().mockRejectedValue(new TypeError('Network request failed'));

    await expect(
      translateText({ url: URL, username: 'x', password: 'y', text: 'Hi', fetchImpl }),
    ).rejects.toThrow('injoignable');
  });
});
