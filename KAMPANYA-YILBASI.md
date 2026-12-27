# Yılbaşı 2027 Kampanyası (yilbasi-2027)

YKS Tam Kapsamlı Paket ve LGS Koçluk Paketi, "4 Hafta" planı: 3.890 TL → 3.590 TL, 24 Aralık 2026 10:00 – 31 Aralık 2026 23:59 (İstanbul). Backend tarafı için `sozderece-backend/KAMPANYA-YILBASI.md`'ye bakın — fiyat/tarih otoritesi orada.

## Tek kaynak

Tüm sayfalar `src/hooks/useYilbasiKampanyasi.js` (backend'in `/api/campaigns/yilbasi-2027` endpoint'i) üzerinden aynı `{active, label, startsAt, endsAt, oldPriceTL, newPriceTL, showFormNote, showCountdown}` nesnesini okur. Hiçbir component kendi `Date.now()` karşılaştırması ya da elle yazılmış fiyat yapmaz.

## Nerede ne var

- `src/components/YilbasiKampanyasiSeridi.jsx` + `Navbar.jsx`: site geneli üst şerit.
- `src/components/PricingSection.jsx`, `src/pages/PackageDetail.jsx`: paket kartı/detayında amber rozet + (varsayılan kapalı) sayaç. Ayrım `activePlan.campaignLabel === "Yeni yıl fiyatı"` ile yapılır — genel "Kasım İndirimi" tarzı mekanizmayı bozmaz.
- `src/components/HomepageCampaignBanner.jsx`: bu kampanya aktifken kendini bastırır (yeni şeritle çakışmasın diye).
- `src/pages/YksYolculuguPage.jsx`, `src/pages/LgsHazirlikPage.jsx`: "yer kaldı" kontenjan satırları kalıcı kaldırıldı, yerine kampanya aktifken "Yeni yıl fiyatı · ... kadar" satırı geliyor (4 yerde).
- `src/components/HeroSection.jsx` (`DefaultSlide`, yalnızca 1. slayt): CTA butonunun üstünde küçük etiket.
- `src/pages/CoachingWizardOdeme.jsx`: ödeme özetinde "ilk 4 hafta için geçerlidir" notu.
- `src/pages/ContactPage.jsx`: ön görüşme formunun altında koşullu not (varsayılan kapalı, `showFormNote:true` yapılırsa görünür).

## Erken kapatmak için

Backend'deki `YILBASI_KAMPANYASI.enabled = false` yeterli — frontend hiçbir şeye dokunmadan, deploy sonrası tüm sayfalarda otomatik kaybolur.

## Kodu tamamen kaldırmak için

`grep -rn "KAMPANYA: yilbasi-2027" src` ile işaretli tüm satır/bloklar bulunur. Silinecek dosyalar: `src/hooks/useYilbasiKampanyasi.js`, `src/components/YilbasiKampanyasiSeridi.jsx`. Diğerleri (`Navbar.jsx`, `PricingSection.jsx`, `PackageDetail.jsx`, `HomepageCampaignBanner.jsx`, `YksYolculuguPage.jsx`, `LgsHazirlikPage.jsx`, `HeroSection.jsx`, `CoachingWizardOdeme.jsx`, `ContactPage.jsx`) içindeki işaretli bloklar çıkarılır.
