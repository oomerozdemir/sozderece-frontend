# Sınava Kadar 2027 — Aya Göre Düşen Fiyat (sinava-kadar-2027)

YKS/LGS "Sınava Kadar" planı: 1 Ocak - 30 Nisan 2027 arası aya göre düşen fiyat, 1 Mayıs 2027'den itibaren satın alınamaz. Backend tarafı için `sozderece-backend/SINAVA-KADAR-2027.md`'ye bakın — fiyat/tarih otoritesi orada.

## Tek kaynak

Tüm sayfalar `src/hooks/useSinavaKadar2027.js` (backend'in `/api/sinava-kadar-2027` endpoint'i) üzerinden aynı `{phase, tier, monthlyPriceTL, examDates}` nesnesini okur. Hiçbir component kendi `Date.now()` karşılaştırması yapmaz. `phase` üç değerden biridir: `"legacy"` (1 Ocak 2027 öncesi — hiçbir yeni UI gösterilmez, eski statik 27.900/32.900 aynen çalışır), `"tier"` (bir kademe aktif), `"unavailable"` (1 Mayıs 2027+, seçenek tamamen kapalı).

## Nerede ne var

- `src/components/PricingSection.jsx` (`PackageCard`/`PriceDisplay`), `src/pages/PackageDetail.jsx`: "Sınava Kadar"/"LGS'ye Kadar" sekmesi seçiliyken ve `phase==="tier"` iken üstü çizili eski fiyat yerine karşılaştırmalı kademe fiyatı; `phase==="unavailable"` iken bu sekme tamamen kaybolur (plan listesi filtrelenir); "4 Hafta" sekmesinde kademe aktifken küçük bir cross-sell satırı.
- `src/components/SinavaKadarSezonBlogu.jsx`: `/yks-yolculugu` ve `/lgs-hazirlik`'in "Paketler" bölümü admin-yönetimli CMS içeriğinden (`offer.plans`) geldiği ve Sınava Kadar'a bağlı olmadığı için, bu sayfalara EKLENEN bağımsız bir kart — sadece `phase==="tier"` iken görünür, `Package.plans[1]`'e hiç dokunmaz.
- `src/pages/CoachingWizardOdeme.jsx`: `getEffectiveUnitPrice` fonksiyonu, kademe aktifken ekranda gösterilen VE PayTR'ye gönderilen tutarı DB'nin statik `unitPrice`'ı yerine canlı kademe fiyatından hesaplar; ödeme özetinde "Sınava Kadar Koçluk · X TL · Y taksite kadar" kutusu; `phase==="unavailable"` iken gönderim engellenir ve anlaşılır bir hata gösterilir.

## Bilinen, bu özellikten bağımsız içerik sorunu

`/lgs-hazirlik`'in CMS içeriğinde (`content.offer`) `subtitle`/`priceLabel` alanları "Tek seferlik ödeme, LGS'ye kadar tam destek" diyor ama altındaki tek plan kartı (`offer.plans[0]`) "LGS Koçluk · /4 Hafta" olarak etiketli — ikisi birbiriyle çelişiyor. Bu, Sınava Kadar kademe fiyatlandırmasından TAMAMEN bağımsız, önceden var olan bir içerik hatası; bu özellik kapsamında DOKUNULMADI (kullanıcıya ayrıca raporlandı).

## Erken kapatmak için

Backend'deki `SINAVA_KADAR_2027.enabled = false` yeterli — frontend hiçbir şeye dokunmadan, deploy sonrası tüm sayfalarda otomatik olarak eski statik fiyata döner.

## Kodu tamamen kaldırmak için

`grep -rn "SINAVA-KADAR: 2027" src` ile işaretli tüm satır/bloklar bulunur. Silinecek dosyalar: `src/hooks/useSinavaKadar2027.js`, `src/components/SinavaKadarSezonBlogu.jsx`. Diğerleri (`PricingSection.jsx`, `PackageDetail.jsx`, `YksYolculuguPage.jsx`, `LgsHazirlikPage.jsx`, `CoachingWizardOdeme.jsx`) içindeki işaretli bloklar çıkarılır.
