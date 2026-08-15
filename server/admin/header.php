<?php
/** Admin panel üçün ortaq başlıq və stillər. */
declare(strict_types=1);

$ztTitle = $ztTitle ?? 'ZiyaTab Admin';
$ztAdmin = $ztAdmin ?? null;
?>
<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($ztTitle) ?></title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    background: #EEF9F8; color: #2C3A42; line-height: 1.5;
    padding: 20px; min-height: 100vh;
  }
  .wrap { max-width: 940px; margin: 0 auto; }
  .bar {
    display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
    background: #fff; border: 1.5px solid #C8EEEB; border-radius: 18px;
    padding: 14px 18px; margin-bottom: 18px;
  }
  .bar h1 { font-size: 20px; color: #2A7B9B; margin-right: auto; }
  .card {
    background: #fff; border: 1.5px solid #C8EEEB; border-radius: 18px;
    padding: 20px; margin-bottom: 16px;
  }
  label { display: block; font-size: 12px; font-weight: 700; color: #6F8792;
          text-transform: uppercase; letter-spacing: .04em; margin-bottom: 6px; }
  input[type=text], input[type=password], input[type=number], textarea, select {
    width: 100%; font: inherit; padding: 10px 12px;
    border: 1.5px solid #C8EEEB; border-radius: 12px; background: #FBFEFE; color: inherit;
  }
  input:focus, textarea:focus, select:focus { outline: 2px solid #4ECDC4; outline-offset: 1px; }
  textarea { min-height: 320px; resize: vertical; line-height: 1.7; font-size: 15px; }
  .field { margin-bottom: 16px; }
  .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; }
  .btn {
    display: inline-block; font: inherit; font-weight: 700; cursor: pointer;
    background: #4ECDC4; color: #fff; border: none; border-radius: 50px;
    padding: 11px 22px; text-decoration: none;
  }
  .btn:hover { background: #3FB3AC; }
  .btn.ghost { background: #fff; color: #2A7B9B; border: 1.5px solid #C8EEEB; }
  .btn.danger { background: #FF6B6B; }
  .btn.danger:hover { background: #E85A5A; }
  .msg { border-radius: 14px; padding: 12px 16px; margin-bottom: 16px; font-weight: 600; }
  .msg.err { background: #FFF0F0; border: 1.5px solid #FFC9C9; color: #C0392B; }
  .msg.ok  { background: #EDFFF5; border: 1.5px solid #A9E9C4; color: #1E7A46; }
  .hint { font-size: 13px; color: #7C919C; margin-top: 6px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #E4F4F2; vertical-align: middle; }
  th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: #6F8792; }
  .pill { display: inline-block; font-size: 11px; font-weight: 700; border-radius: 50px;
          padding: 3px 10px; background: #E8F8F6; color: #2A7B9B; }
  .pill.off { background: #F2F2F2; color: #999; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .actions .btn { padding: 7px 14px; font-size: 13px; }
  code { background: #E8F8F6; border-radius: 6px; padding: 2px 6px; font-size: 13px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="bar">
    <h1>📚 ZiyaTab Admin</h1>
    <?php if ($ztAdmin): ?>
      <a class="btn ghost" href="books.php">Kitablar</a>
      <a class="btn ghost" href="edit.php">+ Yeni kitab</a>
      <a class="btn ghost" href="logout.php">Çıxış (<?= e($ztAdmin['username']) ?>)</a>
    <?php endif; ?>
  </div>
