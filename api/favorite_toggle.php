<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();
$postId = (int)($data['post_id'] ?? 0);

if ($postId <= 0) {
    jsonResponse([
        'success' => false,
        'message' => '缺少有效的文章 ID。',
    ], 422);
}

$pdo = db();
$check = $pdo->prepare('SELECT id FROM favorites WHERE user_id = ? AND post_id = ? LIMIT 1');
$check->execute([$user['id'], $postId]);
$existing = $check->fetch();

if ($existing) {
    $delete = $pdo->prepare('DELETE FROM favorites WHERE id = ?');
    $delete->execute([$existing['id']]);
} else {
    $insert = $pdo->prepare('INSERT INTO favorites (user_id, post_id, created_at) VALUES (?, ?, NOW())');
    $insert->execute([$user['id'], $postId]);
}

$stmt = $pdo->prepare('SELECT id, user_id, post_id, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC');
$stmt->execute([$user['id']]);

jsonResponse([
    'success' => true,
    'favorites' => $stmt->fetchAll(),
]);
