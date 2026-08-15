# ZiyaTab

Uşaqlar üçün Azərbaycan dilində təhsil platforması — kitabxana, dərslər, fənlər və
valideyn nəzarəti. React + Vite ilə yazılıb, Capacitor vasitəsilə Android (telefon və
planşet) tətbiqi kimi qurulur.

## Repozitoriyada nə var

| Qovluq | Nədir |
|---|---|
| `src/`, `android/` | **ZiyaTab** — uşaq təhsil platforması (`az.ziyatab.app`) |
| [`oxu/`](oxu/README.md) | **Oxu** — müstəqil kitab oxucusu, minimal dizayn (`az.oxu.app`) |
| [`server/`](server/README.md) | PHP admin panel + API — hər iki tətbiq kitabları buradan çəkir |

İki tətbiq bir-birindən asılı deyil: ayrı APK, ayrı ikon, ayrı dizayn dili.
Ortaq olan yalnız kitab serveridir.

## Kitabxana

`📖 Kitablar` bölməsi tam funksional oxu rejimidir:

- Səhifə-səhifə oxu; düymə, klaviatura (← →) və toxunuşla sürüşdürmə
- Şrift ölçüsü: 16–35 px arası 6 pillə
- Üç mövzu: İşıqlı, Sepiya, Gecə
- Oxu tərəqqisi və ayarlar cihazda yadda saxlanılır (`localStorage`)
- Oflayn işləyir — çəkilmiş kitablar cihazda keşlənir

## Kitablar haradan gəlir

Tətbiq kitabları iki mənbədən götürür:

1. **Serverdən** — `server/` qovluğundakı PHP admin panelindən idarə olunur.
   Valideyn → Server ayarları bölməsində API ünvanı yazıldıqda tətbiq kitabları
   oradan çəkir. Yeni kitab əlavə etmək üçün APK-nı yenidən qurmaq lazım deyil.
2. **Tətbiqin içindən** — server təyin edilməyibsə, `src/books.js` faylındakı
   6 kitab (Azərbaycan xalq nağılları və orijinal hekayələr) göstərilir.
   Bunlar həm də serverə qoşulma alınmayanda ehtiyat nüsxə rolunu oynayır.

Server quraşdırması üçün: [`server/README.md`](server/README.md)

## Cihaz dəstəyi

| Cihaz | Davranış |
|---|---|
| Telefon (< 720 px) | Tam ekran, 2 sütunlu kartlar, kompakt naviqasiya |
| Planşet | Tam ekran, geniş şəbəkə düzümü |
| Masaüstü brauzer | Planşet çərçivəsi ilə önizləmə |

Minimum Android 6.0 (API 23), hədəf API 35. Hər iki oriyentasiya dəstəklənir.

## İnkişaf

```bash
npm install
npm run dev          # http://localhost:5173
npm run lint
npm run build
```

## APK qurulması

Tələblər: Node 20+, JDK 21, Android SDK (API 35, build-tools 35).

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug      # android/app/build/outputs/apk/debug/app-debug.apk
```

### İmzalanmış release APK

Əvvəlcə imzalama açarı yaradın (bir dəfə) və onu **təhlükəsiz saxlayın** — tətbiqin
gələcək yeniləmələri məhz həmin açarla imzalanmalıdır:

```bash
cd android
keytool -genkeypair -v -keystore ziyatab-release.keystore -alias ziyatab \
  -keyalg RSA -keysize 2048 -validity 10950
```

Sonra `android/keystore.properties` faylını yaradın:

```properties
storeFile=ziyatab-release.keystore
storePassword=SİZİN_PAROL
keyAlias=ziyatab
keyPassword=SİZİN_PAROL
```

```bash
./gradlew assembleRelease    # android/app/build/outputs/apk/release/app-release.apk
```

Açar faylı və `keystore.properties` `.gitignore`-dadır — repoya düşmür.
Alternativ olaraq `ANDROID_KEYSTORE_FILE`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` mühit dəyişənləri istifadə edilə bilər.

### GitHub Actions

`.github/workflows/android-build.yml` hər push-da APK qurur və artefakt kimi yükləyir.
İmzalanmış release üçün bu secrets-ləri əlavə edin:

| Secret | Dəyər |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 ziyatab-release.keystore` nəticəsi |
| `ANDROID_KEYSTORE_PASSWORD` | keystore parolu |
| `ANDROID_KEY_ALIAS` | `ziyatab` |
| `ANDROID_KEY_PASSWORD` | açar parolu |

Secret təyin edilməyibsə, workflow debug APK qurur.

## Telefona/planşetə quraşdırma

1. APK faylını cihaza köçürün.
2. Parametrlər → Təhlükəsizlik → naməlum mənbələrdən quraşdırmaya icazə verin.
3. Fayl menecerində APK-ya toxunub quraşdırın.

## Struktur

```
src/
  ZiyaTab.jsx        əsas tətbiq, ekranlar və naviqasiya
  BookReader.jsx     kitabxana və oxu rejimi
  ServerSettings.jsx valideyn bölməsi — server ünvanı
  api.js             server API-si, keş və oflayn dayaq
  books.js           tətbiqlə gələn ilkin kitablar
server/              PHP admin panel + API (Hostinger üçün)
android/             Capacitor Android layihəsi
scripts/             köməkçi skriptlər
```

Standart server ünvanını build zamanı təyin etmək üçün layihə kökündə
`.env` faylı yaradın:

```
VITE_API_URL=https://sizin-domen.com/ziyatab/api/books.php
```

Bu halda tətbiq ilk açılışdan serverə qoşulur; istifadəçi yenə də
Valideyn bölməsindən ünvanı dəyişə bilər.
