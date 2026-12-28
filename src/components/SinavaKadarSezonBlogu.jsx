// SINAVA-KADAR: 2027
import { Link } from "react-router-dom";

// /yks-yolculugu ve /lgs-hazirlik'in "Paketler" bölümleri, bu sayfalara özel
// admin-yönetimli CMS içeriğinden (offer.plans) geliyor — Package.plans[1]'e
// (Sınava Kadar) hiç bağlı değil, dolayısıyla oraya karışmadan, canlı DB
// verisinden okunan bu ayrı/bağımsız blok eklenir. Yalnızca "tier" fazında
// (1 Oca - 30 Nis 2027) görünür, sezon bitince/başlamadan önce hiç render
// edilmez (bkz. tier === null kontrolü).
export default function SinavaKadarSezonBlogu({ tier, monthlyPriceTL, pkgSlug }) {
  if (!tier) return null;
  const endDateText = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(tier.endsAt));
  const noteText = tier.nextMonthLabel
    ? `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. ${tier.nextMonthLabel}'de kalan süreye göre yeniden hesaplanır.`
    : `Bu fiyat ${endDateText}'a kadar başlayanlar için geçerlidir. Bu tarihten sonra bu seçenek kapanır.`;

  return (
    <div className="mt-8 rounded-3xl p-6 border max-w-xl mx-auto" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.12)" }}>
      <p className="font-fredoka font-bold text-white text-sm mb-3">Sınava kadar devam etmek istersen</p>
      <div className="flex items-baseline gap-2 flex-wrap mb-1">
        <span className="font-fredoka font-bold" style={{ fontSize: 28, color: "var(--color-brand-on-dark)" }}>
          ₺{tier.priceTL.toLocaleString("tr-TR")}
        </span>
        <span className="font-nunito font-bold text-xs text-white/50">{tier.maxInstallment} taksite kadar</span>
      </div>
      <p className="font-nunito text-xs leading-relaxed text-white/60 mt-2 mb-0">
        Aylık ödersen: {tier.maxInstallment} x {monthlyPriceTL.toLocaleString("tr-TR")} TL = {tier.monthlyEquivalentTL.toLocaleString("tr-TR")} TL
        <br />
        Sınava kadar paketle: {tier.priceTL.toLocaleString("tr-TR")} TL —{" "}
        <span className="font-bold" style={{ color: "var(--color-brand-on-dark)" }}>{tier.savingTL.toLocaleString("tr-TR")} TL daha az ödersin</span>
      </p>
      <p className="font-nunito text-[11px] text-white/35 mt-2 mb-0">{noteText}</p>
      <p className="font-nunito font-bold text-[11px] text-white/45 mt-1 mb-0">Fiyatın sınava kadar sabit, her ay yenileme yok.</p>
      <Link
        to={`/hemen-basla?slug=${encodeURIComponent(pkgSlug)}&plan=1`}
        className="inline-block mt-4 font-fredoka font-bold text-sm rounded-full px-6 py-2.5 no-underline transition-transform hover:scale-105"
        style={{ background: "var(--color-brand)", color: "#fff" }}
      >
        Sınava Kadar Paketini İncele →
      </Link>
    </div>
  );
}
