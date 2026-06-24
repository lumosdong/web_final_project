<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$sql = <<<SQL
SELECT
  p.id,
  p.user_id,
  p.category_id,
  p.title,
  p.summary,
  p.content,
  p.created_at,
  p.updated_at,
  u.username AS author_name,
  u.role AS author_role,
  u.avatar AS author_avatar,
  u.bio AS author_bio,
  COUNT(DISTINCT c.id) AS comment_count,
  COUNT(DISTINCT l.id) AS like_count
FROM posts p
LEFT JOIN users u ON u.id = p.user_id
LEFT JOIN comments c ON c.post_id = p.id
LEFT JOIN likes l ON l.post_id = p.id
GROUP BY p.id
ORDER BY p.created_at DESC
SQL;

$stmt = db()->query($sql);

jsonResponse([
    'success' => true,
    'posts' => $stmt->fetchAll(),
]);
