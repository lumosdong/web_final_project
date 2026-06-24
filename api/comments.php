<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$postId = (int)($_GET['post_id'] ?? 0);

if ($postId <= 0) {
    jsonResponse([
        'success' => true,
        'comments' => [],
    ]);
}

$stmt = db()->prepare(
    'SELECT c.id, c.post_id, c.user_id, c.nickname, c.content, c.created_at, u.avatar AS user_avatar
     FROM comments c
     LEFT JOIN users u ON u.id = c.user_id
     WHERE c.post_id = ?
     ORDER BY c.created_at DESC'
);
$stmt->execute([$postId]);

jsonResponse([
    'success' => true,
    'comments' => $stmt->fetchAll(),
]);
