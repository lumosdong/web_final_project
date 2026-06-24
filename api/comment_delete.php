<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();
$commentId = (int)($data['id'] ?? 0);

if ($commentId <= 0) {
    jsonResponse([
        'success' => false,
        'message' => '缺少有效的评论 ID。',
    ], 422);
}

try {
    $stmt = db()->prepare(
        'SELECT c.id, c.user_id, c.post_id, p.user_id AS post_user_id
         FROM comments c
         INNER JOIN posts p ON p.id = c.post_id
         WHERE c.id = ?
         LIMIT 1'
    );
    $stmt->execute([$commentId]);
    $comment = $stmt->fetch();

    if (!$comment) {
        jsonResponse([
            'success' => false,
            'message' => '评论不存在或已被删除。',
        ], 404);
    }

    $isCommentOwner = (int)$comment['user_id'] === (int)$user['id'];
    $isPostOwner = (int)$comment['post_user_id'] === (int)$user['id'];
    $isAdmin = ($user['role'] ?? 'user') === 'admin';

    if (!$isCommentOwner && !$isPostOwner && !$isAdmin) {
        jsonResponse([
            'success' => false,
            'message' => '只有评论作者或帖子作者可以删除这条评论。',
        ], 403);
    }

    $deleteStmt = db()->prepare('DELETE FROM comments WHERE id = ?');
    $deleteStmt->execute([$commentId]);
} catch (Throwable $exception) {
    jsonResponse([
        'success' => false,
        'message' => '删除评论失败：' . $exception->getMessage(),
    ], 500);
}

jsonResponse([
    'success' => true,
    'message' => '评论删除成功。',
]);
