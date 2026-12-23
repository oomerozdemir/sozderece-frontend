import React, { useState, useEffect } from "react";
import { scrollToId } from "../utils/scrollToId";
// KAMPANYA: yilbasi-2027
import useYilbasiKampanyasi from "../hooks/useYilbasiKampanyasi";
import { motion, AnimatePresence } from "framer-motion";
import { FaClipboardList, FaChartLine, FaChevronLeft, FaChevronRight, FaPlay, FaPause } from "react-icons/fa";

const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: "easeOut" },
};



// Ortak metin/renk tokenleri — beyaz zemine göre.
const TEXT_DARK = "#150E33";
const TEXT_65 = "rgba(21,14,51,0.65)";
const TEXT_50 = "rgba(21,14,51,0.5)";
const TEXT_45 = "rgba(21,14,51,0.45)";
const TEXT_40 = "rgba(21,14,51,0.4)";
const BORDER_SOFT = "rgba(21,14,51,0.1)";
const FILL_SOFT = "#F1F0F6";

// Eyebrow etiketi: rozet/pill + nokta yerine sade, kesik bir "kicker" —
// küçük renkli bir çentik + koyu, izli büyük harf metin. Kutu/arka plan yok.
function Eyebrow({ children, accent = "var(--color-brand)" }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span style={{ width: 26, height: 3, borderRadius: 2, background: accent, display: "inline-block" }} />
      <span className="font-fredoka text-sm font-bold tracking-[0.14em] uppercase" style={{ color: "var(--color-dark)" }}>
        {children}
      </span>
    </span>
  );
}

// Hero'nun tek net eylemi: paketler bölümüne kaydır. İkincil eylem süreç
// bölümüne kaydırır. Tüm slaytlarda aynı — sayfayı terk eden "Başvur" yok.
function HeroCtas({ className = "" }) {
  const go = (id) => (e) => {
    e.preventDefault();
    scrollToId(id);
  };
  return (
    <motion.div
      {...fadeUp}
      transition={{ ...fadeUp.transition, delay: 0.24 }}
      className={`flex flex-wrap gap-4 max-[640px]:flex-col max-[640px]:gap-3 ${className}`}
    >
      <a
        href="#paketler"
        onClick={go("paketler")}
        className="inline-flex items-center justify-center gap-2 text-white font-fredoka font-bold text-[18px] max-[640px]:text-[17px] px-9 py-4 rounded-full no-underline transition-transform hover:scale-105"
        style={{
          background: "var(--color-brand)",
          animation: "heroPulse 2.5s ease-out infinite",
          letterSpacing: "0.3px",
        }}
      >
        Paketleri &amp; Fiyatları Gör ↓
      </a>
      <a
        href="#nasil-calisir"
        onClick={go("nasil-calisir")}
        className="inline-flex items-center justify-center gap-2 font-fredoka font-semibold text-[16px] px-7 py-4 rounded-full no-underline transition-all hover:bg-black/[0.04]"
        style={{ border: `1.5px solid ${BORDER_SOFT}`, color: TEXT_DARK }}
      >
        Koçluk Nasıl İşliyor?
      </a>
    </motion.div>
  );
}

