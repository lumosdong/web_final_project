<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();

$stmt = db()->prepare('SELECT id, user_id, post_id, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC');
$stmt->execute([$user['id']]);

jsonResponse([
    'success' => true,
    'favorites' => $stmt->fetchAll(),
]);
