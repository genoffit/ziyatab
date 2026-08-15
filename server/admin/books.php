<?php
/** Kitab siyahısı. */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

$ztAdmin = zt_require_admin();
$books   = zt_db()->query('SELECT * FROM zt_books ORDER BY sort_order ASC, id ASC')->fetchAll();

$notice = match ($_GET['ok'] ?? '') {
    'saved'   => 'Kitab yadda saxlanıldı.',
    'deleted' => 'Kitab silindi.',
    'seeded'  => sprintf('%d ilkin kitab əlavə edildi.', (int) ($_GET['n'] ?? 0)),
    default   => '',
};

$ztTitle = 'ZiyaTab Admin — kitablar';
require __DIR__ . '/header.php';
?>

<?php if ($notice): ?><div class="msg ok"><?= e($notice) ?></div><?php endif; ?>

<div class="card">
  <?php if (!$books): ?>
    <p style="color:#7C919C;margin-bottom:14px">
      Hələ kitab yoxdur. <a href="edit.php">İlk kitabı əlavə edin</a> —
      və ya tətbiqlə gələn 6 nağılı bir kliklə bazaya köçürün:
    </p>
    <form method="post" action="seed.php">
      <input type="hidden" name="csrf" value="<?= e(zt_csrf_token()) ?>">
      <button class="btn" type="submit">İlkin kitabları əlavə et</button>
    </form>
  <?php else: ?>
    <table>
      <thead>
        <tr><th>Kitab</th><th>Səhifə</th><th>Vəziyyət</th><th>Sıra</th><th></th></tr>
      </thead>
      <tbody>
      <?php foreach ($books as $b): ?>
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:24px"><?= e($b['cover']) ?></span>
              <span>
                <strong><?= e($b['title']) ?></strong><br>
                <span class="hint"><?= e($b['author']) ?></span>
              </span>
            </div>
          </td>
          <td><?= count(zt_parse_pages((string) $b['body'])) ?></td>
          <td>
            <span class="pill <?= $b['published'] ? '' : 'off' ?>">
              <?= $b['published'] ? 'Dərc edilib' : 'Gizli' ?>
            </span>
          </td>
          <td><?= (int) $b['sort_order'] ?></td>
          <td>
            <div class="actions">
              <a class="btn ghost" href="edit.php?id=<?= (int) $b['id'] ?>">Redaktə</a>
              <form method="post" action="delete.php"
                    onsubmit="return confirm('«<?= e(addslashes($b['title'])) ?>» silinsin?')">
                <input type="hidden" name="csrf" value="<?= e(zt_csrf_token()) ?>">
                <input type="hidden" name="id" value="<?= (int) $b['id'] ?>">
                <button class="btn danger" type="submit">Sil</button>
              </form>
            </div>
          </td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  <?php endif; ?>
</div>

<div class="card">
  <strong>Tətbiq üçün API ünvanı</strong>
  <p class="hint" style="margin-top:8px">
    ZiyaTab tətbiqində <em>Valideyn → Server ayarları</em> bölməsinə bu ünvanı yazın:
  </p>
  <p style="margin-top:8px">
    <code><?php
      $https  = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
             || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
      $base   = ($https ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'domen.com');
      $dir    = rtrim(dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
      echo e($base . $dir . '/api/books.php');
    ?></code>
  </p>
</div>

</div></body></html>
