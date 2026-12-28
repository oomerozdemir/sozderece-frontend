import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "../utils/axios";
import Seo from "../components/Seo";
import { Helmet } from "react-helmet";

import {
  FaCheckCircle,
  FaTimesCircle,
  FaShieldAlt,
  FaHeadset,
  FaCreditCard,
  FaUndo
} from "react-icons/fa";

import Navbar from "../components/navbar";
import TopBar from "../components/TopBar";
import Footer from "../components/Footer";
import Testimonials from "../components/Testimonials";
import { isPromoActive, formatPromoEndDate, isExamPriceActive, getExamPrice, getExamDaysLeft, getExamDailyCost, getExamSavings } from "../utils/promoUtils";
import { toYouTubeEmbed } from "../utils/youtube";
import CampaignCountdown from "../components/CampaignCountdown";
import useCampaignCountdown from "../hooks/useCampaignCountdown";
// KAMPANYA: yilbasi-2027
import useYilbasiKampanyasi from "../hooks/useYilbasiKampanyasi";
// SINAVA-KADAR: 2027
import useSinavaKadar2027 from "../hooks/useSinavaKadar2027";

// SINAVA-KADAR: 2027
const isSinavaKadarLabel = (label) => label === "Sınava Kadar" || label === "LGS'ye Kadar";

const BADGE_COLORS = {
  green:  "bg-[#dcfce7] text-[#166534]",
  blue:   "bg-[#dbeafe] text-[#1e40af]",
  orange: "bg-[#fef3c7] text-[#92400e]",
  red:    "bg-[#fee2e2] text-[#991b1b]",
};

// Fiyat geçerlilik tarihi (Dinamik - 1 yıl sonrası)
const getPriceValidUntil = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().split("T")[0];
};

const defaultSlug = "yks-kocluk-paketi";

const PackageDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const querySlug = new URLSearchParams(location.search).get("slug");

  const [packages, setPackages] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(querySlug || defaultSlug);
  const [activeIndex, setActiveIndex] = useState(null);
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [video, setVideo] = useState(null);

  const refetchPackages = () => {
    axios.get("/api/packages")
      .then((r) => {
        if (r.data.success) setPackages(r.data.packages);
      })
      .catch((err) => console.error("Paketler yüklenemedi:", err));
  };

  useEffect(() => {
    refetchPackages();
    axios.get("/api/settings/pricing-video")
      .then((r) => setVideo(r.data))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (querySlug) {
      setSelectedSlug(querySlug);
    } else {
      const newUrl = `${location.pathname}?slug=${defaultSlug}`;
      window.history.replaceState(null, "", newUrl);
      setSelectedSlug(defaultSlug);
    }
    setActivePlanIdx(0);
  }, [querySlug, location.pathname]);

  const pkgMap = Object.fromEntries(packages.map((p) => [p.slug, p]));
  const selected = pkgMap[selectedSlug] || pkgMap[defaultSlug] || packages[0];

  // Rules of Hooks: hook'un her render'da çağrılması gerekiyor, aşağıdaki
  // "if (!selected) return null"'dan ÖNCE — bu yüzden selected henüz
  // yokken de güvenli olsun diye optional chaining ile hesaplanıyor.
  // KAMPANYA: yilbasi-2027
  const yilbasiCampaign = useYilbasiKampanyasi();
  // SINAVA-KADAR: 2027
  const sinavaKadar = useSinavaKadar2027();
  const allPlans = Array.isArray(selected?.plans) ? selected.plans : [];
  // SINAVA-KADAR: 2027 — 1 Mayıs 2027'den itibaren ("unavailable" fazı) bu
  // plan artık satın alınamaz; sekmesi de kendiliğinden kaybolur, deploy
  // gerekmez.
  const plans = sinavaKadar?.phase === "unavailable" ? allPlans.filter((p) => !isSinavaKadarLabel(p.label)) : allPlans;
  const hasPlanTabs = plans.length > 1;
  const activePlan = hasPlanTabs ? plans[activePlanIdx] : null;
  const countdown = useCampaignCountdown({
    remainingSeconds: activePlan?.campaignActive ? activePlan.remainingSeconds : null,
    onExpire: refetchPackages,
  });

  if (!selected) return null;

  const isSpecialTutoring = selected.type === "tutoring_only" || selected.slug === "ozel-ders-paketi";

  // PricingSection'daki aynı kural: sadece type "lgs" olan paketler LGS videosunu gösterir.
  const activeVideo = video?.[selected.type === "lgs" ? "lgs" : "yks"];
  const videoEmbedUrl = activeVideo?.enabled && activeVideo?.videoUrl ? toYouTubeEmbed(activeVideo.videoUrl) : null;

  const handleContinue = () => {
    if (isSpecialTutoring) {
      navigate("/ogretmenler");
    } else {
      const href = activePlan?.ctaHref || `/hemen-basla?slug=${encodeURIComponent(selected.slug)}`;
      const withPlan = hasPlanTabs ? `${href}${href.includes("?") ? "&" : "?"}plan=${activePlanIdx}` : href;
      navigate(withPlan);
    }
  };

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const allFeatureEntries = (Array.isArray(selected.features) ? selected.features : []).map((f) =>
    typeof f === "string" ? { label: f, included: true } : f
  );
  // PricingSection.jsx ile aynı kural: "highlight: true" girdiler checklist'e
  // değil, üstteki ayrı çip satırına gider.
  const highlightChips = allFeatureEntries.filter((f) => f.included && f.highlight);
  const features = allFeatureEntries.filter((f) => !f.highlight);

  const defaultFaq = [
    { title: "Ödeme güvenli mi?", content: "Evet, tüm ödemeler Paytr altyapısı ile korunmaktadır." },
    { title: "Taksit imkanı var mı?", content: "Evet, tüm kredi kartlarına 12 taksite varan taksit imkanı sunuyoruz. Ödemeleriniz PayTR altyapısı ile 256-bit SSL güvencesiyle korunur." },
    { title: "Satın aldıktan sonra süreç nasıl işliyor?", content: "Satın alma sonrası 24 saat içinde eğitim danışmanımız sizi arar, akademik durumunuz analiz edilir ve size en uygun koç atanır. Aynı gün koçunuzla tanışıp ilk haftalık programınızı oluşturursunuz." },
    { title: "Programlar kişiye özel mi hazırlanıyor?", content: "Evet, kopyala-yapıştır program kullanmıyoruz. Okul saatlerinize, seviyenize ve hedefinize göre her hafta size özel bir program hazırlanır." },
    { title: "Koça sadece belirli saatlerde mi ulaşabiliyorum?", content: "Hayır. Sabit tek bir haftalık görüşmeyle sınırlı değiliz — gün boyu istediğiniz an arayabilir, görüntülü görüşebilir ve yazabilirsiniz. Bize geçen öğrencilerin en sık anlattığı şey, eski koçluklarında haftada bir görüşüp bir daha ulaşamamaları." },
    { title: "Memnun kalmazsam koçumu değiştirebilir miyim?", content: "Kesinlikle. İlk 5 gün içinde koşulsuz, sonrasında talep etmeniz halinde her zaman koç değiştirme hakkınız vardır." },
    { title: "İade politikanız nedir?", content: "Koçluk programınız size verildikten sonraki ilk 7 gün içerisinde koşulsuz iade hakkınız vardır." }
  ];
  const faqList = [...defaultFaq];

  const examActive = !activePlan && isExamPriceActive(selected);
  const promoActive = !activePlan && !examActive && isPromoActive(selected);

  // Plan sekmesi sabit fiyat yerine sınav tarihine göre canlı hesaplanan bir
  // fiyat istiyorsa (dynamicExamPrice) — ödeme sihirbazıyla (CoachingWizardPaket/
  // Odeme) aynı formülü kullanıyoruz ki bu sayfada gösterilen fiyat, gerçek
  // ödeme ekranındakiyle birebir tutsun.
  const activePlanDynamicExam = !!(activePlan?.dynamicExamPrice && isExamPriceActive(selected));
  // Plan-seviyesi kampanya — PricingSection.jsx#PriceDisplay ile AYNI mantık,
  // aktiflik kararı sadece activePlan.campaignActive'e bağlı (backend'den).
  const activePlanCampaign = !!activePlan?.campaignActive;
  // KAMPANYA: yilbasi-2027 — campaignLabel eşleşmesiyle bu plan özelinde
  // ayırt edilir, başka bir plan-seviyesi kampanyayı etkilemez.
  const isYilbasiPlan = activePlanCampaign && activePlan.campaignLabel === "Yeni yıl fiyatı";
  const showCountdown = isYilbasiPlan ? !!yilbasiCampaign?.showCountdown : true;

  // SINAVA-KADAR: 2027 — "tier" fazında (1 Oca - 30 Nis 2027), eski üstü
  // çizili statik fiyat yerine gerçek karşılaştırmalı kademe fiyatı
  // gösterilir (aşağıdaki JSX'te ayrı bir blok olarak — basit string'lerle
  // ifade edilemeyecek kadar yapılı bir karşılaştırma kutusu gerektiriyor).
  const showSinavaKadarBlock = isSinavaKadarLabel(activePlan?.label) && sinavaKadar?.phase === "tier";
  const sinavaKadarNoteText = showSinavaKadarBlock
    ? (() => {
        const endDateText = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(sinavaKadar.tier.endsAt));
        return sinavaKadar.tier.nextMonthLabel
          ? `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. ${sinavaKadar.tier.nextMonthLabel}'de kalan süreye göre yeniden hesaplanır.`
          : `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. Bu tarihten sonra bu seçenek kapanır.`;
      })()
    : "";
  const sinavaKadarIdx = plans.findIndex((p) => isSinavaKadarLabel(p.label));
  const showSinavaKadarCrossSell =
    hasPlanTabs && sinavaKadarIdx !== -1 && activePlanIdx !== sinavaKadarIdx && sinavaKadar?.phase === "tier";

  let displayPrice, strikethroughPrice, priceBadgeText, priceBadgeStyle, durationText, planBadge, planBadgeStyle;
  if (activePlanCampaign) {
    const oldPriceTL = activePlan.unitPrice != null ? Math.round(activePlan.unitPrice / 100) : null;
    const newPriceTL = Math.round(activePlan.campaignUnitPrice / 100);
    displayPrice = `${newPriceTL.toLocaleString("tr-TR")}₺`;
    durationText = activePlan.durationText || "";
    strikethroughPrice = oldPriceTL != null ? `${oldPriceTL.toLocaleString("tr-TR")}₺` : null;
    const endDateText = isYilbasiPlan && activePlan.campaignEndsAt
      ? ` · ${new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(activePlan.campaignEndsAt))}'a kadar`
      : "";
    priceBadgeText = (activePlan.campaignLabel || "Kampanya") + endDateText;
    priceBadgeStyle = isYilbasiPlan ? "bg-[#F5A623] text-[#1C1B8A]" : "bg-[#17252D] text-[#E4F7F8]";
    planBadge = activePlan.badge || null;
    planBadgeStyle = BADGE_COLORS[activePlan.badgeColor] || BADGE_COLORS.green;
  } else if (showSinavaKadarBlock) {
    // SINAVA-KADAR: 2027 — taksit/karşılaştırma/not metinleri bu değişkenlerle
    // değil, aşağıdaki JSX'teki ayrı bloğuyla gösterilir.
    displayPrice = `${sinavaKadar.tier.priceTL.toLocaleString("tr-TR")}₺`;
    durationText = activePlan.durationText || "";
    strikethroughPrice = null;
    priceBadgeText = null;
    priceBadgeStyle = "";
    planBadge = activePlan.badge || null;
    planBadgeStyle = BADGE_COLORS[activePlan.badgeColor] || BADGE_COLORS.green;
  } else if (activePlanDynamicExam) {
    const examPrice = getExamPrice(selected);
    const daysLeft = getExamDaysLeft(selected);
    const fullPrice = Math.round((daysLeft / 30) * selected.price);
    displayPrice = `${examPrice.toLocaleString("tr-TR")}₺`;
    durationText = activePlan.durationText || "";
    strikethroughPrice = `${fullPrice.toLocaleString("tr-TR")}₺`;
    priceBadgeText = null;
    priceBadgeStyle = "";
    planBadge = activePlan.badge || null;
    planBadgeStyle = BADGE_COLORS[activePlan.badgeColor] || BADGE_COLORS.green;
  } else if (activePlan) {
    displayPrice = activePlan.priceText || "";
    durationText = activePlan.durationText || "";
    strikethroughPrice = activePlan.oldPriceText || null;
    priceBadgeText = null;
    priceBadgeStyle = "";
    planBadge = activePlan.badge || null;
    planBadgeStyle = BADGE_COLORS[activePlan.badgeColor] || BADGE_COLORS.green;
  } else if (examActive) {
    const examPrice = getExamPrice(selected);
    const daysLeft = getExamDaysLeft(selected);
    const rate = selected.examDiscountRate ?? 5;
    displayPrice = `${examPrice}₺`;
    durationText = "";
    strikethroughPrice = selected.priceText || `${selected.price}₺`;
    priceBadgeText = `Sınava ${daysLeft} gün kaldı, %${rate} indirimli`;
    priceBadgeStyle = "bg-[#dbeafe] text-[#1e40af]";
    planBadge = null;
    planBadgeStyle = "";
  } else if (promoActive) {
    displayPrice = `${selected.promoPrice}₺`;
    durationText = "";
    strikethroughPrice = selected.priceText || `${selected.price}₺`;
    priceBadgeText = selected.promoLabel || `${formatPromoEndDate(selected.promoEndDate)} tarihine kadar`;
    priceBadgeStyle = "bg-[#fef3c7] text-[#92400e]";
    planBadge = null;
    planBadgeStyle = "";
  } else {
    // priceText tutar+süreyi tek string'de taşıyor (ör. "2.000₺/30 Gün") — "/"
    // işaretinden bölüp süreyi displayPrice'tan ayrı, küçük durationText
    // olarak gösteriyoruz (aksi halde ikisi de aynı dev puntoyla basılıyordu).
    const raw = selected.priceText || `${selected.price}₺`;
    const slashIdx = raw.indexOf("/");
    displayPrice = slashIdx >= 0 ? raw.slice(0, slashIdx).trim() : raw;
    durationText = slashIdx >= 0 ? `/${raw.slice(slashIdx + 1).trim()}` : "";
    strikethroughPrice = null;
    priceBadgeText = null;
    priceBadgeStyle = "";
    planBadge = null;
    planBadgeStyle = "";
  }

  const numericPrice = activePlanCampaign
    ? String(Math.round(activePlan.campaignUnitPrice / 100) || "0")
    : showSinavaKadarBlock
    ? String(sinavaKadar.tier.priceTL || "0")
    : activePlanDynamicExam
    ? String(getExamPrice(selected) || "0")
    : examActive
    ? String(getExamPrice(selected) || "0")
    : promoActive
      ? String(selected.promoPrice || "0")
      : (selected.priceText
          ? selected.priceText.replace(/[^0-9.]/g, "")
          : String(selected.price || "0"));

  const siteUrl = "https://sozderecekocluk.com";
  const canonicalUrl = `${siteUrl}/paket-detay?slug=${selected.slug}`;

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": selected.name,
    "image": [`${siteUrl}/images/hero-logo.webp`, `${siteUrl}/images/paketlerImage1.webp`],
    "description": selected.subtitle || "Sözderece Koçluk YKS hazırlık paketi.",
    "brand": { "@type": "Brand", "name": "Sözderece Koçluk" },
    "sku": selected.slug,
    "offers": {
      "@type": "Offer",
      "url": canonicalUrl,
      "priceCurrency": "TRY",
      "price": numericPrice,
      "availability": "https://schema.org/InStock",
      "seller": { "@type": "Organization", "name": "Sözderece" },
      "priceValidUntil": getPriceValidUntil(),
    }
  };

  return (
    <>
      <Seo
        title={selected.name}
        description={selected.subtitle}
        canonical={`/paket-detay?slug=${selected.slug}`}
      />

      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      </Helmet>

      <TopBar />
      <Navbar />

      <div className="bg-white min-h-screen">

        {/* Başlık — koyu hero kartı, anasayfa marka diliyle */}
        <section
          className="relative overflow-hidden mx-3 sm:mx-6 lg:mx-10 mt-3 rounded-[32px] max-[640px]:rounded-[22px]"
          style={{ background: "radial-gradient(ellipse 80% 60% at 60% 40%, #3d1a80 0%, #1A0A40 55%, #0d0520 100%)" }}
        >
          <div style={{ position: "absolute", top: -120, right: 60, width: 380, height: 380, borderRadius: "50%", background: "#4a1da0", filter: "blur(90px)", opacity: 0.32, pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -80, left: 40, width: 280, height: 280, borderRadius: "50%", background: "#FF6B35", filter: "blur(100px)", opacity: 0.14, pointerEvents: "none" }} />

          <div className="max-w-[880px] mx-auto px-5 py-16 max-[768px]:py-10 relative text-center" style={{ zIndex: 1 }}>
            <span className="inline-flex items-center gap-3 mb-4">
              <span style={{ width: 22, height: 3, borderRadius: 2, background: "#D8FF4F", display: "inline-block" }} />
              <span className="font-fredoka text-lime text-xs font-bold tracking-[0.14em] uppercase">
                {isSpecialTutoring ? "Özel Ders" : "Paket Detayı"}
              </span>
            </span>
            <h1 className="font-fredoka font-bold text-white text-[2.4rem] max-[768px]:text-[1.8rem] mb-3 leading-[1.1]">
              {selected.name}
            </h1>
            {selected.subtitle && (
              <p className="font-nunito font-bold text-white/60 text-lg max-[768px]:text-base leading-relaxed max-w-[560px] mx-auto">
                {selected.subtitle}
              </p>
            )}
          </div>
        </section>

        <div className="max-w-[880px] mx-auto px-5 py-12 max-[768px]:py-8">

          {/* Paket seçici (birden fazla paket varsa) */}
          {packages.length > 1 && (
            <div className="mb-6 text-center">
              <label className="block font-nunito font-bold text-xs text-[#94a3b8] mb-2.5 uppercase tracking-wide">Paket Seçenekleri</label>
              <div className="flex flex-wrap justify-center gap-2">
                {packages.map((p) => {
                  const active = p.slug === selectedSlug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => {
                        setSelectedSlug(p.slug);
                        navigate(`?slug=${p.slug}`, { replace: true });
                      }}
                      className={`font-fredoka font-bold text-sm px-5 py-2.5 rounded-full border-2 transition-all ${
                        active
                          ? "bg-page-navy text-white border-page-navy"
                          : "bg-white text-[#475569] border-[#e5e7eb] hover:border-page-navy/40"
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fiyat + Özellikler — bento ikili */}
          <div className="grid grid-cols-2 gap-5 mb-6 max-[640px]:grid-cols-1">

            {/* Fiyat kartı (koyu, PricingSection Hücre 1 ile aynı dil) */}
            <div
              className="rounded-[28px] relative overflow-hidden flex flex-col"
              style={{ background: "#1C1B8A", padding: "36px 32px", boxShadow: "0 16px 40px rgba(28,27,138,0.25)" }}
            >
              <div className="absolute rounded-full pointer-events-none" style={{ width: 200, height: 200, background: "#4a1da0", filter: "blur(60px)", opacity: 0.5, top: -60, right: -40 }} />

              <div className="relative">
                {hasPlanTabs && (
                  <div className="inline-flex bg-white/10 border border-white/15 rounded-full p-1 mb-4">
                    {plans.map((plan, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`px-4 py-1.5 text-xs font-fredoka font-bold rounded-full transition-all ${
                          activePlanIdx === i
                            ? "bg-lime text-page-navy"
                            : "text-white/55 hover:text-white"
                        }`}
                        onClick={() => setActivePlanIdx(i)}
                      >
                        {plan.label}
                      </button>
                    ))}
                  </div>
                )}
                {planBadge && (
                  <span className={`inline-block text-xs font-fredoka font-bold px-3 py-1.5 rounded-full mb-3 ${planBadgeStyle}`}>
                    {planBadge}
                  </span>
                )}
                {strikethroughPrice && (
                  <div className="font-nunito font-bold text-sm mb-1" style={{ color: "rgba(216,255,79,0.45)", textDecoration: "line-through" }}>
                    {strikethroughPrice}
                  </div>
                )}
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-fredoka font-bold text-lime leading-none" style={{ fontSize: "clamp(40px,5vw,52px)", letterSpacing: -1 }}>
                    {displayPrice}
                  </span>
                  {durationText && (
                    <span className="font-nunito font-bold text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{durationText}</span>
                  )}
                </div>
                {priceBadgeText && (
                  <span className={`inline-block text-xs font-fredoka font-bold px-3 py-1.5 rounded-full mt-2 ${priceBadgeStyle}`}>
                    {priceBadgeText}
                  </span>
                )}
                {activePlanCampaign && showCountdown && (
                  <div className="mt-3">
                    <CampaignCountdown countdown={countdown} campaignLabel={activePlan.campaignLabel} size="lg" dark />
                  </div>
                )}
                {/* SINAVA-KADAR: 2027 */}
                {showSinavaKadarBlock && (
                  <>
                    <div className="font-nunito font-bold text-sm mt-1" style={{ color: "rgba(255,255,255,0.65)" }}>
                      {sinavaKadar.tier.maxInstallment} taksite kadar
                    </div>
                    <div className="rounded-xl mt-3 p-3" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="font-nunito text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
                        Aylık ödersen: {sinavaKadar.tier.maxInstallment} x {sinavaKadar.monthlyPriceTL.toLocaleString("tr-TR")} TL = {sinavaKadar.tier.monthlyEquivalentTL.toLocaleString("tr-TR")} TL
                        <br />
                        Sınava kadar paketle: {sinavaKadar.tier.priceTL.toLocaleString("tr-TR")} TL
                        <br />
                        <span className="font-bold text-lime">{sinavaKadar.tier.savingTL.toLocaleString("tr-TR")} TL daha az ödersin</span>
                      </div>
                    </div>
                    <p className="font-nunito text-xs mt-2" style={{ color: "rgba(255,255,255,0.45)" }}>{sinavaKadarNoteText}</p>
                    <p className="font-nunito font-bold text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>Fiyatın sınava kadar sabit, her ay yenileme yok.</p>
                  </>
                )}
                {/* SINAVA-KADAR: 2027 */}
                {showSinavaKadarCrossSell && (
                  <button
                    type="button"
                    onClick={() => setActivePlanIdx(sinavaKadarIdx)}
                    className="block text-left font-nunito font-bold text-xs mt-2 border-none bg-transparent p-0 cursor-pointer hover:underline"
                    style={{ color: "#D8FF4F" }}
                  >
                    Sınava kadar devam edeceksen ayda {sinavaKadar.tier.installmentMonthlyTL.toLocaleString("tr-TR")} TL'ye denk gelen paketi incele →
                  </button>
                )}
                {examActive && (
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {getExamDailyCost(selected) && (
                      <span className="font-nunito text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
                        Günlük sadece <strong className="text-white">{getExamDailyCost(selected)}₺</strong> ile
                      </span>
                    )}
                    {getExamSavings(selected) && (
                      <span className="inline-block bg-[#dcfce7] text-[#166534] text-[11px] font-fredoka font-bold px-2.5 py-0.5 rounded-full">
                        {getExamSavings(selected)}₺ tasarruf
                      </span>
                    )}
                  </div>
                )}
                <p className="font-nunito text-xs mt-2" style={{ color: "rgba(255,255,255,0.4)" }}>Tüm vergiler dahildir.</p>
              </div>

              <button
                className="block w-full text-center font-fredoka font-bold text-base rounded-full mt-6 relative transition-transform hover:scale-[1.02]"
                style={{ background: "#D8FF4F", color: "#1C1B8A", padding: "16px", boxShadow: "0 6px 18px rgba(216,255,79,0.3)" }}
                onClick={handleContinue}
              >
                {isSpecialTutoring ? "Öğretmenleri İncele" : "Paketi Satın Al →"}
              </button>
            </div>

            {/* Özellikler kartı (açık lila, PricingSection Hücre 2 ile aynı dil) */}
            <div className="rounded-[28px]" style={{ background: "#f4f2fa", padding: "32px 28px" }}>
              <div className="font-fredoka font-bold text-page-navy text-base mb-4" style={{ letterSpacing: 0.3 }}>
                Pakete Dahil…
              </div>
              {highlightChips.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {highlightChips.map((chip, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center font-nunito font-bold text-[11px] px-2.5 py-1 rounded-full"
                      style={
                        i % 2 === 0
                          ? { background: "var(--color-brand-light)", color: "var(--color-brand)" }
                          : { background: "#fff", color: "#6B6B8A" }
                      }
                    >
                      {chip.label}
                    </span>
                  ))}
                </div>
              )}
              <ul className="list-none flex flex-col gap-2.5">
                {features.map((f, i) => (
                  <li
                    key={i}
                    className="inline-flex items-start gap-2 rounded-xl font-nunito font-bold text-[13px] leading-snug"
                    style={{
                      background: f.included ? (i % 2 === 0 ? "#ede8fa" : "#fff0ea") : "#f1f5f9",
                      color: f.included ? (i % 2 === 0 ? "#1C1B8A" : "#FF6B35") : "#94a3b8",
                      padding: "10px 14px",
                      textDecoration: f.included ? "none" : "line-through",
                    }}
                  >
                    {f.included
                      ? <FaCheckCircle className="flex-shrink-0 mt-0.5" style={{ opacity: 0.8 }} />
                      : <FaTimesCircle className="flex-shrink-0 mt-0.5" style={{ opacity: 0.5 }} />
                    }
                    <span>
                      {f.label}
                      {f.tag && (
                        <span
                          className="inline-block font-nunito font-bold text-[10px] ml-1.5 px-2 py-0.5 rounded-full align-middle"
                          style={{ background: "rgba(255,255,255,0.6)", color: "inherit" }}
                        >
                          {f.tag}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Güven şeridi */}
          <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-5 mb-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
            <div className="flex justify-center gap-2.5 flex-wrap mb-5">
              <span className="inline-flex items-center gap-1.5 bg-[#f8fafc] text-[#475569] font-nunito font-bold text-xs px-3.5 py-2 rounded-full">
                <FaShieldAlt style={{ color: "#7340C8" }} /> %100 Güvenli Ödeme
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#f8fafc] text-[#475569] font-nunito font-bold text-xs px-3.5 py-2 rounded-full">
                <FaHeadset style={{ color: "#FF6B35" }} /> 7/24 Destek
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#f8fafc] text-[#475569] font-nunito font-bold text-xs px-3.5 py-2 rounded-full">
                <FaCreditCard className="text-page-navy" /> Taksit İmkanı
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#ecfdf5] text-[#065f46] font-nunito font-bold text-xs px-3.5 py-2 rounded-full">
                <FaUndo /> 7 Gün İade Garantisi
              </span>
            </div>
            <div className="flex justify-center gap-4 opacity-70 pt-4 border-t border-[#f1f5f9]">
              <img src="/images/kare-logo-mastercard.webp" alt="Mastercard" width="40" height="25" loading="lazy" className="h-6 object-contain grayscale hover:grayscale-0 transition-all" />
              <img src="/images/kare-logo-visa.webp" alt="Visa" width="40" height="25" loading="lazy" className="h-6 object-contain grayscale hover:grayscale-0 transition-all" />
              <img src="/images/kare-logo-troy.webp" alt="Troy" width="40" height="25" loading="lazy" className="h-6 object-contain grayscale hover:grayscale-0 transition-all" />
              <img src="/images/kare-logo-paytr.webp" alt="PayTR" width="40" height="25" loading="lazy" className="h-6 object-contain grayscale hover:grayscale-0 transition-all" />
            </div>
          </div>

          {/* Tanıtım videosu */}
          {videoEmbedUrl && (
            <div className="flex justify-center mb-6">
              <div
                className="relative rounded-[28px] overflow-hidden w-full"
                style={{
                  boxShadow: "0 20px 50px rgba(28,27,138,0.2)",
                  border: "6px solid #1C1B8A",
                }}
              >
                <div className="absolute rounded-full pointer-events-none" style={{ width: 200, height: 200, background: "#D8FF4F", filter: "blur(70px)", opacity: 0.35, top: -60, left: -40, zIndex: 0 }} />
                <div className="aspect-video relative" style={{ zIndex: 1 }}>
                  <iframe
                    src={videoEmbedUrl}
                    title="Program Tanıtımı"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                    style={{ border: 0, display: "block" }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SSS + kapanış CTA */}
          <div className="bg-white border border-[#f1f5f9] rounded-[24px] p-6 max-[768px]:p-4 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
            <div className="text-center mb-6">
              <div className="font-fredoka font-bold text-accent-orange text-[11px] uppercase mb-2" style={{ letterSpacing: 4 }}>SSS</div>
              <h3 className="font-fredoka font-bold text-page-navy text-xl">Sıkça Sorulan Sorular</h3>
            </div>
            {faqList.map((item, idx) => {
              const isOpen = activeIndex === idx;
              return (
                <div
                  key={idx}
                  className={`relative rounded-2xl border overflow-hidden mb-3 transition-all duration-300 ${isOpen ? "border-page-navy shadow-[0_0_0_3px_rgba(28,27,138,0.06)]" : "border-[#e2e8f0] hover:border-page-navy/30"}`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 ${isOpen ? "bg-lime" : "bg-transparent"}`} />
                  <button
                    className="w-full flex justify-between items-center gap-4 py-4 pl-6 pr-4 bg-white border-0 font-nunito font-bold text-[#0f172a] cursor-pointer text-left text-sm transition-colors"
                    onClick={() => toggleAccordion(idx)}
                  >
                    {item.title}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-lg font-black transition-all duration-300 ${isOpen ? "bg-lime text-page-navy rotate-45" : "bg-[#f1f5f9] text-[#64748b] rotate-0"}`}>+</div>
                  </button>
                  <div className={`overflow-hidden transition-all duration-300 bg-[#f8fafc] ${isOpen ? "max-h-[200px] py-4 pl-6 pr-4 text-[#64748b] text-sm leading-relaxed border-t border-[#f1f5f9]" : "max-h-0"}`}>
                    <p>{item.content}</p>
                  </div>
                </div>
              );
            })}

            <div className="text-center mt-8 pt-6 border-t border-[#f1f5f9]">
              <p className="font-nunito text-[#64748b] text-sm mb-4">İkna oldun mu? Yerini hemen ayırt.</p>
              <button
                className="inline-flex items-center gap-2 font-fredoka font-bold text-base rounded-full transition-transform hover:scale-[1.02]"
                style={{ background: "#D8FF4F", color: "#1C1B8A", padding: "14px 32px", boxShadow: "0 6px 18px rgba(216,255,79,0.3)" }}
                onClick={handleContinue}
              >
                {isSpecialTutoring ? "Öğretmenleri İncele" : "Paketi Satın Al →"}
              </button>
            </div>
          </div>

        </div>
      </div>

      <Testimonials />
      <Footer />
    </>
  );
};

export default PackageDetail;
