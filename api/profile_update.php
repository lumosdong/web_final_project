<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = requireLogin();
$data = getJsonInput();
$username = trim((string)($data['username'] ?? $user['username']));
$avatar = trim((string)($data['avatar'] ?? ''));
$bio = trim((string)($data['bio'] ?? ''));

if (strlen($username) < 3) {
    jsonResponse([
        'success' => false,
        'message' => '用户名至少 3 个字符。',
    ], 422);
}

if (strlen($bio) > 255) {
    jsonResponse([
        'success' => false,
        'message' => '个人简介不能超过 255 个字符。',
    ], 422);
}

$check = db()->prepare('SELECT id FROM users WHERE username = ? AND id <> ? LIMIT 1');
$check->execute([$username, $user['id']]);
if ($check->fetch()) {
    jsonResponse([
        'success' => false,
        'message' => '该用户名已被占用，请更换一个。',
    ], 409);
}

$stmt = db()->prepare('UPDATE users SET username = ?, avatar = ?, bio = ? WHERE id = ?');
$stmt->execute([$username, $avatar, $bio, $user['id']]);

$updatedUser = [
    'id' => $user['id'],
    'username' => $username,
    'role' => $user['role'],
    'avatar' => $avatar,
    'bio' => $bio,
];

$_SESSION['user'] = $updatedUser;

jsonResponse([
    'success' => true,
    'message' => '个人简介已保存。',
    'user' => $updatedUser,
]);
