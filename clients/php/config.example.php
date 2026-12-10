<?php
// Copiez ce fichier en config.php (non versionné) puis adaptez les valeurs.
// Chaque valeur peut venir d'une variable d'environnement : le mot de passe
// n'est alors jamais écrit dans un fichier du dépôt.
return [
    'base_url'  => getenv('TRANSLATOR_URL') ?: 'http://localhost:8080',
    'username'  => getenv('TRANSLATOR_USERNAME') ?: 'translator',
    'password'  => getenv('TRANSLATOR_PASSWORD') ?: '',
    'timeout'   => 30,
    // 'stream' : flux PHP natifs, aucune extension requise
    // 'curl'   : utilise l'extension curl si elle est chargée, sinon retour automatique à 'stream'
    'transport' => 'stream',
];
