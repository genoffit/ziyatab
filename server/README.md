# ZiyaTab serveri — Hostinger quraşdırması

Kitablar bu serverdə saxlanılır, tətbiq isə onları API vasitəsilə çəkir.
Yeni kitab əlavə etdikdə **APK-nı yenidən qurmaq lazım deyil** — tətbiqdə
kitabxananı yeniləmək kifayətdir.

## 1. Verilənlər bazası yaradın

hPanel → **Verilənlər bazaları** → **MySQL verilənlər bazaları**

Baza adı, istifadəçi adı və parol yaradın. Hostinger onlara avtomatik
`u123456789_` prefiksi əlavə edir — yaranan tam adları qeyd edin.

Cədvəlləri əl ilə yaratmağa ehtiyac yoxdur, panel ilk açılışda özü yaradır.

## 2. Faylları yükləyin

hPanel → **Fayl meneceri** (və ya FTP).

`server/` qovluğunun içindəkiləri `public_html/ziyatab/` qovluğuna yükləyin:

```
public_html/ziyatab/
├── .htaccess
├── lib.php
├── config.php          ← 3-cü addımda yaradılır
├── seed-books.json
├── api/
│   └── books.php
└── admin/
    ├── index.php
    ├── books.php
    ├── edit.php
    ├── delete.php
    ├── seed.php
    ├── logout.php
    └── header.php
```

## 3. config.php faylını yaradın

`config.example.php` faylının adını `config.php` olaraq dəyişin və
1-ci addımda aldığınız baza məlumatlarını yazın:

```php
return [
    'db_host' => 'localhost',
    'db_name' => 'u123456789_ziyatab',
    'db_user' => 'u123456789_ziyatab',
    'db_pass' => 'baza_parolunuz',
    'allowed_origins' => ['*'],
];
```

## 4. SSL sertifikatını aktivləşdirin

hPanel → **Təhlükəsizlik** → **SSL** → domeniniz üçün pulsuz sertifikatı quraşdırın.

Bu addım **mütləqdir**: Android təhlükəsizlik səbəbi ilə `http://` ünvanlarına
sorğu göndərməyə icazə vermir, tətbiq yalnız `https://` ilə işləyir.

## 5. Admin panelini açın

```
https://sizin-domen.com/ziyatab/admin/
```

İlk açılışda istifadəçi adı və parol istəyəcək — bu, admin hesabınız olur.
Parolu yadda saxlayın; səhifə yalnız bir dəfə göstərilir.

Panel açılan kimi **«İlkin kitabları əlavə et»** düyməsi ilə tətbiqlə gələn
6 nağılı bazaya köçürə bilərsiniz.

## 6. Tətbiqi serverə bağlayın

Telefonda ZiyaTab → **🔒 Valideyn** → PIN `1234` → **Server ayarları**.

Admin panelin aşağısında göstərilən ünvanı yazın:

```
https://sizin-domen.com/ziyatab/api/books.php
```

**Yoxla** düyməsi bağlantını sınayır, **Yadda saxla** onu tətbiqə yazır.
Bundan sonra kitabxana serverdən idarə olunur.

## Kitab mətninin formatı

Admin paneldəki **Kitab mətni** sahəsində:

- Abzasları **boş sətirlə** ayırın.
- Səhifəni bitirmək üçün ayrıca sətirdə `---` yazın.
- Heç bir `---` yoxdursa, hər 3 abzas avtomatik bir səhifəyə yığılır.

Nümunə:

```
Biri var idi, biri yox idi.

Bir kənddə balaca bir oğlan yaşayırdı.

---

Bir gün o, meşəyə getdi.

Orada div ilə rastlaşdı.
```

Bu mətn 2 səhifəlik kitab yaradır. Oxu müddəti söz sayına görə avtomatik hesablanır.

## Oflayn iş

Tətbiq çəkdiyi kitabları cihazda saxlayır. İnternet olmayanda son yüklənmiş
kitablar oxunur və ekranda xəbərdarlıq zolağı görünür. Serverə heç vaxt
qoşulmayıbsa, tətbiqin öz içindəki 6 nağıl göstərilir.

## Təhlükəsizlik qeydləri

- `config.php` və `lib.php` fayllarına birbaşa müraciət `.htaccess` ilə bağlanıb.
- Admin parolu bazada `password_hash()` ilə saxlanılır.
- Bütün formalar CSRF tokeni ilə qorunur, bütün SQL sorğuları hazırlanmış
  ifadələrdən (prepared statements) istifadə edir.
- `api/books.php` yalnız oxumaq üçündür — heç bir yazma əməliyyatı qəbul etmir.

## İlkin kitabları yeniləmək

`src/books.js` faylını dəyişdirdikdən sonra:

```bash
npm run seed:export      # server/seed-books.json yenilənir
```

Sonra faylı serverə yükləyin.
