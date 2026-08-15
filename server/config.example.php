<?php
/**
 * ZiyaTab server konfiqurasiyası.
 *
 * Bu faylın adını config.php olaraq dəyişin və Hostinger hPanel-dən
 * aldığınız verilənlər bazası məlumatlarını yazın.
 * config.php faylı git-ə əlavə edilmir.
 */

return [
    // hPanel → Verilənlər bazaları → MySQL
    'db_host' => 'localhost',
    'db_name' => 'u000000000_ziyatab',
    'db_user' => 'u000000000_ziyatab',
    'db_pass' => 'BURAYA_BAZA_PAROLU',

    // Tətbiqin kitabları çəkməsinə icazə verilən ünvanlar.
    // Capacitor tətbiqi https://localhost mənşəyi ilə sorğu göndərir.
    // Bütün mənşələrə icazə vermək üçün ['*'] yazın — kitablar onsuz da açıqdır.
    'allowed_origins' => ['*'],
];
