<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

requireAdmin();

$data = getJsonInput();
$name = trim((string)($data['name'] ?? ''));

if ($name === '') {
    jsonResponse([
        'success' => false,
        'message' => '分类名称不能为空。',
    ], 422);
}

$stmt = db()->prepare('INSERT INTO categories (name, created_at) VALUES (?, NOW())');
$stmt->execute([$name]);

jsonResponse([
    'success' => true,
    'message' => '分类添加成功。',
]);
