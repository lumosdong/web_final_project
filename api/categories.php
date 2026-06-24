<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$stmt = db()->query('SELECT id, name, created_at FROM categories ORDER BY id DESC');

jsonResponse([
    'success' => true,
    'categories' => $stmt->fetchAll(),
]);
