<?php
declare(strict_types=1);

final class TranslatorException extends RuntimeException {}

/**
 * Client PHP pour le service Darija Translator (POST /api/translate, Basic Auth).
 * Transport : flux PHP natifs par défaut, cURL si l'extension est chargée et demandée.
 */
final class TranslatorClient
{
    private const ENDPOINT = '/api/translate';

    private string $baseUrl;
    private string $authHeader;
    private int $timeout;
    private string $transport;

    public function __construct(array $config)
    {
        $password = (string) ($config['password'] ?? '');
        if ($password === '') {
            throw new TranslatorException(
                'Mot de passe manquant : définissez TRANSLATOR_PASSWORD ou renseignez config.php.'
            );
        }

        $this->baseUrl = rtrim((string) ($config['base_url'] ?? 'http://localhost:8080'), '/');
        $username = (string) ($config['username'] ?? 'translator');
        $this->authHeader = 'Authorization: Basic ' . base64_encode($username . ':' . $password);
        $this->timeout = (int) ($config['timeout'] ?? 30);

        $transport = $config['transport'] ?? 'stream';
        $this->transport = ($transport === 'curl' && extension_loaded('curl')) ? 'curl' : 'stream';
    }

    public function translate(
        string $text,
        string $source = 'English',
        string $target = 'Moroccan Arabic Dialect (Darija)'
    ): string {
        $text = trim($text);
        if ($text === '') {
            throw new InvalidArgumentException('Le texte est vide.');
        }

        $payload = json_encode([
            'text' => $text,
            'sourceLanguage' => $source,
            'targetLanguage' => $target,
        ], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

        $headers = ['Content-Type: application/json', 'Accept: application/json', $this->authHeader];

        [$status, $body] = $this->transport === 'curl'
            ? $this->postWithCurl($payload, $headers)
            : $this->postWithStream($payload, $headers);

        if ($status !== 200) {
            throw new TranslatorException("Erreur HTTP $status : $body", $status);
        }

        $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        return (string) ($data['translatedText'] ?? '');
    }

    private function url(): string
    {
        return $this->baseUrl . self::ENDPOINT;
    }

    private function postWithStream(string $payload, array $headers): array
    {
        $context = stream_context_create(['http' => [
            'method' => 'POST',
            'header' => implode("\r\n", $headers),
            'content' => $payload,
            'timeout' => $this->timeout,
            'ignore_errors' => true, // récupère aussi le corps des réponses 4xx/5xx
        ]]);

        $body = @file_get_contents($this->url(), false, $context);
        if ($body === false) {
            throw new TranslatorException('Backend injoignable : ' . $this->url());
        }

        $status = 0;
        foreach ($http_response_header ?? [] as $line) {
            if (preg_match('#^HTTP/\S+\s+(\d{3})#', $line, $m)) {
                $status = (int) $m[1];
            }
        }
        return [$status, $body];
    }

    private function postWithCurl(string $payload, array $headers): array
    {
        $ch = curl_init($this->url());
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
        ]);

        $body = curl_exec($ch);
        if ($body === false) {
            $err = curl_error($ch);
            curl_close($ch);
            throw new TranslatorException("Backend injoignable : $err");
        }

        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        return [$status, (string) $body];
    }
}
