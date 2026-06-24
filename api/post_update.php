<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();

$id = (int)($data['id'] ?? 0);
$title = trim((string)($data['title'] ?? ''));
$categoryId = (int)($data['category_id'] ?? 0);
$summary = trim((string)($data['summary'] ?? ''));
$content = trim((string)($data['content'] ?? ''));

if ($id <= 0 || $title === '' || $categoryId <= 0 || $summary === '' || strlen($content) < 20) {
    jsonResponse([
        'success' => false,
        'message' => '文章更新参数不完整。',
    ], 422);
}

try {
    $ownerStmt = db()->prepare('SELECT user_id FROM posts WHERE id = ? LIMIT 1');
    $ownerStmt->execute([$id]);
    $post = $ownerStmt->fetch();

    if (!$post) {
        jsonResponse([
            'success' => false,
            'message' => '要编辑的文章不存在。',
        ], 404);
    }

    $isAdmin = ($user['role'] ?? 'user') === 'admin';
    if (!$isAdmin && (int)$post['user_id'] !== (int)$user['id']) {
        jsonResponse([
            'success' => false,
            'message' => '你只能编辑自己发布的文章。',
        ], 403);
    }

    $stmt = db()->prepare(
        'UPDATE posts SET category_id = ?, title = ?, summary = ?, content = ?, updated_at = NOW() WHERE id = ?'
    );
    $stmt->execute([$categoryId, $title, $summary, $content, $id]);
} catch (Throwable $exception) {
    jsonResponse([
        'success' => false,
        'message' => '文章更新失败：' . $exception->getMessage(),
    ], 500);
}

jsonResponse([
    'success' => true,
    'message' => '文章修改成功。',
]);
