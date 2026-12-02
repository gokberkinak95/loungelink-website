"use client";
import { useEffect, useState } from "react";
import { SITE } from "../lib/content";

// ============================================================
// SiteHeader — TEK marka işareti, TEK başlık çubuğu
//
// 🔴 v0.17 — aynı sitede iki marka işareti vardı; başlık beş dosyada
// beş kez yazılmıştı. Çözüm bileşen: bir daha ayrışamaz.
// 🔴 v0.18 — menü bileşenin KENDİSİNDE: bir sayfa eklenince menüyü de
// eklemeyi unutmak imkânsız. Bağlantılar "/#..." biçiminde: alt
// sayfalardan da ana sayfanın doğru bölümüne gider.
// 🔴 v0.28 — "iki çağrı yarışır" kuralı İKİ BUTON içindir, iki menü
// maddesi için değil. Buton hâlâ TEK.
//
// 🔴 v0.69 (Gökberk, 28 Eylül: "header daha premium olmalı") —
// ÖLÇÜLDÜ: ana sayfa 22 ekran boyuydu ve başlık `position:absolute`
// olduğu için İLK EKRANDAN SONRA MENÜ YOKTU. Artık:
//   · yapışkan: kahramanın üstünde şeffaf, kaydırınca cam zemin + incelir
//   · menü sayfaları adlandırıyor (ana sayfa kısaldı, içerik sayfalara
//     taşındı: Kartlar · Rehber · Ayrıcalıklar · SSS)
//   · bulunulan sayfa işaretli (aria-current)
//   · telefonda iki satırlık sarılan menü yerine tam ekran menü
//   · çağrı her yerde aynı cümle: "Beta'ya katıl"
// ============================================================
const NAV = [
  { href: "/#akis", label: "Nasıl çalışır", yol: null },
  // v0.69.1 (Gökberk: "başlıklar içeriği tam karşılamıyor") — ad, sayfanın
  // TAMAMINI söyler: /kartlar'da hesaplayıcı + kurallar, /ayricaliklar'da
  // kazanç + abonelik var.
  // v0.69.3 — /kart/… sayfalarının evi artık Salon rehberi (akordeondan açılıyor).
  { href: "/kartlar", label: "Kartlar ve kurallar", yol: /^\/kartlar/ },
  { href: "/rehber", label: "Lounge rehberi", yol: /^\/(rehber|kart\/)/ },
  { href: "/ayricaliklar", label: "Ayrıcalıklar ve üyelik", yol: /^\/ayricaliklar/ },
  { href: "/sss", label: "SSS", yol: /^\/sss/ },
];

const CTA = SITE.indirCta;

// `seffaf`: ana sayfada çubuk kahraman sahnesinin ÜSTÜNE biner ve
// ilk kaydırmaya kadar zeminsizdir. Alt sayfalarda baştan cam zemin.
export default function SiteHeader({ children, seffaf = false }) {
  const [kaydi, setKaydi] = useState(false);
  const [acik, setAcik] = useState(false);
  const [yol, setYol] = useState("");

  useEffect(() => {
    setYol(window.location.pathname);
    const olc = () => setKaydi(window.scrollY > 24);
    olc();
    window.addEventListener("scroll", olc, { passive: true });
    return () => window.removeEventListener("scroll", olc);
  }, []);

  // Menü açıkken arka sayfa kaymaz; Esc kapatır.
  useEffect(() => {
    document.documentElement.classList.toggle("menu-acik", acik);
    const tus = (e) => { if (e.key === "Escape") setAcik(false); };
    window.addEventListener("keydown", tus);
    return () => window.removeEventListener("keydown", tus);
  }, [acik]);

  // 20 Ekim (Gökberk: "hamburger menüyü kullandıktan sonra tekrar açınca hatalı") — ÖLÇÜLDÜ:
  // menü açıkken sayfa kilitli (html.menu-acik { overflow:hidden }). Aynı sayfadaki "/#akis"
  // bağlantısına basınca tarayıcı kaydırmayı kilit KALKMADAN deniyor ve bazen hiç kaydırmıyordu
  // (y=0 kaldı). Aynı sayfadaki çapalarda önce menüyü kapatıp kilidi kaldırıyor, SONRA kaydırıyoruz.
  // Başka sayfaya giden bağlantı normal gezinir.
  const git = (e, href) => {
    setAcik(false);
    if (!href || !href.startsWith("/#") || window.location.pathname !== "/") return;
    const hedef = document.getElementById(href.slice(2));
    if (!hedef) return;
    e.preventDefault();
    document.documentElement.classList.remove("menu-acik");
    // rAF değil zamanlayıcı: çizim duraklatılmış sekmede de (arka plan, düşük güç) kaydırma olur.
    if (window.location.hash !== href.slice(1)) window.history.pushState(null, "", href);
    setTimeout(() => hedef.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const sinif = ["lx-head", seffaf ? "is-seffaf" : "is-alt", kaydi ? "is-kaydi" : "", acik ? "is-acik" : ""]
    .filter(Boolean).join(" ");

  const baglantilar = children || NAV.map((n) => {
    const aktif = n.yol ? n.yol.test(yol) : false;
    return (
      <a key={n.href} href={n.href} aria-current={aktif ? "page" : undefined}
         onClick={(e) => git(e, n.href)}>{n.label}</a>
    );
  });

  // 20 Ekim (Gökberk: "anlık olarak yine kesik açıyor, sonra düzeliyor") — menü artık <header>'ın
  // DIŞINDA (kardeş). İçerideyken çubuğun cam efekti (backdrop-filter, 0.45 sn geçişle kalkıyordu)
  // menünün kapsayıcısı oluyor, açılışın ilk anında menü çubuk yüksekliğine hapsoluyordu.
  // Dışarıda çubuğun hiçbir efekti menüyü etkileyemez. Çubuk (z 50) menünün (z 49) üstünde:
  // logo ve ✕ menü açıkken de görünür.
  return (
    <>
    <header className={sinif}>
      <div className="wrap lx-row">
        <a href="/" className="lx-marka" aria-label="LoungeLink ana sayfa">
          {/* 21 Eylül — sitenin 40px'lik yerlerinde KANAT (kemer bu ölçekte lekeye döner). */}
          <img src="/mark-kanat.svg" alt="" width={40} height={19} />
          <b>LOUNGELINK</b>
        </a>

        <nav className="lx-nav" aria-label="Ana menü">{baglantilar}</nav>

        <a href="/#indir" className="lx-cta">{CTA}</a>

        <button type="button" className="lx-burger" aria-label={acik ? "Menüyü kapat" : "Menüyü aç"}
                aria-expanded={acik} aria-controls="lx-menu" onClick={() => setAcik((x) => !x)}>
          <span /><span />
        </button>
      </div>
    </header>

    {/* Telefon menüsü — serif, büyük, sessiz. Çağrı en altta, tek. */}
    <div id="lx-menu" className="lx-menu" hidden={!acik}>
      <nav aria-label="Menü">{baglantilar}</nav>
      <a href="/#indir" className="btn-gold lx-menu-cta" onClick={(e) => git(e, "/#indir")}>{CTA}</a>
    </div>
    </>
  );
}
