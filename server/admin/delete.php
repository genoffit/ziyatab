<?php
/** Kitabın silinməsi. */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

zt_require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Yalnız POST.');
}

zt_check_csrf();

$id = (int) ($_POST['id'] ?? 0);
if ($id > 0) {
    zt_db()->prepare('DELETE FROM zt_books WHERE id = ?')->execute([$id]);
}

header('Location: books.php?ok=deleted');
