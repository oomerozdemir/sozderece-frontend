// SINAVA-KADAR: 2027
import { useEffect, useState } from "react";
import axios from "../utils/axios";

const LEGACY = { id: "sinava-kadar-2027", enabled: true, phase: "legacy", tier: null, monthlyPriceTL: 3890, examDates: null };

// Tüm sayfalardaki "Sınava Kadar" fiyat/karşılaştırma metinlerinin TEK veri
// kaynağı — backend'in /api/sinava-kadar-2027 endpoint'i hangi kademenin
// (ya da legacy/unavailable fazının) geçerli olduğunu sunucu saatiyle verir,
// burada hiçbir Date.now() karşılaştırması yapılmaz. İstek başarısızsa
// "legacy" (bugünkü sabit 27.900 TL davranışı, hiçbir yeni UI gösterilmez)
// kabul edilir — en güvenli varsayılan budur.
export default function useSinavaKadar2027() {
  const [status, setStatus] = useState(LEGACY);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/sinava-kadar-2027")
      .then((res) => {
        if (!cancelled && res.data?.success) setStatus(res.data.sinavaKadar);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
