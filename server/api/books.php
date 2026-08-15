<?php
/**
 * Açıq API: dərc edilmiş kitabları JSON kimi qaytarır.
 * Tətbiq bu ünvanı çağırır: https://sizin-domen.com/ziyatab/api/books.php
 */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

$allowed = zt_config()['allowed_origins'] ?? ['*'];
$origin  = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array('*', $allowed, true)) {
    header('Access-Control-Allow-Origin: *');
} elseif ($origin !== '' && in_array($origin, $allowed, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $rows = zt_db()
        ->query('SELECT * FROM zt_books WHERE published = 1 ORDER BY sort_order ASC, id ASC')
        ->fetchAll();
} catch (Throwable $e) {
    http_response_code(500);
    error_log('ZiyaTab API error: ' . $e->getMessage());
    echo json_encode(['error' => 'server_error'], JSON_UNESCAPED_UNICODE);
    exit;
}

$books = [];
$latest = 0;

foreach ($rows as $r) {
    $pages = zt_parse_pages((string) $r['body']);
    if (!$pages) {
        continue;
    }
    $books[] = [
        'id'      => $r['slug'],
        'title'   => $r['title'],
        'author'  => $r['author'],
        'cover'   => $r['cover'],
        'color'   => $r['color'],
        'bg'      => $r['bg'],
        'age'     => $r['age'],
        'tag'     => $r['tag'],
        'minutes' => zt_estimate_minutes((string) $r['body']),
        'summary' => (string) $r['summary'],
        'pages'   => $pages,
    ];
    $latest = max($latest, strtotime((string) $r['updated_at']) ?: 0);
}

echo json_encode([
    'version'    => $latest,
    'count'      => count($books),
    'books'      => $books,
], JSON_UNESCAPED_UNICODE);
