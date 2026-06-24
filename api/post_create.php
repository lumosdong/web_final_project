<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();

$title = trim((string)($data['title'] ?? ''));
$categoryId = (int)($data['category_id'] ?? 0);
$summary = trim((string)($data['summary'] ?? ''));
$content = trim((string)($data['content'] ?? ''));

if ($title === '' || $categoryId <= 0 || $summary === '' || strlen($content) < 20) {
    jsonResponse([
        'success' => false,
        'message' => '请完整填写文章内容后再提交。',
    ], 422);
}

try {
    $stmt = db()->prepare(
        'INSERT INTO posts (user_id, category_id, title, summary, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())'
    );
    $stmt->execute([$user['id'], $categoryId, $title, $summary, $content]);
} catch (Throwable $exception) {
    jsonResponse([
        'success' => false,
        'message' => '文章保存失败：' . $exception->getMessage(),
    ], 500);
}

jsonResponse([
    'success' => true,
    'message' => '文章发布成功。',
]);
