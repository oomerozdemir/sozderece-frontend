import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import axios from "../utils/axios";
import CountdownPricingBanner from "./CountdownPricingBanner";
import CampaignCountdown from "./CampaignCountdown";
import useCampaignCountdown from "../hooks/useCampaignCountdown";
// KAMPANYA: yilbasi-2027
import useYilbasiKampanyasi from "../hooks/useYilbasiKampanyasi";
// SINAVA-KADAR: 2027
import useSinavaKadar2027 from "../hooks/useSinavaKadar2027";
import { toYouTubeEmbed } from "../utils/youtube";
import {
  isPromoActive,
  formatPromoEndDate,
  isExamPriceActive,
  getExamPrice,
  getExamDaysLeft,
} from "../utils/promoUtils";

const STATIC_FEATURES = [
  'Hızlı Net Getiren "Banko Konu" Odaklı Planlama',
  'Takıldığın An Ulaşabileceğin Birebir WhatsApp İletişimi',
  'Veliyi "Hadi Ders Çalış" Yükünden Kurtaran Düzenli Raporlama',
  'Evdeki Sınav Kavgalarını Bitiren Profesyonel Takip Sistemi',
  'Yanlışlarını Doğruya Çeviren Haftalık Branş Denemesi Analizleri',
  'Sıfırdan Başlayanlara Özel "Masaya Oturma Disiplini" Rutinleri',
];

const PLAN_BADGE_COLORS = {
  green: { bg: "#dcfce7", text: "#166534" },
  blue: { bg: "#dbeafe", text: "#1d4ed8" },
  orange: { bg: "#ffedd5", text: "#c2410c" },
  red: { bg: "#fee2e2", text: "#b91c1c" },
};

const FEATURES_VISIBLE = 6;

function OldPrice({ text }) {
  if (!text) return null;
  return (
    <div className="font-nunito font-bold text-sm mb-1 text-[#94a3b8]" style={{ textDecoration: "line-through" }}>
      {text}
    </div>
  );
}