// Mobilde masaüstündeki rota kartı gizli — mekanizmayı 3 küçük adımla anlatan
// kompakt bir şerit (ekranı uzatmadan).
function MobileMechanism() {
  const items = [
    { n: "1", t: "Kişisel Rota", c: "var(--color-dark)" },
    { n: "2", t: "İlerleme Takibi", c: "var(--color-brand)" },
    { n: "3", t: "Dinamik Planlama", c: "var(--color-brand-hover)" },
  ];
  return (
    <div className="hidden max-[960px]:flex items-center gap-1.5 flex-wrap mb-7">
      {items.map((it, i) => (
        <React.Fragment key={it.n}>
          <span
            className="inline-flex items-center gap-1.5 rounded-full pl-1 pr-3 py-1 font-fredoka font-bold text-[12px]"
            style={{ background: `${it.c}14`, color: it.c }}
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] text-white"
              style={{ background: it.c }}
            >
              {it.n}
            </span>
            {it.t}
          </span>
          {i < items.length - 1 && <span style={{ color: TEXT_40 }}>→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════
// SLAYT 1 — Varsayılan (YKS + LGS genel)
// ══════════════════════════════════════════════
function DefaultSlide() {
  // KAMPANYA: yilbasi-2027 — sadece bu (genel tanıtım/1.) slaytta gösterilir.
  const yilbasiCampaign = useYilbasiKampanyasi();
  const yilbasiEndText = yilbasiCampaign?.active && yilbasiCampaign?.endsAt
    ? new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(yilbasiCampaign.endsAt))
    : null;
  const trustPoints = ["500+ Öğrenciyle Deneyim", "Sınava Kadar Koçluk Desteği"];
  const weeklyItems = [
    { text: "Matematik", done: true },
    { text: "Fizik", done: true },
    { text: "Deneme Analizi", done: false },
  ];

  return (
    <div className="grid grid-cols-[1fr_auto] gap-16 items-center max-[960px]:grid-cols-1">
      {/* Sol — metin */}
      <div>
        <motion.div {...fadeUp} className="mb-5">
          <Eyebrow accent="var(--color-brand)">LGS &amp; YKS Koçluğu</Eyebrow>
        </motion.div>

        <motion.h1
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="font-fredoka text-[68px] max-[900px]:text-[52px] max-[640px]:text-[42px] max-[400px]:text-[34px] leading-[1.05] mb-5"
          style={{ letterSpacing: "-0.5px", maxWidth: 640, color: TEXT_DARK }}
        >
          Sınava Çok Çalışarak Değil,{" "}
          <span style={{
            background: "linear-gradient(90deg, var(--color-brand-hover), var(--color-brand), var(--color-brand-hover))",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "heroShimmer 3s linear infinite",
          }}>Doğru Bir Rotayla</span> Hazırlan.
        </motion.h1>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.15 }}
          className="font-nunito font-bold text-[19px] max-[640px]:text-base leading-relaxed mb-3"
          style={{ maxWidth: 520, color: TEXT_65 }}
        >
          Ne çalışacağını bil, ilerlemeni takip et ve ihtiyaçlarına göre çalışma planını güncelle.
        </motion.p>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.19 }}
          className="font-fredoka font-bold text-[13px] tracking-[0.06em] mb-7 max-[960px]:hidden"
          style={{ color: "var(--color-brand)" }}
        >
          Kişisel Rota <span style={{ color: TEXT_40 }}>→</span> İlerleme Takibi <span style={{ color: TEXT_40 }}>→</span> Dinamik Planlama
        </motion.p>
        <MobileMechanism />

        {yilbasiEndText && (
          <div className="font-nunito font-bold text-[12px] mb-2" style={{ color: "#F5A623" }}>
            Yeni yıl fiyatı {yilbasiEndText}'a kadar
          </div>
        )}

        <HeroCtas className="mb-8" />

        <div className="flex flex-wrap gap-3">
          {trustPoints.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
              className="inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5"
              style={{ border: `1px solid ${BORDER_SOFT}` }}
            >
              <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "var(--color-brand)" }}>
                <svg width="10" height="10" viewBox="0 0 12 12">
                  <polyline points="2 6 5 9 10 3" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span className="font-nunito font-bold text-[13px]" style={{ color: TEXT_DARK }}>{t}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Sağ — floating kartlar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="flex-shrink-0 max-[960px]:hidden"
      >
        <div className="relative" style={{ width: 440, height: 492 }}>
          {/* Ana kart — bu haftaki rota. Boyut ve konumlar orijinal
              (390×440) düzenden %12 büyütülerek türetildi — oranlar aynı
              kaldığı için rozetlerle olan (kasıtlı, köşeye hafif taşan)
              ilişkisi bozulmuyor; sadece kontrast/okunabilirlik arttı. */}
          <div style={{
            position: "absolute", top: 78, left: 45,
            width: 350,
            background: "#FFFFFF",
            border: "1.5px solid #D7E4E6",
            borderRadius: 28, padding: "30px 26px",
            animation: "heroFloat1 5s ease-in-out infinite",
            boxShadow: "0 26px 56px rgba(21,14,51,0.15)",
          }}>
            <div className="font-fredoka font-bold text-[15px] tracking-[0.12em] uppercase mb-4" style={{ color: "var(--color-dark)" }}>
              Bu Haftaki Rotan
            </div>
            {weeklyItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3.5 mb-4">
                <div style={{
                  width: 23, height: 23, borderRadius: "50%", flexShrink: 0,
                  background: item.done ? "var(--color-brand)" : FILL_SOFT,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {item.done && (
                    <svg width="12" height="12" viewBox="0 0 12 12">
                      <polyline points="2 6 5 9 10 3" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
                <span className="font-nunito font-bold text-[15px]" style={{ color: item.done ? TEXT_DARK : TEXT_40 }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>

          {/* Turkuaz rozet — haftalık plan tamamlanma oranı */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            background: "var(--color-brand)", borderRadius: 20, padding: "17px 23px",
            animation: "heroFloat2 4s ease-in-out infinite",
            boxShadow: "0 14px 32px rgba(14,124,136,0.4)",
          }}>
            <div className="font-fredoka font-bold text-white text-[28px] leading-none">%82</div>
            <div className="font-nunito font-bold text-white/80 text-xs mt-0.5">Haftalık plan tamamlandı</div>
          </div>

          {/* "Koç geri bildirimi" rozeti */}
          <div style={{
            position: "absolute", bottom: 11, right: 0,
            background: "var(--color-brand-light)", borderRadius: 18, padding: "15px 21px",
            animation: "heroFloat3 6s ease-in-out infinite",
            boxShadow: "0 12px 28px rgba(14,124,136,0.2)",
          }}>
            <div className="font-fredoka font-bold text-page-dark text-[15px] leading-snug flex items-center gap-1.5">
              Koç geri bildirimi
              <svg width="13" height="13" viewBox="0 0 12 12">
                <polyline points="2 6 5 9 10 3" fill="none" stroke="#17252D" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Rota güncellendi rozeti */}
          <div style={{
            position: "absolute", top: 336, left: -20,
            background: "var(--color-brand-light)",
            border: "1.5px solid #B9E4E7",
            borderRadius: 18, padding: "13px 19px",
            animation: "heroFloat1 5.5s ease-in-out infinite",
            boxShadow: "0 12px 26px rgba(14,124,136,0.14)",
          }}>
            <div className="font-fredoka font-bold text-[15px] flex items-center gap-1.5" style={{ color: "var(--color-brand)" }}>
              Rota güncellendi <span>↗</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ══════════════════════════════════════════════
// SLAYT 2 — LGS'ye özel
// ══════════════════════════════════════════════
function LgsSlide() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-16 items-center max-[960px]:grid-cols-1">
      {/* Sol — metin */}
      <div>
        <motion.div {...fadeUp} className="mb-7">
          <Eyebrow accent="var(--color-brand)">LGS Koçluğu</Eyebrow>
        </motion.div>

        <motion.h1
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="font-fredoka text-[64px] max-[900px]:text-[46px] max-[640px]:text-[38px] max-[400px]:text-[30px] leading-[1.05] mb-6"
          style={{ letterSpacing: "-0.5px", maxWidth: 640, color: TEXT_DARK }}
        >
          8. Sınıf Stresi Bitsin, {" "}
          <span style={{
            background: "linear-gradient(90deg, var(--color-brand), var(--color-dark), var(--color-brand))",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "heroShimmer 3s linear infinite",
          }}>LGS'ye Hazır Gitsin.</span>
        </motion.h1>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.15 }}
          className="font-nunito font-bold text-[19px] max-[640px]:text-base leading-relaxed mb-10"
          style={{ maxWidth: 520, color: TEXT_65 }}
        >
          Günlük takip, telefon yönetimi ve haftalık veli raporuyla LGS'ye kadar yanında biri olsun — istediğin an arayıp ulaşabileceğin biri.
        </motion.p>

        <HeroCtas className="" />
      </div>

      {/* Sağ — floating kartlar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="flex-shrink-0 max-[960px]:hidden"
      >
        <div className="relative" style={{ width: 390, height: 440 }}>
          {/* Ana kart — haftalık plan */}
          <div style={{
            position: "absolute", top: 70, left: 40,
            width: 310,
            background: "#FFFFFF",
            border: "1px solid #ECEAF3",
            borderRadius: 28, padding: "28px 24px",
            animation: "heroFloat1 5s ease-in-out infinite",
            boxShadow: "0 24px 50px rgba(21,14,51,0.1)",
          }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-full flex items-center justify-center font-fredoka font-bold text-white text-xs flex-shrink-0" style={{ background: "var(--color-brand)" }}>
                M
              </div>
              <div className="font-fredoka font-bold text-sm tracking-[0.06em] uppercase" style={{ color: "var(--color-brand)" }}>
                Mert'in Bu Haftası
              </div>
            </div>
            {[
              { text: "Türkçe: Paragraf — 2 ders", done: true },
              { text: "Matematik: Denklemler — 1 ders", done: true },
              { text: "Deneme Analizi — Cuma", done: false },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 mb-3.5">
                <div style={{
                  width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                  background: item.done ? "var(--color-brand)" : FILL_SOFT,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {item.done && (
                    <svg width="11" height="11" viewBox="0 0 12 12">
                      <polyline points="2 6 5 9 10 3" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
                <span className="font-nunito font-bold text-sm" style={{ color: item.done ? TEXT_DARK : TEXT_40 }}>
                  {item.text}
                </span>
              </div>
            ))}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-nunito font-bold text-[11px] uppercase tracking-wide" style={{ color: TEXT_45 }}>Tamamlanma</span>
                <span className="font-fredoka font-bold text-xs" style={{ color: "var(--color-brand)" }}>%65</span>
              </div>
              <div style={{ height: 6, borderRadius: 999, background: FILL_SOFT, overflow: "hidden" }}>
                <div style={{ height: "100%", width: "65%", borderRadius: 999, background: "var(--color-brand)" }} />
              </div>
            </div>
          </div>

          {/* Mor rozet — net artışı */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            background: "var(--color-brand)", borderRadius: 20, padding: "16px 22px",
            animation: "heroFloat2 4s ease-in-out infinite",
            boxShadow: "0 12px 30px rgba(14,124,136,0.35)",
          }}>
            <div className="flex items-center gap-1.5">
              <span className="font-fredoka font-bold text-white text-[28px] leading-none">+38</span>
              <FaChartLine size={16} color="#FFFFFF" />
            </div>
            <div className="font-nunito font-bold text-white/80 text-xs mt-0.5">Net artışı</div>
          </div>

          {/* Açık lila rozet — veli raporu (turuncu CTA'dan dikkat çalmasın diye
              ana kartla aynı beyaz dilde, mor bir vurgu şeridiyle) */}
          <div style={{
            position: "absolute", bottom: 10, right: 0,
            background: "var(--color-brand-light)",
            border: "1px solid #C9E9EB",
            borderRadius: 18, padding: "14px 20px",
            animation: "heroFloat3 6s ease-in-out infinite",
            boxShadow: "0 10px 24px rgba(21,14,51,0.08)",
          }}>
            <div className="font-fredoka font-bold text-[15px] leading-snug" style={{ color: "var(--color-brand)" }}>Veli raporu</div>
            <div className="font-fredoka font-bold text-[15px] flex items-center gap-1.5" style={{ color: "var(--color-brand)" }}>her hafta <FaClipboardList size={13} color="var(--color-brand)" /></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ══════════════════════════════════════════════
// SLAYT 4 — YKS'ye özel (LGS slaydıyla simetrik)
// ══════════════════════════════════════════════
function YksSlide() {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-16 items-center max-[960px]:grid-cols-1">
      {/* Sol — metin */}
      <div>
        <motion.div {...fadeUp} className="mb-7">
          <Eyebrow accent="var(--color-brand)">YKS Koçluğu</Eyebrow>
        </motion.div>

        <motion.h1
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="font-fredoka text-[64px] max-[900px]:text-[46px] max-[640px]:text-[38px] max-[400px]:text-[30px] leading-[1.05] mb-6"
          style={{ letterSpacing: "-0.5px", maxWidth: 640, color: TEXT_DARK }}
        >
          YKS'de En Zor Şey Daha Fazla Çalışmak Değil. {" "}
          <span style={{
            background: "linear-gradient(90deg, var(--color-dark), var(--color-brand), var(--color-dark))",
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "heroShimmer 3s linear infinite",
          }}>Neye Çalışacağını Bilmek.</span>
        </motion.h1>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.15 }}
          className="font-nunito font-bold text-[19px] max-[640px]:text-base leading-relaxed mb-4"
          style={{ maxWidth: 520, color: TEXT_65 }}
        >
          Hangi konuya öncelik vereceğini, bu hafta ne çalışacağını ve denemelerine göre rotanı nasıl değiştireceğini tek başına düşünmek zorunda kalma.
        </motion.p>

        <motion.p
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.19 }}
          className="font-fredoka font-bold text-[13px] tracking-[0.06em] mb-10"
          style={{ color: "var(--color-brand)" }}
        >
          Kişisel Rota <span style={{ color: TEXT_40 }}>→</span> İlerleme Takibi <span style={{ color: TEXT_40 }}>→</span> Dinamik Planlama
        </motion.p>

        <HeroCtas className="" />
      </div>

      {/* Sağ — floating kartlar */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="flex-shrink-0 max-[960px]:hidden"
      >
        <div className="relative" style={{ width: 390, height: 440 }}>
          {/* Ana kart — haftalık plan */}
          <div style={{
            position: "absolute", top: 70, left: 40,
            width: 310,
            background: "#FFFFFF",
            border: "1px solid #ECEAF3",
            borderRadius: 28, padding: "28px 24px",
            animation: "heroFloat1 5s ease-in-out infinite",
            boxShadow: "0 24px 50px rgba(21,14,51,0.1)",
          }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-full flex items-center justify-center font-fredoka font-bold text-white text-xs flex-shrink-0" style={{ background: "var(--color-brand)" }}>
                Z
              </div>
              <div className="font-fredoka font-bold text-sm tracking-[0.06em] uppercase" style={{ color: "var(--color-brand)" }}>
                Zeynep'in Bu Haftası
              </div>
            </div>
            {[
              { text: "Matematik: Fonksiyonlar — 2 ders", done: true },
              { text: "Fizik: Hareket — 1 ders", done: true },
              { text: "Deneme Analizi — Pazar", done: false },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 mb-3.5">
                <div style={{
                  width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                  background: item.done ? "var(--color-brand)" : FILL_SOFT,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {item.done && (
                    <svg width="11" height="11" viewBox="0 0 12 12">
                      <polyline points="2 6 5 9 10 3" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
                <span className="font-nunito font-bold text-sm" style={{ color: item.done ? TEXT_DARK : TEXT_40 }}>
                  {item.text}
                </span>
              </div>
            ))}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-nunito font-bold text-[11px] uppercase tracking-wide" style={{ color: TEXT_45 }}>Tamamlanma</span>
                <span className="font-fredoka font-bold text-xs" style={{ color: "var(--color-brand)" }}>%72</span>
              </div>
              <div style={{ height: 6, borderRadius: 999, background: FILL_SOFT, overflow: "hidden" }}>
                <div style={{ height: "100%", width: "72%", borderRadius: 999, background: "var(--color-brand)" }} />
              </div>
            </div>
          </div>

          {/* Lacivert rozet — hedef tamamlanma */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            background: "var(--color-brand)", borderRadius: 20, padding: "16px 22px",
            animation: "heroFloat2 4s ease-in-out infinite",
            boxShadow: "0 12px 30px rgba(14,124,136,0.35)",
          }}>
            <div className="font-fredoka font-bold text-white text-[28px] leading-none">3/4</div>
            <div className="font-nunito font-bold text-white/80 text-xs mt-0.5">Hedef tamamlandı</div>
          </div>

          {/* Açık lacivert rozet — deneme takibi (turuncu CTA'dan dikkat
              çalmasın diye ana kartla aynı beyaz dilde, lacivert vurgu şeridiyle) */}
          <div style={{
            position: "absolute", bottom: 10, right: 0,
            background: "var(--color-brand-light)",
            border: "1px solid #C9E9EB",
            borderRadius: 18, padding: "14px 20px",
            animation: "heroFloat3 6s ease-in-out infinite",
            boxShadow: "0 10px 24px rgba(21,14,51,0.08)",
          }}>
            <div className="font-fredoka font-bold text-[15px] leading-snug" style={{ color: "var(--color-brand)" }}>Deneme takibi</div>
            <div className="font-fredoka font-bold text-[15px] flex items-center gap-1.5" style={{ color: "var(--color-brand)" }}>her hafta <FaClipboardList size={13} color="var(--color-brand)" /></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function HeroSection() {
  const slides = [
    { key: "default", label: "Genel Tanıtım", content: <DefaultSlide /> },
    { key: "yks", label: "YKS Koçluğu", content: <YksSlide /> },
    { key: "lgs", label: "LGS Koçluğu", content: <LgsSlide /> },
  ];

  const [activeIdx, setActiveIdx] = useState(0);

  // Erişilebilirlik (ui-ux-pro-max skill'inden gelen "auto-rotation-controls"
  // ve "reduced-motion" kuralları): kullanıcı azaltılmış hareket istiyorsa
  // veya carousel'in üzerine gelmiş/odaklanmışsa ya da elle durdurmuşsa
  // otomatik geçiş durur.
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const autoPlayActive = slides.length > 1 && !isPaused && !isHovered && !prefersReducedMotion;

  useEffect(() => {
    if (!autoPlayActive) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % slides.length);
    }, 7000);
    return () => clearInterval(id);
  }, [autoPlayActive, slides.length]);

  const goToSlide = (i) => setActiveIdx((i + slides.length) % slides.length);

  return (
    <section
      className="relative overflow-hidden mx-3 sm:mx-6 lg:mx-10 mt-3 rounded-[32px] max-[640px]:rounded-[22px]"
      style={{
        background: "#FFFFFF",
        border: "1px solid #F0EFF5",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsHovered(false);
      }}
    >
      <style>{`
        @keyframes heroFloat1   { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-18px) rotate(6deg)} }
        @keyframes heroFloat2   { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-12px) rotate(-8deg)} }
        @keyframes heroFloat3   { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-22px) rotate(4deg)} }
        @keyframes heroShimmer  { 0%{background-position:200% center} 100%{background-position:-200% center} }
        @keyframes heroPulse    { 0%{box-shadow:0 8px 28px rgba(14,124,136,0.35),0 0 0 0 rgba(14,124,136,0.4)} 70%{box-shadow:0 8px 28px rgba(14,124,136,0.35),0 0 0 20px rgba(14,124,136,0)} 100%{box-shadow:0 8px 28px rgba(14,124,136,0.35),0 0 0 0 rgba(14,124,136,0)} }
        
        /* Slaytların hepsi birebir aynı boyutta olsun diye sabit bir
           "viewport" yüksekliği — içerik slayta göre değişse de kayan
           alan büyüyüp küçülmüyor. Masaüstünde sabit height (sağdaki
           floating kart grubu zaten 440px sabit), mobilde min-height
           (tek sütuna düşünce metin sarmasına göre taşma olmasın diye). */
        .hero-slide-viewport { height: 600px; }
        @media (max-width: 960px) {
          .hero-slide-viewport { height: auto; min-height: 600px; }
        }
        @media (max-width: 640px) {
          .hero-slide-viewport { min-height: 600px; }
        }
      `}</style>

      {/* Kayan slayt içeriği — tüm slaytlar ayn boyutta görünsün diye
          sabit yükseklikli bir "viewport" içinde dikey ortalanıyor.
          Azaltılmış hareket tercih edildiğinde yatay kayma yerine sade
          bir çapraz geçiş (crossfade) kullanılıyor. */}
      <div
        className="hero-slide-viewport max-w-[1200px] mx-auto px-5 flex items-center w-full"
        style={{ position: "relative", zIndex: 1 }}
        role="group"
        aria-roledescription="carousel"
        aria-label="Sözderece tanıtım slaytları"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slides[activeIdx]?.key}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -60 }}
            transition={{ duration: prefersReducedMotion ? 0.2 : 0.45, ease: "easeOut" }}
            className="w-full"
            role="group"
            aria-roledescription="slide"
            aria-label={`${activeIdx + 1} / ${slides.length}: ${slides[activeIdx]?.label}`}
          >
            {slides[activeIdx]?.content}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Ekran okuyucular için görünmez slayt duyurusu */}
      <div className="sr-only" aria-live="polite">
        Slayt {activeIdx + 1} / {slides.length}: {slides[activeIdx]?.label}
      </div>

      {/* Slayt kontrolleri: önceki/sonraki, oynat/durdur, noktalar */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-3 relative" style={{ zIndex: 1, marginTop: -8, marginBottom: 8 }}>
          <button
            onClick={() => goToSlide(activeIdx - 1)}
            aria-label="Önceki slayt"
            className="flex items-center justify-center rounded-full border-none cursor-pointer transition-colors"
            style={{ width: 28, height: 28, background: FILL_SOFT, color: TEXT_50 }}
          >
            <FaChevronLeft size={11} />
          </button>

          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.key}
                onClick={() => goToSlide(i)}
                aria-label={`${s.label} slaytına git`}
                aria-current={i === activeIdx}
                className="h-2 rounded-full transition-all duration-300 border-none cursor-pointer"
                style={{
                  width: i === activeIdx ? 22 : 8,
                  background: i === activeIdx ? "var(--color-brand)" : "#E4E2EC",
                }}
              />
            ))}
          </div>

          <button
            onClick={() => goToSlide(activeIdx + 1)}
            aria-label="Sonraki slayt"
            className="flex items-center justify-center rounded-full border-none cursor-pointer transition-colors"
            style={{ width: 28, height: 28, background: FILL_SOFT, color: TEXT_50 }}
          >
            <FaChevronRight size={11} />
          </button>

          {!prefersReducedMotion && (
            <button
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Otomatik geçişi başlat" : "Otomatik geçişi durdur"}
              className="flex items-center justify-center rounded-full border-none cursor-pointer transition-colors ml-1"
              style={{ width: 28, height: 28, background: FILL_SOFT, color: TEXT_50 }}
            >
              {isPaused ? <FaPlay size={10} style={{ marginLeft: 1 }} /> : <FaPause size={10} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
