<?php
/**
 * Giriş səhifəsi. Heç bir admin yoxdursa, ilk admini burada yaradılır.
 */

declare(strict_types=1);

require __DIR__ . '/../lib.php';

zt_session_start();

if (zt_current_admin()) {
    header('Location: books.php');
    exit;
}

$isSetup = zt_admin_count() === 0;
$error   = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    zt_check_csrf();
    $username = trim((string) ($_POST['username'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');

    if ($isSetup) {
        $confirm = (string) ($_POST['confirm'] ?? '');
        if (mb_strlen($username) < 3) {
            $error = 'İstifadəçi adı ən azı 3 simvol olmalıdır.';
        } elseif (mb_strlen($password) < 8) {
            $error = 'Parol ən azı 8 simvol olmalıdır.';
        } elseif ($password !== $confirm) {
            $error = 'Parollar uyğun gəlmir.';
        } else {
            // Yarış şəraitində ikinci admin yaradılmasının qarşısını alır.
            if (zt_admin_count() > 0) {
                $error = 'Admin artıq mövcuddur. Səhifəni yeniləyin.';
            } else {
                $stmt = zt_db()->prepare('INSERT INTO zt_admins (username, password_hash) VALUES (?, ?)');
                $stmt->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
                session_regenerate_id(true);
                $_SESSION['admin_id'] = (int) zt_db()->lastInsertId();
                header('Location: books.php');
                exit;
            }
        }
    } else {
        $stmt = zt_db()->prepare('SELECT id, password_hash FROM zt_admins WHERE username = ?');
        $stmt->execute([$username]);
        $row = $stmt->fetch();
        // Eyni vaxt sərf olunsun deyə istifadəçi tapılmasa da yoxlama aparılır.
        $hash = $row['password_hash'] ?? '$2y$10$usesomesillystringforsalt0000000000000000000000000000000';
        if ($row && password_verify($password, $hash)) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int) $row['id'];
            header('Location: books.php');
            exit;
        }
        $error = 'İstifadəçi adı və ya parol yanlışdır.';
        usleep(300000);
    }
}

$ztTitle = $isSetup ? 'ZiyaTab Admin — quraşdırma' : 'ZiyaTab Admin — giriş';
require __DIR__ . '/header.php';
?>

<div class="card" style="max-width:460px;margin:0 auto">
  <h2 style="font-size:18px;color:#2A7B9B;margin-bottom:4px">
    <?= $isSetup ? 'İlk admin hesabını yaradın' : 'Panelə giriş' ?>
  </h2>
  <p class="hint" style="margin-bottom:18px">
    <?= $isSetup
      ? 'Bu səhifə yalnız bir dəfə göstərilir. Parolu yadda saxlayın.'
      : 'Kitabları idarə etmək üçün daxil olun.' ?>
  </p>

  <?php if ($error): ?><div class="msg err"><?= e($error) ?></div><?php endif; ?>

  <form method="post" autocomplete="off">
    <input type="hidden" name="csrf" value="<?= e(zt_csrf_token()) ?>">
    <div class="field">
      <label for="u">İstifadəçi adı</label>
      <input id="u" type="text" name="username" required value="<?= e($_POST['username'] ?? '') ?>">
    </div>
    <div class="field">
      <label for="p">Parol</label>
      <input id="p" type="password" name="password" required>
    </div>
    <?php if ($isSetup): ?>
      <div class="field">
        <label for="c">Parolu təkrarlayın</label>
        <input id="c" type="password" name="confirm" required>
        <div class="hint">Ən azı 8 simvol.</div>
      </div>
    <?php endif; ?>
    <button class="btn" type="submit"><?= $isSetup ? 'Hesabı yarat' : 'Daxil ol' ?></button>
  </form>
</div>

</div></body></html>
