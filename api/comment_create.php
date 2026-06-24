<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();
$postId = (int)($data['post_id'] ?? 0);
$content = trim((string)($data['content'] ?? ''));

if ($postId <= 0 || $content === '') {
    jsonResponse([
        'success' => false,
        'message' => '请填写完整评论信息。',
    ], 422);
}

$stmt = db()->prepare('INSERT INTO comments (post_id, user_id, nickname, content, created_at) VALUES (?, ?, ?, ?, NOW())');
$stmt->execute([$postId, (int)$user['id'], $user['username'], $content]);

jsonResponse([
    'success' => true,
    'message' => '评论发布成功。',
]);
