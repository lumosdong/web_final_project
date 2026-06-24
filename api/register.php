<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$data = getJsonInput();
$username = trim((string)($data['username'] ?? ''));
$password = trim((string)($data['password'] ?? ''));

if (strlen($username) < 3 || strlen($password) < 6) {
    jsonResponse([
        'success' => false,
        'message' => '用户名至少 3 个字符，密码至少 6 位。',
    ], 422);
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);

if ($stmt->fetch()) {
    jsonResponse([
        'success' => false,
        'message' => '该用户名已存在，请更换一个。',
    ], 409);
}

$insert = $pdo->prepare('INSERT INTO users (username, password_hash, role, created_at) VALUES (?, ?, ?, NOW())');
$insert->execute([$username, password_hash($password, PASSWORD_DEFAULT), 'user']);

$user = [
    'id' => (int)$pdo->lastInsertId(),
    'username' => $username,
    'role' => 'user',
    'avatar' => '',
    'bio' => '',
];

$_SESSION['user'] = $user;

jsonResponse([
    'success' => true,
    'message' => '注册成功。',
    'user' => $user,
]);
