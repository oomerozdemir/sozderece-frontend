// KAMPANYA: yilbasi-2027
import React from "react";
import { useLocation } from "react-router-dom";
import { scrollToId } from "../utils/scrollToId";
import useYilbasiKampanyasi from "../hooks/useYilbasiKampanyasi";

const dayMonthFmt = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" });
const weekdayFmt = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long" });
const timeFmt = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });

// Tüm sayfaların üstünde (Navbar'ın hemen üzerinde), normal akışta bir blok —
// sticky/fixed DEĞİL, bu yüzden scroll'da Navbar'ın kendi sticky davranışıyla
// çakışmaz ve sayfa düzeninde kayma yaratmaz. Fiyat ve bitiş tarihi SADECE
// useYilbasiKampanyasi'nin (backend) döndürdüğü değerlerden üretilir — elle
// yazılmış bir tutar yok, bu yüzden şeritte yazan rakamla ödemede çekilen
// tutar hiçbir zaman ayrışamaz.
export default function YilbasiKampanyasiSeridi() {
  const campaign = useYilbasiKampanyasi();
  const location = useLocation();

  if (!campaign?.active) return null;

  const endDate = new Date(campaign.endsAt);
  const fullEndText = `${dayMonthFmt.format(endDate)} ${weekdayFmt.format(endDate)} ${timeFmt.format(endDate)}'a kadar`;
  const shortEndText = `${dayMonthFmt.format(endDate)}'a kadar`;
  const oldPrice = campaign.oldPriceTL?.toLocaleString("tr-TR");
  const newPrice = campaign.newPriceTL?.toLocaleString("tr-TR");

  const handleClick = (e) => {
    if (location.pathname !== "/") return;
    e.preventDefault();
    scrollToId("paketler");
  };

  return (
    <div className="w-full px-4 py-2 text-center" style={{ background: "#1C1B8A" }}>
      <a
        href="/#paketler"
        onClick={handleClick}
        className="font-nunito font-bold text-[12px] leading-snug no-underline sm:hidden"
        style={{ color: "#fff" }}
      >
        Yeni yıl fiyatı {newPrice} TL · {shortEndText}{" "}
        <span style={{ color: "#F5A623" }}>→</span>
      </a>

      <a
        href="/#paketler"
        onClick={handleClick}
        className="hidden sm:inline font-nunito font-bold text-[13px] leading-snug no-underline"
        style={{ color: "#fff" }}
      >
        Yeni yıl fiyatı: YKS ve LGS 4 haftalık paketler {newPrice} TL ({oldPrice} TL yerine) · {fullEndText}{" "}
        <span style={{ color: "#F5A623" }}>Paketi İncele →</span>
      </a>
    </div>
  );
}
