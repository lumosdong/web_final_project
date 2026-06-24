<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$_SESSION = [];
session_destroy();

jsonResponse([
    'success' => true,
    'message' => '已退出登录。',
]);
