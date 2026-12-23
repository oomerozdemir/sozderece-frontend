// KAMPANYA: yilbasi-2027
import { useEffect, useState } from "react";
import axios from "../utils/axios";

const INACTIVE = { active: false, consistent: false, showFormNote: false, showCountdown: false };

// Tüm sayfalardaki şerit/rozet/etiketlerin TEK veri kaynağı — backend'in
// /api/campaigns/yilbasi-2027 endpoint'i aktiflik kararını sunucu saatiyle
// (Package.plans[]'tan) verir, burada hiçbir Date.now() karşılaştırması
// yapılmaz. Aktif değilken ya da istek başarısızsa sessizce pasif kabul
// edilir (kampanya gösterimi opsiyonel bir UI katmanı, hata fırlatmaz).
export default function useYilbasiKampanyasi() {
  const [campaign, setCampaign] = useState(INACTIVE);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/campaigns/yilbasi-2027")
      .then((res) => {
        if (!cancelled && res.data?.success) setCampaign(res.data.campaign);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return campaign;
}
