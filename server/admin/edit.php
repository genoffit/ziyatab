<?php
/** Kitab əlavə etmə / redaktə forması. */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

$ztAdmin = zt_require_admin();

$id    = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$error = '';

$book = [
    'id' => 0, 'slug' => '', 'title' => '', 'author' => '', 'cover' => '📖',
    'color' => '#4ECDC4', 'bg' => '#E8FFFE', 'age' => '4+', 'tag' => 'Nağıl',
    'summary' => '', 'body' => '', 'published' => 1, 'sort_order' => 0,
];

if ($id) {
    $stmt = zt_db()->prepare('SELECT * FROM zt_books WHERE id = ?');
    $stmt->execute([$id]);
    $found = $stmt->fetch();
    if (!$found) {
        http_response_code(404);
        exit('Kitab tapılmadı.');
    }
    $book = $found;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    zt_check_csrf();

    foreach (['title', 'author', 'cover', 'color', 'bg', 'age', 'tag', 'summary', 'body'] as $f) {
        $book[$f] = trim((string) ($_POST[$f] ?? ''));
    }
    $book['published']  = isset($_POST['published']) ? 1 : 0;
    $book['sort_order'] = (int) ($_POST['sort_order'] ?? 0);

    $pages = zt_parse_pages($book['body']);

    if ($book['title'] === '') {
        $error = 'Başlıq boş ola bilməz.';
    } elseif (!$pages) {
        $error = 'Kitab mətni boş ola bilməz.';
    } elseif (!preg_match('/^#[0-9A-Fa-f]{6}$/', $book['color']) || !preg_match('/^#[0-9A-Fa-f]{6}$/', $book['bg'])) {
        $error = 'Rənglər #RRGGBB formatında olmalıdır.';
    } else {
        $slug = $book['slug'] !== '' ? $book['slug'] : zt_slugify($book['title']);

        // Slug təkrarlanırsa sonuna nömrə əlavə edilir.
        $check = zt_db()->prepare('SELECT id FROM zt_books WHERE slug = ? AND id <> ?');
        $base  = $slug;
        $n     = 2;
        while (true) {
            $check->execute([$slug, $id]);
            if (!$check->fetch()) {
                break;
            }
            $slug = $base . '-' . $n++;
        }
        $book['slug'] = $slug;

        $params = [
            $book['slug'], $book['title'], $book['author'], $book['cover'],
            $book['color'], $book['bg'], $book['age'], $book['tag'],
            $book['summary'], $book['body'], $book['published'], $book['sort_order'],
        ];

        if ($id) {
            $params[] = $id;
            zt_db()->prepare('
                UPDATE zt_books SET slug=?, title=?, author=?, cover=?, color=?, bg=?,
                       age=?, tag=?, summary=?, body=?, published=?, sort_order=?
                WHERE id=?
            ')->execute($params);
        } else {
            zt_db()->prepare('
                INSERT INTO zt_books (slug, title, author, cover, color, bg,
                       age, tag, summary, body, published, sort_order)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
            ')->execute($params);
        }

        header('Location: books.php?ok=saved');
        exit;
    }
}

$pageCount = count(zt_parse_pages((string) $book['body']));

$ztTitle = $id ? 'Kitabı redaktə et' : 'Yeni kitab';
require __DIR__ . '/header.php';
?>

<?php if ($error): ?><div class="msg err"><?= e($error) ?></div><?php endif; ?>

<form method="post">
  <input type="hidden" name="csrf" value="<?= e(zt_csrf_token()) ?>">

  <div class="card">
    <div class="row">
      <div class="field" style="grid-column:1/-1">
        <label for="title">Başlıq</label>
        <input id="title" type="text" name="title" required value="<?= e($book['title']) ?>">
      </div>
      <div class="field">
        <label for="author">Müəllif</label>
        <input id="author" type="text" name="author" value="<?= e($book['author']) ?>"
               placeholder="Xalq nağılı">
      </div>
      <div class="field">
        <label for="cover">Üz emojisi</label>
        <input id="cover" type="text" name="cover" maxlength="8" value="<?= e($book['cover']) ?>">
      </div>
      <div class="field">
        <label for="age">Yaş</label>
        <input id="age" type="text" name="age" value="<?= e($book['age']) ?>" placeholder="5+">
      </div>
      <div class="field">
        <label for="tag">Kateqoriya</label>
        <input id="tag" type="text" name="tag" value="<?= e($book['tag']) ?>" placeholder="Nağıl">
      </div>
      <div class="field">
        <label for="color">Əsas rəng</label>
        <input id="color" type="text" name="color" value="<?= e($book['color']) ?>" placeholder="#4ECDC4">
      </div>
      <div class="field">
        <label for="bg">Fon rəngi</label>
        <input id="bg" type="text" name="bg" value="<?= e($book['bg']) ?>" placeholder="#E8FFFE">
      </div>
      <div class="field">
        <label for="sort_order">Sıra</label>
        <input id="sort_order" type="number" name="sort_order" value="<?= (int) $book['sort_order'] ?>">
      </div>
    </div>

    <div class="field">
      <label for="summary">Qısa təsvir</label>
      <input id="summary" type="text" name="summary" value="<?= e($book['summary']) ?>"
             placeholder="Kitabxanada kartın altında görünən bir cümlə">
    </div>

    <div class="field" style="margin-bottom:0">
      <label>
        <input type="checkbox" name="published" style="width:auto"
               <?= $book['published'] ? 'checked' : '' ?>>
        Tətbiqdə göstərilsin
      </label>
    </div>
  </div>

  <div class="card">
    <div class="field" style="margin-bottom:8px">
      <label for="body">Kitab mətni</label>
      <textarea id="body" name="body" required><?= e($book['body']) ?></textarea>
      <div class="hint">
        Abzasları <strong>boş sətirlə</strong> ayırın.
        Səhifəni bitirmək üçün ayrıca sətirdə <code>---</code> yazın.
        Heç bir <code>---</code> yoxdursa, hər 3 abzas bir səhifəyə yığılır.
        <?php if ($pageCount): ?>
          <br>Hazırkı mətn <strong><?= $pageCount ?></strong> səhifədir.
        <?php endif; ?>
      </div>
    </div>
  </div>

  <div class="actions">
    <button class="btn" type="submit">Yadda saxla</button>
    <a class="btn ghost" href="books.php">Ləğv et</a>
  </div>
</form>

</div></body></html>
