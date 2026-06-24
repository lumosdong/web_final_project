<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();
$id = (int)($data['id'] ?? 0);

if ($id <= 0) {
    jsonResponse([
        'success' => false,
        'message' => '缺少有效的文章 ID。',
    ], 422);
}

try {
    $ownerStmt = db()->prepare('SELECT user_id FROM posts WHERE id = ? LIMIT 1');
    $ownerStmt->execute([$id]);
    $post = $ownerStmt->fetch();

    if (!$post) {
        jsonResponse([
            'success' => false,
            'message' => '要删除的文章不存在。',
        ], 404);
    }

    $isAdmin = ($user['role'] ?? 'user') === 'admin';
    if (!$isAdmin && (int)$post['user_id'] !== (int)$user['id']) {
        jsonResponse([
            'success' => false,
            'message' => '你只能删除自己发布的文章。',
        ], 403);
    }

    $stmt = db()->prepare('DELETE FROM posts WHERE id = ?');
    $stmt->execute([$id]);
} catch (Throwable $exception) {
    jsonResponse([
        'success' => false,
        'message' => '文章删除失败：' . $exception->getMessage(),
    ], 500);
}

jsonResponse([
    'success' => true,
    'message' => '文章删除成功。',
]);
