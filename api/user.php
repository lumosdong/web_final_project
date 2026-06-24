<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$sessionUser = $_SESSION['user'] ?? null;

if ($sessionUser) {
    $stmt = db()->prepare('SELECT id, username, role, avatar, bio FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([(int)$sessionUser['id']]);
    $freshUser = $stmt->fetch();
    if ($freshUser) {
        $_SESSION['user'] = [
            'id' => (int)$freshUser['id'],
            'username' => $freshUser['username'],
            'role' => $freshUser['role'],
            'avatar' => $freshUser['avatar'] ?? '',
            'bio' => $freshUser['bio'] ?? '',
        ];
    }
}

jsonResponse([
    'success' => true,
    'user' => $_SESSION['user'] ?? null,
]);
