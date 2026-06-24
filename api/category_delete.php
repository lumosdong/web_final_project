<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

requireAdmin();

$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if ($id <= 0) {
    jsonResponse([
        'success' => false,
        'message' => '缺少有效的分类 ID。',
    ], 422);
}

$stmt = db()->prepare('DELETE FROM categories WHERE id = ?');
$stmt->execute([$id]);

jsonResponse([
    'success' => true,
    'message' => '分类删除成功。',
]);
