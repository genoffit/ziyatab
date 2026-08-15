<?php
/**
 * İlkin kitabları (tətbiqlə gələn 6 nağıl) bazaya köçürür.
 * Mövcud slug-lar toxunulmadan saxlanılır — təkrar basmaq zərərsizdir.
 */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

zt_require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Yalnız POST.');
}

zt_check_csrf();

$path = __DIR__ . '/../seed-books.json';
if (!is_file($path)) {
    exit('seed-books.json tapılmadı. Faylı server qovluğuna yükləyin.');
}

$seed = json_decode((string) file_get_contents($path), true);
if (!is_array($seed)) {
    exit('seed-books.json oxunmadı.');
}

$db     = zt_db();
$exists = $db->prepare('SELECT id FROM zt_books WHERE slug = ?');
$insert = $db->prepare('
    INSERT INTO zt_books (slug, title, author, cover, color, bg, age, tag, summary, body, published, sort_order)
    VALUES (?,?,?,?,?,?,?,?,?,?,1,?)
');

$added = 0;
foreach ($seed as $b) {
    if (!is_array($b) || empty($b['slug']) || empty($b['title']) || empty($b['body'])) {
        continue;
    }
    $exists->execute([$b['slug']]);
    if ($exists->fetch()) {
        continue;
    }
    $insert->execute([
        $b['slug'],
        $b['title'],
        $b['author']  ?? '',
        $b['cover']   ?? '📖',
        $b['color']   ?? '#4ECDC4',
        $b['bg']      ?? '#E8FFFE',
        $b['age']     ?? '4+',
        $b['tag']     ?? 'Nağıl',
        $b['summary'] ?? '',
        $b['body'],
        (int) ($b['sort_order'] ?? 0),
    ]);
    $added++;
}

header('Location: books.php?ok=seeded&n=' . $added);