// "3.890 TL / 4 hafta" tek bir bütün olarak okunsun: tutar + TL büyük, süre
// aynı satırda küçük. Süre "4 hafta" gibi kısa bir birimse satır içi, "YKS-LGS
// 2027'ye kadar" gibi cümle gibi bir açıklamaysa altta ayrı küçük satır.
const fmtAmount = (v) => {
  const t = String(v ?? "").trim();
  return /^\d{4,}$/.test(t) ? Number(t).toLocaleString("tr-TR") : t;
};
const cleanDuration = (d) => (d ? String(d).trim().replace(/^\//, "").trim() : "");
const isShortDuration = (d) => /^\d+\s*(hafta|ay|gün)/i.test(d);

function Amount({ amount, duration }) {
  const dur = cleanDuration(duration);
  const inline = dur && isShortDuration(dur);
  return (
    <div>
      <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0">
        <span className="font-fredoka font-bold text-page-navy leading-none" style={{ fontSize: "clamp(36px,3.4vw,44px)", letterSpacing: -1 }}>
          {fmtAmount(amount)}
          <span className="text-[0.55em] ml-1" style={{ letterSpacing: 0 }}>TL</span>
        </span>
        {inline && (
          <span className="font-fredoka font-bold text-[16px]" style={{ color: "#6B6B8A" }}>
            / {dur.toLocaleLowerCase("tr")}
          </span>
        )}
      </div>
      {dur && !inline && <div className="font-nunito font-bold text-xs mt-1.5 text-[#94a3b8]">{dur}</div>}
      <div className="font-nunito text-[11px] mt-1 text-[#94a3b8]">KDV Dahildir</div>
    </div>
  );
}

// Süre planı seçilince "3.890 TL sınava kadar mı?" sorusunu fiyatın hemen
// altında cevaplayan tek cümle.
function durationNote(_pkg, activePlan) {
  // Sadece süre planı (4 Hafta / Sınava Kadar) seçicisi olan paketlerde: tek
  // fiyatlı paketlerin (ör. "4 Hafta Boyunca Koçluk") süre vaadi kendi
  // özelliklerinde yazıyor, buradan farklı bir şey söylenmemeli.
  if (!activePlan) return null;
  const src = `${activePlan.durationText || ""} ${activePlan.label || ""}`;
  if (/kadar/i.test(src)) return "Tek ödemeyle sınava kadar koçluk.";
  return null;
}

// SINAVA-KADAR: 2027
const isSinavaKadarLabel = (label) => label === "Sınava Kadar" || label === "LGS'ye Kadar";

// SINAVA-KADAR: 2027 — "tier" fazında (1 Oca - 30 Nis 2027), eski üstü çizili
// statik fiyat yerine gerçek karşılaştırmalı kademe fiyatı. "X taksitle ayda
// 3.500 TL" gibi kesin bir aylık tutar iddiası KASITLI OLARAK yok — taksitli
// ödemede bankanın vade farkı öğrenciye yansıdığı için (bkz. order.controller.js
// #prepareOrder içindeki vade farkı notu) bu tutar garanti edilemez; sadece
// toplam fiyat ve azami taksit SAYISI gösterilir.
function SinavaKadarPriceBlock({ tier, monthlyPriceTL, duration }) {
  const endDateText = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(tier.endsAt));
  const noteText = tier.nextMonthLabel
    ? `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. ${tier.nextMonthLabel}'de kalan süreye göre yeniden hesaplanır.`
    : `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. Bu tarihten sonra bu seçenek kapanır.`;
  return (
    <div>
      <Amount amount={tier.priceTL.toLocaleString("tr-TR")} duration={duration} />
      <div className="font-nunito font-bold text-[13px] mt-1" style={{ color: "#64748b" }}>
        {tier.maxInstallment} taksite kadar
      </div>
      <div className="rounded-xl mt-3 p-3" style={{ background: "#F4F2FA" }}>
        <div className="font-nunito text-[12px] leading-relaxed" style={{ color: "#475569" }}>
          Aylık ödersen: {tier.maxInstallment} x {monthlyPriceTL.toLocaleString("tr-TR")} TL = {tier.monthlyEquivalentTL.toLocaleString("tr-TR")} TL
          <br />
          Sınava kadar paketle: {tier.priceTL.toLocaleString("tr-TR")} TL
          <br />
          <span className="font-bold" style={{ color: "var(--color-brand)" }}>
            {tier.savingTL.toLocaleString("tr-TR")} TL daha az ödersin
          </span>
        </div>
      </div>
      <p className="font-nunito text-[12px] mt-2 mb-0" style={{ color: "#94a3b8" }}>{noteText}</p>
      <p className="font-nunito font-bold text-[12px] mt-1 mb-0" style={{ color: "#64748b" }}>Fiyatın sınava kadar sabit, her ay yenileme yok.</p>
    </div>
  );
}

function PriceDisplay({ pkg, activePlan, onCampaignExpire, showCountdown = true, sinavaKadar }) {
  // Hook, Rules of Hooks uyumu için koşulsuz en üstte çağrılıyor — kampanya
  // aktif değilken remainingSeconds null geçiliyor, hook da null döndürüyor.
  const countdown = useCampaignCountdown({
    remainingSeconds: activePlan?.campaignActive ? activePlan.remainingSeconds : null,
    onExpire: onCampaignExpire,
  });

  if (!pkg) return null;

  if (activePlan) {
    // Plan-seviyesi kampanya ("Kasım İndirimi" vb.) — aktiflik kararı
    // SADECE backend'in verdiği activePlan.campaignActive'e bağlı, burada
    // hiçbir Date.now() karşılaştırması yapılmıyor. Üstü çizili eski fiyat
    // activePlan.unitPrice'tan (admin'in elle yazdığı oldPriceText'ten DEĞİL)
    // hesaplanıyor ki her zaman matematiksel olarak doğru olsun.
    if (activePlan.campaignActive) {
      const oldPriceTL = activePlan.unitPrice != null ? Math.round(activePlan.unitPrice / 100) : null;
      const newPriceTL = Math.round(activePlan.campaignUnitPrice / 100);
      const savingsTL = oldPriceTL != null ? oldPriceTL - newPriceTL : null;
      return (
        <div>
          <OldPrice text={oldPriceTL != null ? `${oldPriceTL.toLocaleString("tr-TR")}₺` : null} />
          <Amount amount={newPriceTL.toLocaleString("tr-TR")} duration={activePlan.durationText} />
          <span
            className="inline-block mt-2 font-fredoka font-bold text-[11px] px-2.5 py-1 rounded-full"
            style={{ background: "#17252D", color: "#E4F7F8" }}
          >
            {activePlan.campaignLabel || "Kampanya"}
            {savingsTL > 0 ? ` · ${savingsTL.toLocaleString("tr-TR")} TL avantaj` : ""}
          </span>
          {showCountdown && (
            <div className="mt-3">
              <CampaignCountdown countdown={countdown} campaignLabel={activePlan.campaignLabel} size="md" />
            </div>
          )}
        </div>
      );
    }

    // SINAVA-KADAR: 2027 — bu plan "Sınava Kadar"/"LGS'ye Kadar" ise VE
    // kademe sezonu aktifse (1 Oca - 30 Nis 2027), eski üstü çizili statik
    // fiyat yerine gerçek karşılaştırmalı kademe fiyatı gösterilir. Diğer
    // fazlarda (legacy/unavailable) bu dal hiç tetiklenmez, aşağıdaki mevcut
    // davranış aynen çalışır.
    if (isSinavaKadarLabel(activePlan.label) && sinavaKadar?.phase === "tier") {
      return <SinavaKadarPriceBlock tier={sinavaKadar.tier} monthlyPriceTL={sinavaKadar.monthlyPriceTL} duration={activePlan.durationText} />;
    }

    // "Sınava Kadar" gibi bir plan sekmesi sabit bir fiyat yerine sınav
    // tarihine göre CANLI hesaplanan bir fiyat istiyorsa (plan.dynamicExamPrice)
    // — aylık fiyat × sınava kalan ay × (1-indirim%) formülünü kullanıyoruz.
    // examDate geçmişse/tanımsızsa sessizce plan'ın kendi statik fiyatına
    // düşüyor, boş/kırık bir fiyat göstermek yerine.
    if (activePlan.dynamicExamPrice && isExamPriceActive(pkg)) {
      const price = getExamPrice(pkg);
      const days = getExamDaysLeft(pkg);
      const fullPrice = Math.round(((days / 30) * pkg.price));
      return (
        <div>
          <OldPrice text={`${fullPrice.toLocaleString("tr-TR")}₺`} />
          <Amount amount={price.toLocaleString("tr-TR")} duration={activePlan.durationText} />
        </div>
      );
    }

    const priceStr = (activePlan.priceText || `${activePlan.price}₺`).replace(/₺/g, "").trim();
    return (
      <div>
        <OldPrice text={activePlan.oldPriceText} />
        <Amount amount={priceStr} duration={activePlan.durationText} />
      </div>
    );
  }

  const examActive = isExamPriceActive(pkg);
  const promoActive = !examActive && isPromoActive(pkg);

  if (examActive) {
    const price = getExamPrice(pkg);
    const days = getExamDaysLeft(pkg);
    return (
      <div>
        <OldPrice text={pkg.priceText || `${pkg.price}₺`} />
        <Amount amount={price} />
        <span className="inline-block mt-2 font-nunito font-bold text-[11px] px-2.5 py-1 rounded-full" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
          Sınava {days} gün, indirimli
        </span>
      </div>
    );
  }

  if (promoActive) {
    return (
      <div>
        <OldPrice text={pkg.priceText || `${pkg.price}₺`} />
        <Amount amount={pkg.promoPrice} />
        <span className="inline-block mt-2 font-nunito font-bold text-[11px] px-2.5 py-1 rounded-full" style={{ background: "#ffedd5", color: "#c2410c" }}>
          {pkg.promoLabel || `${formatPromoEndDate(pkg.promoEndDate)} tarihine kadar`}
        </span>
      </div>
    );
  }

  // priceText genelde "2.000₺/30 Gün" gibi tutarı ve süreyi tek string'de
  // taşıyor — hepsini Amount'a "amount" olarak vermek süre metnini de
  // fiyatla AYNI dev punto ile gösteriyordu. "/" işaretinden bölüp süreyi
  // ayrı, küçük bir alt satıra taşıyoruz (Amount zaten bunu destekliyor).
  const priceStr = pkg.priceText || `${pkg.price}₺`;
  const cleaned = priceStr.replace(/₺/g, "").trim();
  const slashIdx = cleaned.indexOf("/");
  const priceNum = slashIdx >= 0 ? cleaned.slice(0, slashIdx).trim() : cleaned;
  const durationSuffix = slashIdx >= 0 ? `/${cleaned.slice(slashIdx + 1).trim()}` : null;
  return (
    <div>
      <OldPrice text={pkg.oldPriceText} />
      <Amount amount={priceNum} duration={durationSuffix} />
    </div>
  );
}

function PackageCard({ pkg, index, onCampaignExpire, yilbasiCampaign, sinavaKadar }) {
  const [activePlanIdx, setActivePlanIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const allPlans = Array.isArray(pkg.plans) ? pkg.plans : [];
  // SINAVA-KADAR: 2027 — 1 Mayıs 2027'den itibaren ("unavailable" fazı) bu
  // plan artık satın alınamaz; sekmesi de kendiliğinden kaybolur, deploy
  // gerekmez. Diğer fazlarda (legacy/tier) hiçbir filtre uygulanmaz.
  const plans =
    sinavaKadar?.phase === "unavailable" ? allPlans.filter((p) => !isSinavaKadarLabel(p.label)) : allPlans;
  const hasPlanTabs = plans.length > 1;
  const activePlan = hasPlanTabs ? plans[activePlanIdx] : null;
  const sinavaKadarIdx = plans.findIndex((p) => isSinavaKadarLabel(p.label));
  const showSinavaKadarCrossSell =
    hasPlanTabs && sinavaKadarIdx !== -1 && activePlanIdx !== sinavaKadarIdx && sinavaKadar?.phase === "tier";
  const planBadgeStyle = activePlan?.badge ? (PLAN_BADGE_COLORS[activePlan.badgeColor] || PLAN_BADGE_COLORS.green) : null;

  // "highlight: true" olan özellik girdileri checklist'e karışmaz — kartın
  // üstünde, alt başlığın hemen altında ayrı bir rozet/çip satırında gösterilir
  // (ör. "TYT & AYT Desteği"). Her normal checklist maddesi de kendi yanında
  // küçük, ikincil bir etiket taşıyabilir (ör. "Görüntülü Görüşme ile") —
  // "tag" alanı, label'dan ayrı stillenebilsin diye ayrı tutuluyor.
  const includedFeatures = Array.isArray(pkg.features) ? pkg.features.filter((f) => f.included) : [];
  const highlightChips = includedFeatures.filter((f) => f.highlight);
  const checklistSource = includedFeatures.filter((f) => !f.highlight);
  const allFeatures =
    checklistSource.length >= 3
      ? checklistSource.map((f) => ({ label: f.label, tag: f.tag || null }))
      : STATIC_FEATURES.map((label) => ({ label, tag: null }));
  const shownFeatures = expanded ? allFeatures : allFeatures.slice(0, FEATURES_VISIBLE);
  const remaining = allFeatures.length - FEATURES_VISIBLE;

  // CTA sözlüğü: kart tek bir net eylem sunar. Vitrin CTA'sı her zaman
  // "Paketi Satın Al" (ödeme sihirbazı); DB'deki eski/özel etiketler
  // ("Hemen Başla", "Paketi seç") kullanılmaz. Eski /pre-auth ya da
  // /paket-detay yönlendirmeleri sihirbaza çevrilir.
  const wizardHref = hasPlanTabs
    ? `/hemen-basla?slug=${encodeURIComponent(pkg.slug)}&plan=${activePlanIdx}`
    : `/hemen-basla?slug=${encodeURIComponent(pkg.slug)}`;
  const customHref = activePlan?.ctaHref || pkg.ctaHref || "";
  const useCustomHref = customHref && !/^\/(pre-auth|paket-detay)/.test(customHref);
  const ctaHref = useCustomHref ? customHref : wizardHref;
  const ctaLabel = useCustomHref ? "Paketi İncele →" : "Paketi Satın Al →";
  const noteText = durationNote(pkg, activePlan);

  const videoEmbedUrl = pkg.videoUrl ? toYouTubeEmbed(pkg.videoUrl) : null;

  // Rozetli paket "tavsiye edilen/öne çıkan" paket demek — daha kalın renkli
  // çerçeve + daha belirgin gölgeyle diğer kartlardan ayrışsın. Yeni bir alan
  // eklemeye gerek yok, mevcut `badge` alanı zaten bunun için var.
  const featured = !!pkg.badge;

  // KAMPANYA: yilbasi-2027 — bu plan spesifik olarak yılbaşı kampanyasındaysa
  // (campaignLabel eşleşmesiyle ayırt edilir; başka bir plan-seviyesi kampanya
  // — ör. gelecekteki bir "Kasım İndirimi" — bundan etkilenmez) rozet amber
  // olur ve bitiş tarihini de gösterir; sayaç ise config'teki showCountdown'a
  // (varsayılan kapalı) bağlıdır.
  const isYilbasiPlan = activePlan?.campaignActive && activePlan.campaignLabel === "Yeni yıl fiyatı";
  const showCountdown = isYilbasiPlan ? !!yilbasiCampaign?.showCountdown : true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: Math.min(index, 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col h-full rounded-[28px] bg-white"
      style={
        featured
          ? { border: "2px solid var(--color-brand)", boxShadow: "0 20px 50px rgba(14,124,136,0.20)", padding: "36px 30px" }
          : { border: "1px solid #ECEAF5", boxShadow: "0 10px 30px rgba(28,27,138,0.08)", padding: "32px 28px" }
      }
    >
      {pkg.badge && (
        <span
          className="absolute -top-3 right-7 font-fredoka font-bold text-[12px] px-3 py-1.5 rounded-full whitespace-nowrap"
          style={{ background: "var(--color-brand)", color: "#FFFFFF", boxShadow: "0 4px 12px rgba(14,124,136,0.3)" }}
        >
          {pkg.badge}
        </span>
      )}

      {activePlan?.campaignActive && (
        <span
          className="absolute -top-3 left-7 font-fredoka font-bold text-[12px] px-3 py-1.5 rounded-full whitespace-nowrap"
          style={
            isYilbasiPlan
              ? { background: "#F5A623", color: "#1C1B8A", boxShadow: "0 4px 12px rgba(245,166,35,0.35)" }
              : { background: "#17252D", color: "#E4F7F8", boxShadow: "0 4px 12px rgba(23,37,45,0.3)" }
          }
        >
          {activePlan.campaignLabel || "Kampanya"}
          {isYilbasiPlan && activePlan.campaignEndsAt
            ? ` · ${new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(activePlan.campaignEndsAt))}'a kadar`
            : ""}
        </span>
      )}

      <h3 className="font-fredoka font-bold text-page-navy text-xl leading-snug mb-1.5 pr-2">{pkg.name}</h3>
      {pkg.subtitle && (
        <p className="font-nunito text-[#64748b] text-sm leading-snug mb-3">{pkg.subtitle}</p>
      )}
      {!pkg.subtitle && <div className="mb-2.5" />}

      {highlightChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {highlightChips.map((chip, i) => (
            <span
              key={i}
              className="inline-flex items-center font-nunito font-bold text-[11px] px-2.5 py-1 rounded-full"
              style={
                i % 2 === 0
                  ? { background: "var(--color-brand-light)", color: "var(--color-brand)" }
                  : { background: "#F4F2FA", color: "#6B6B8A" }
              }
            >
              {chip.label}
            </span>
          ))}
        </div>
      )}

      {hasPlanTabs && (
        <div className="flex gap-1 rounded-full p-1 mb-4" style={{ background: "#F4F2FA" }}>
          {plans.map((plan, i) => (
            <button
              key={i}
              onClick={() => setActivePlanIdx(i)}
              className="flex-1 font-fredoka font-bold text-[12px] px-3 py-2 rounded-full border-none cursor-pointer transition-all duration-200"
              style={{
                background: activePlanIdx === i ? "#fff" : "transparent",
                color: activePlanIdx === i ? "var(--color-brand)" : "#8B87A6",
                boxShadow: activePlanIdx === i ? "0 2px 8px rgba(28,27,138,0.12)" : "none",
              }}
            >
              {plan.label}
            </button>
          ))}
        </div>
      )}

      <PriceDisplay pkg={pkg} activePlan={activePlan} onCampaignExpire={onCampaignExpire} showCountdown={showCountdown} sinavaKadar={sinavaKadar} />

      {/* SINAVA-KADAR: 2027 */}
      {showSinavaKadarCrossSell && (
        <button
          type="button"
          onClick={() => setActivePlanIdx(sinavaKadarIdx)}
          className="self-start text-left font-nunito font-bold text-[12px] mt-2 mb-0 border-none bg-transparent p-0 cursor-pointer hover:underline"
          style={{ color: "var(--color-brand)" }}
        >
          Sınava kadar devam edeceksen ayda {sinavaKadar.tier.installmentMonthlyTL.toLocaleString("tr-TR")} TL'ye denk gelen paketi incele →
        </button>
      )}

      {planBadgeStyle && (
        <span
          className="inline-block self-start mt-2 font-nunito font-bold text-[11px] px-2.5 py-1 rounded-full"
          style={{ background: planBadgeStyle.bg, color: planBadgeStyle.text }}
        >
          {activePlan.badge}
        </span>
      )}

      {noteText && (
        <p className="font-nunito font-bold text-[13px] mt-3 mb-0" style={{ color: "var(--color-brand)" }}>{noteText}</p>
      )}

      <div className="h-px my-5" style={{ background: "#F1EFF8" }} />

      <div className="flex flex-col gap-2.5 mb-2">
        {shownFeatures.map((f, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <span
              className="flex-shrink-0 flex items-center justify-center rounded-full text-[10px] font-bold mt-0.5"
              style={{ width: 18, height: 18, background: "var(--color-brand-light)", color: "var(--color-brand)" }}
            >
              ✓
            </span>
            <span className="font-nunito font-semibold text-[13px] text-[#334155] leading-snug">
              {f.label}
              {f.tag && (
                <span
                  className="inline-block font-nunito font-bold text-[10px] ml-1.5 px-2 py-0.5 rounded-full align-middle"
                  style={{ background: "#F1EFF8", color: "#8B87A6" }}
                >
                  {f.tag}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="self-start font-nunito font-bold text-[12px] text-accent-orange hover:underline mb-2 mt-1"
        >
          {expanded ? "Daha az göster" : `+${remaining} özellik daha`}
        </button>
      )}

      <div className="flex-1" />

      <Link
        to={ctaHref}
        className="block text-center no-underline font-fredoka font-bold text-[15px] rounded-full mt-5 transition-transform hover:scale-105"
        style={{ background: "var(--color-brand)", color: "#FFFFFF", padding: "14px" }}
      >
        {ctaLabel}
      </Link>
      {!useCustomHref && (
        <Link
          to={`/paket-detay?slug=${encodeURIComponent(pkg.slug)}`}
          className="block text-center no-underline font-nunito font-bold text-[13px] text-[#8B87A6] hover:text-page-navy mt-3 transition-colors"
        >
          Paketi İncele
        </Link>
      )}

      {videoEmbedUrl && (
        <div className="rounded-2xl overflow-hidden mt-5" style={{ border: "1px solid #ECEAF5" }}>
          <div className="aspect-video">
            <iframe
              src={videoEmbedUrl}
              title={`${pkg.name} Tanıtımı`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
              style={{ border: 0, display: "block" }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function PricingSection({ packages: packagesProp, onPackagesRefetch }) {
  const [tab, setTab] = useState("yks");
  const [ownPackages, setOwnPackages] = useState([]);
  const [video, setVideo] = useState(null);
  // KAMPANYA: yilbasi-2027
  const yilbasiCampaign = useYilbasiKampanyasi();
  // SINAVA-KADAR: 2027
  const sinavaKadar = useSinavaKadar2027();

  // Tek URL kaynağı: paylaşılan axios instance (bkz. utils/axios.js) —
  // önceden burada process.env.REACT_APP_API_URL ile ham fetch kullanılıyordu,
  // repo'da bu env var'ı tanımlayan bir .env olmadığından yerel geliştirmede
  // sessizce başarısız oluyordu.
  const refetchOwnPackages = () => {
    axios.get("/api/packages")
      .then((r) => { if (r.data.success) setOwnPackages(r.data.packages); })
      .catch(() => {});
  };

  // packages prop verildiyse (HomePage.jsx kendi fetch'ini yukarı çekip
  // HomepageCampaignBanner ile paylaşıyorsa) kendi isteğini ATMA — tek
  // /api/packages isteği olsun. Verilmezse (başka bir sayfada tek başına
  // kullanılırsa) geriye dönük uyumlu olarak kendi içinde fetch eder.
  useEffect(() => {
    if (packagesProp) return;
    refetchOwnPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packagesProp]);

  // Kampanya sayacı 0'a inince ya da tab uzun süre arka planda kaldıktan
  // sonra geri gelince çağrılır — packages prop'tan geliyorsa üst sayfanın
  // (HomePage) KENDİ fetch fonksiyonunu tetikler (tek /api/packages isteği
  // ilkesi burada da korunur), yoksa kendi iç refetch'ine düşer.
  const refetchPackages = onPackagesRefetch || refetchOwnPackages;

  useEffect(() => {
    axios.get("/api/settings/pricing-video")
      .then((r) => setVideo(r.data))
      .catch(() => {});
  }, []);

  const packages = packagesProp || ownPackages;

  const activeVideo = video?.[tab === "lgs" ? "lgs" : "yks"];
  const videoEmbedUrl = activeVideo?.enabled && activeVideo?.videoUrl ? toYouTubeEmbed(activeVideo.videoUrl) : null;

  // Rozetli ("tavsiye edilen") paket, displayOrder ne olursa olsun sekmenin
  // en başında görünsün — Array.sort kararlı (stable) olduğu için rozetsizler
  // kendi aralarındaki mevcut sırayı koruyor.
  const byFeaturedFirst = (a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0);
  const yksPackages = packages.filter((p) => p.type !== "lgs").sort(byFeaturedFirst);
  const lgsPackages = packages.filter((p) => p.type !== "yks").sort(byFeaturedFirst);
  const visible = tab === "lgs" ? lgsPackages : yksPackages;

  return (
    <section id="paketler" className="relative overflow-hidden bg-white">
      <style>{`
        .pkg-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 400px));
          justify-content: center;
          gap: 24px;
          align-items: stretch;
        }
        @media (max-width: 580px) {
          .pricing-section-pad { padding-left: 20px !important; padding-right: 20px !important; }
        }
      `}</style>

      {/* Sol dikey şerit */}
      <div className="absolute left-0 top-0 bottom-0 w-2" style={{ background: "linear-gradient(to bottom, var(--color-dark), var(--color-brand))", zIndex: 1 }} />

      {/* Sağ üst dekoratif blok */}
      <div className="absolute top-0 right-0" style={{ width: 340, height: 340, background: "var(--color-brand-light)", borderRadius: "0 0 0 100%", opacity: 0.6, zIndex: 0 }} />

      {/* Sol alt dekoratif daire */}
      <div className="absolute" style={{ bottom: 0, left: 60, width: 200, height: 200, background: "var(--color-brand-light)", borderRadius: "50%", opacity: 0.6, zIndex: 0 }} />

      <div
        className="mx-auto py-14 md:py-20 relative pricing-section-pad"
        style={{ maxWidth: 1280, paddingLeft: 60, paddingRight: 60, zIndex: 2 }}
      >
        {/* Başlık */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="text-center mb-8 md:mb-10"
        >
          <div className="font-fredoka font-bold text-accent-orange text-[12px] uppercase mb-3" style={{ letterSpacing: 4 }}>
            PAKETLER &amp; FİYATLAR
          </div>
          <h2 className="font-fredoka font-bold m-0 leading-[1]" style={{ letterSpacing: -1, fontSize: "clamp(34px, 4.5vw, 60px)" }}>
            <span className="block text-page-navy">YKS &amp; LGS</span>
            <span className="block" style={{ color: "var(--color-brand)" }}>Koçluk Paketleri</span>
          </h2>
          <p className="font-nunito font-bold text-[#64748b] text-base leading-relaxed mt-4 mx-auto" style={{ maxWidth: 480 }}>
            İhtiyacına uygun koçluk paketini seç. Paket içeriklerini ve fiyatları aşağıda inceleyebilirsin.
          </p>
        </motion.div>

        {/* Geri sayım banner */}
        <CountdownPricingBanner />

        {/* Sekme seçici — paketlerin tam üstünde */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <div className="flex gap-1 rounded-full p-1.5" style={{ background: "#f4f2fa" }}>
            {[
              { key: "yks", label: "YKS" },
              { key: "lgs", label: "LGS" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="font-fredoka font-bold text-[17px] px-7 py-3 rounded-full border-none cursor-pointer transition-all duration-200"
                style={{
                  background: tab === t.key ? "var(--color-brand)" : "transparent",
                  color: tab === t.key ? "#FFFFFF" : "#6B6B8A",
                  boxShadow: tab === t.key ? "0 4px 14px rgba(28,27,138,0.3)" : "none",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Paket kartları — sekmedeki her paket için ayrı kart, yeni paket eklendikçe otomatik çoğalır */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {visible.length > 0 ? (
              <div className="pkg-grid">
                {visible.map((pkg, i) => (
                  <PackageCard key={pkg.slug} pkg={pkg} index={i} onCampaignExpire={refetchPackages} yilbasiCampaign={yilbasiCampaign} sinavaKadar={sinavaKadar} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 font-nunito font-bold text-[#94a3b8]">
                Bu kategoride şu an vitrine açık paket yok.
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Tanıtım videosu (sekme geneli) */}
        {videoEmbedUrl && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="flex justify-center mt-14"
          >
            <div className="w-full" style={{ maxWidth: 760 }}>
              <div
                className="relative rounded-[28px] overflow-hidden"
                style={{
                  boxShadow: "0 20px 50px rgba(28,27,138,0.2)",
                  border: "6px solid var(--color-dark)",
                }}
              >
                <div className="absolute rounded-full pointer-events-none" style={{ width: 200, height: 200, background: "var(--color-brand)", filter: "blur(70px)", opacity: 0.35, top: -60, left: -40, zIndex: 0 }} />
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
          </motion.div>
        )}
      </div>
    </section>
  );
}
