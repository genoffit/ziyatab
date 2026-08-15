<?php
/**
 * Ortaq kitabxana: baza bağlantısı, sxem, autentifikasiya və köməkçilər.
 */

declare(strict_types=1);

const ZT_PAGE_BREAK = '---';

function zt_config(): array
{
    static $config = null;
    if ($config === null) {
        $path = __DIR__ . '/config.php';
        if (!is_file($path)) {
            http_response_code(500);
            exit('config.php tapılmadı. config.example.php faylını config.php adı ilə kopyalayın.');
        }
        $config = require $path;
    }
    return $config;
}

function zt_db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = zt_config();
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $c['db_host'], $c['db_name']);
        try {
            $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'], [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            http_response_code(500);
            error_log('ZiyaTab DB error: ' . $e->getMessage());
            exit('Verilənlər bazasına qoşulmaq mümkün olmadı. config.php məlumatlarını yoxlayın.');
        }
        zt_migrate($pdo);
    }
    return $pdo;
}

/** Cədvəllər yoxdursa yaradır — ayrıca quraşdırma addımı tələb olunmur. */
function zt_migrate(PDO $pdo): void
{
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS zt_books (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            slug        VARCHAR(100)  NOT NULL UNIQUE,
            title       VARCHAR(200)  NOT NULL,
            author      VARCHAR(200)  NOT NULL DEFAULT '',
            cover       VARCHAR(16)   NOT NULL DEFAULT '📖',
            color       VARCHAR(9)    NOT NULL DEFAULT '#4ECDC4',
            bg          VARCHAR(9)    NOT NULL DEFAULT '#E8FFFE',
            age         VARCHAR(16)   NOT NULL DEFAULT '4+',
            tag         VARCHAR(40)   NOT NULL DEFAULT 'Nağıl',
            summary     TEXT          NULL,
            body        MEDIUMTEXT    NOT NULL,
            published   TINYINT(1)    NOT NULL DEFAULT 1,
            sort_order  INT           NOT NULL DEFAULT 0,
            created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS zt_admins (
            id            INT AUTO_INCREMENT PRIMARY KEY,
            username      VARCHAR(60)  NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

/* ── Mətn emalı ──────────────────────────────────────────── */

/**
 * Xam mətni səhifələrə bölür.
 * "---" sətri səhifəni bitirir; boş sətir abzasları ayırır.
 * Heç bir "---" yoxdursa, hər 3 abzas bir səhifəyə yığılır.
 */
function zt_parse_pages(string $body): array
{
    $body = str_replace(["\r\n", "\r"], "\n", trim($body));
    if ($body === '') {
        return [];
    }

    $hasBreaks = (bool) preg_match('/^\s*' . preg_quote(ZT_PAGE_BREAK, '/') . '\s*$/m', $body);
    $chunks = $hasBreaks
        ? preg_split('/^\s*' . preg_quote(ZT_PAGE_BREAK, '/') . '\s*$/m', $body)
        : [$body];

    $pages = [];
    foreach ($chunks as $chunk) {
        $paras = array_values(array_filter(
            array_map('trim', preg_split("/\n\s*\n/", trim($chunk))),
            static fn($p) => $p !== ''
        ));
        if (!$paras) {
            continue;
        }
        if ($hasBreaks) {
            $pages[] = $paras;
        } else {
            foreach (array_chunk($paras, 3) as $group) {
                $pages[] = $group;
            }
        }
    }
    return $pages;
}

/** Oxu müddətini təxmin edir (uşaq oxu sürəti ~60 söz/dəqiqə). */
function zt_estimate_minutes(string $body): int
{
    $words = preg_split('/\s+/u', trim($body), -1, PREG_SPLIT_NO_EMPTY);
    return max(1, (int) ceil(count($words) / 60));
}

/** Başlıqdan URL üçün yararlı slug düzəldir. */
function zt_slugify(string $text): string
{
    $map = [
        'ə'=>'e','ç'=>'c','ğ'=>'g','ı'=>'i','ö'=>'o','ş'=>'s','ü'=>'u',
        'Ə'=>'e','Ç'=>'c','Ğ'=>'g','İ'=>'i','Ö'=>'o','Ş'=>'s','Ü'=>'u',
    ];
    $text = strtr($text, $map);
    $text = mb_strtolower($text, 'UTF-8');
    $text = preg_replace('/[^a-z0-9]+/u', '-', $text) ?? '';
    $text = trim($text, '-');
    return $text !== '' ? substr($text, 0, 90) : 'kitab-' . bin2hex(random_bytes(3));
}

/* ── Autentifikasiya ─────────────────────────────────────── */

function zt_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => $https,
    ]);
    session_start();
}

function zt_admin_count(): int
{
    return (int) zt_db()->query('SELECT COUNT(*) FROM zt_admins')->fetchColumn();
}

function zt_current_admin(): ?array
{
    zt_session_start();
    if (empty($_SESSION['admin_id'])) {
        return null;
    }
    $stmt = zt_db()->prepare('SELECT id, username FROM zt_admins WHERE id = ?');
    $stmt->execute([$_SESSION['admin_id']]);
    return $stmt->fetch() ?: null;
}

function zt_require_admin(): array
{
    $admin = zt_current_admin();
    if (!$admin) {
        header('Location: index.php');
        exit;
    }
    return $admin;
}

/* ── CSRF ────────────────────────────────────────────────── */

function zt_csrf_token(): string
{
    zt_session_start();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function zt_check_csrf(): void
{
    zt_session_start();
    $sent = $_POST['csrf'] ?? '';
    if (!is_string($sent) || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
        http_response_code(400);
        exit('Sessiya vaxtı bitib. Səhifəni yeniləyib yenidən cəhd edin.');
    }
}

function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
