<?php
declare(strict_types=1);

require __DIR__ . '/TranslatorClient.php';

$config = is_file(__DIR__ . '/config.php')
    ? require __DIR__ . '/config.php'
    : require __DIR__ . '/config.example.php';

$text = trim((string) ($_POST['text'] ?? ''));
$result = null;
$error = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $result = (new TranslatorClient($config))->translate($text);
    } catch (Throwable $e) {
        $error = $e->getMessage();
    }
}
?>
<!doctype html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client PHP - Darija Translator</title>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; color: #0f172a; }
        h1 { font-size: 20px; }
        textarea { width: 100%; min-height: 96px; padding: 10px; font: inherit; border: 1px solid #cbd5e1; border-radius: 8px; }
        button { margin-top: 8px; padding: 8px 16px; font: inherit; font-weight: 600; background: #4338ca; color: #fff; border: 0; border-radius: 8px; cursor: pointer; }
        .error { color: #b91c1c; background: #fee2e2; padding: 10px; border-radius: 8px; margin-top: 12px; white-space: pre-wrap; }
        .result { margin-top: 16px; padding: 14px; font-size: 18px; line-height: 1.8; background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 8px; direction: rtl; text-align: right; white-space: pre-wrap; }
    </style>
</head>
<body>
    <h1>Traduction EN → Darija (client PHP)</h1>

    <form method="post">
        <textarea name="text" placeholder="Écrivez un texte en anglais..."><?= htmlspecialchars($text, ENT_QUOTES, 'UTF-8') ?></textarea>
        <button type="submit">Traduire</button>
    </form>

    <?php if ($error !== null): ?>
        <div class="error"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
    <?php endif; ?>

    <?php if ($result !== null): ?>
        <div class="result"><?= htmlspecialchars($result, ENT_QUOTES, 'UTF-8') ?></div>
    <?php endif; ?>
</body>
</html>
