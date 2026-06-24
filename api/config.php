<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, X-Session-Id, X-Create-Session');

//禁用默认cookie会话依赖
ini_set('session.use_cookies', '0');
ini_set('session.use_trans_sid', '0');

//请求头读sessionid
if (!empty($_SERVER['HTTP_X_SESSION_ID']) && preg_match('/^[a-zA-Z0-9,-]{8,128}$/', $_SERVER['HTTP_X_SESSION_ID'])) {
    session_id($_SERVER['HTTP_X_SESSION_ID']);
} elseif (!empty($_SERVER['HTTP_X_CREATE_SESSION']) && $_SERVER['HTTP_X_CREATE_SESSION'] === '1') {
    session_id(session_create_id());
}

session_start();

const DB_HOST = '127.0.0.1';
const DB_NAME = 'novablog';
const DB_USER = 'root';
const DB_PASS = '123456';

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $pdo;
}

function getJsonInput(): array
{
    $input = file_get_contents('php://input');
    if (!$input) {
        return $_POST ?: [];
    }

    $data = json_decode($input, true);
    return is_array($data) ? $data : [];
}

function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    $data['session_id'] = session_id();
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireLogin(): array
{
    if (empty($_SESSION['user'])) {
        jsonResponse([
            'success' => false,
            'message' => '请先登录后再操作。',
        ], 401);
    }

    return $_SESSION['user'];
}

function requireAdmin(): array
{
    $user = requireLogin();

    if (($user['role'] ?? 'user') !== 'admin') {
        jsonResponse([
            'success' => false,
            'message' => '只有管理员可以执行该操作。',
        ], 403);
    }

    return $user;
}
