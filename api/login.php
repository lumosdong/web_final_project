<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$data = getJsonInput();
$username = trim((string)($data['username'] ?? ''));
$password = trim((string)($data['password'] ?? ''));

$stmt = db()->prepare('SELECT id, username, password_hash, role, avatar, bio FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    jsonResponse([
        'success' => false,
        'message' => '用户名或密码错误。',
    ], 401);
}

$sessionUser = [
    'id' => (int)$user['id'],
    'username' => $user['username'],
    'role' => $user['role'],
    'avatar' => $user['avatar'] ?? '',
    'bio' => $user['bio'] ?? '',
];

$_SESSION['user'] = $sessionUser;

jsonResponse([
    'success' => true,
    'message' => '登录成功。',
    'user' => $sessionUser,
]);
