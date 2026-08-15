# Oxu

Kitab oxumaq üçün müstəqil Android tətbiqi. Açıq boz fon, ağ səthlər,
qara aksent — redaksiya üslubunda minimal dizayn.

ZiyaTab-dan tamamilə ayrıdır: öz APK-sı, öz ikonu, öz dizayn dili.
Hər ikisi eyni admin paneldən (`../server/`) kitab çəkir.

| | ZiyaTab | Oxu |
|---|---|---|
| Tətbiq ID | `az.ziyatab.app` | `az.oxu.app` |
| Hədəf | uşaqlar üçün təhsil platforması | kitab oxucusu |
| Üslub | rəngli, oynaq | minimal, redaksiya |

## Ekranlar

- **Ana səhifə** — axtarış, «oxumağa davam et» kartı, kitab lentləri
- **Kəşf et** — bütün kitablar şəbəkə şəklində, kateqoriya süzgəci
- **Kitabxana** — seçilmişlər / oxunur / bitmiş
- **Profil** — oxu statistikası və server ünvanı
- **Kitab haqqında** — üz, statistika, xülasə / detallar / müəllif
- **Oxucu** — səhifə-səhifə oxu

## Oxucu

- Səhifə keçidi: düymələr, klaviatura (← →), barmaqla sürüşdürmə
- **Mətn seçimi** — abzasda istənilən hissəni seçib 5 rəngdən biri ilə
  işarələmək, kopyalamaq və ya paylaşmaq olur. İşarələr cihazda saxlanılır
  və **Qeydlər** panelindən açılır (toxunub həmin səhifəyə keçmək olur).
- Şrift ölçüsü (15–27 px), sətir aralığı (dar / orta / geniş),
  kənarlara düzləndirmə açarı
- Üç mövzu: İşıqlı, Sepiya, Gecə
- Səhifələr paneli — istənilən səhifəyə keçid
- Oxu tərəqqisi avtomatik saxlanılır

## Kitab üzləri

Server şəkil vermir, ona görə üzlər başlıqdan generasiya olunur: başlıq
sətirlərə bölünür, ən uzun sətir şrift ölçüsünü müəyyən edir, rəng isə
kitabın id-sindən sabit şəkildə seçilir. Nəticədə hər kitabın öz üzü olur
və o, hər açılışda eyni qalır.

## İnkişaf

```bash
cd oxu
npm install
npm run dev
npm run lint
npm run build
```

## APK qurulması

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug     # və ya assembleRelease
```

İmzalanmış release üçün `oxu/android/keystore.properties` faylı lazımdır —
format və addımlar layihə kökündəki [README](../README.md#imzalanmış-release-apk)
faylındadır. ZiyaTab ilə **eyni açarı** istifadə etmək olar.

## Serverə qoşulma

Tətbiqdə **Profil → Kitab serveri** bölməsinə API ünvanını yazın:

```
https://sizin-domen.com/ziyatab/api/books.php
```

Server quraşdırması: [`../server/README.md`](../server/README.md)

Ünvan verilməyibsə, tətbiqin öz içindəki 6 nağıl göstərilir.
Standart ünvanı build zamanı təyin etmək üçün `oxu/.env` faylı yaradın:

```
VITE_API_URL=https://sizin-domen.com/ziyatab/api/books.php
```
