"use client";
import { olay } from "./Olcum";
import { APP_STORE_URL, PLAY_URL } from "../lib/magaza";

// ============================================================
// MAĞAZA ROZETİ — 10 Kasım (iOS yayını)
//
// Apple'ın rozet görseli siteye BAĞLANMIYOR (hotlink yok, dosya yok):
// rozet CSS ile çiziliyor, elma işareti rnapp/magaza/reels/apple.svg'deki
// tek path. Siyah zemin + açık kıl çizgi Apple rozetinin dili; yazı
// sitenin kendi sans ailesi.
//
// Tıklama `indir` olayını gönderir (Olcum.jsx'teki üç olaydan biri);
// kişisel veri geçmez, yalnız yer adı.
// ============================================================
// Tek renkli, genel bir oynat üçgeni — Google Play logosu DEĞİL.
const OYNAT = "M6 3.8v16.4c0 .6.7 1 1.2.7l13.4-8.2c.5-.3.5-1 0-1.3L7.2 3.1C6.7 2.8 6 3.2 6 3.8z";

// 3 Aralık — rozetler artık mağazaların RESMİ rozet görselleri (Gökberk'in
// verdiği dosyadan kırpıldı: public/magaza/*.png, şeffaf zemin, 654x218).
export function AppStoreRozeti({ yer = "indir" }) {
  return (
    <a className="magaza-resmi" href={APP_STORE_URL} rel="noopener"
       aria-label="App Store'dan indir"
       onClick={() => olay("indir", { yer, magaza: "app_store" })}>
      <img src="/magaza/app_store.png" alt="Download on the App Store" width="654" height="218" />
    </a>
  );
}

export function PlayRozeti({ yayinda = false, yer = "indir" }) {
  if (yayinda) {
    return (
      <a className="magaza-resmi" href={PLAY_URL} rel="noopener"
         aria-label="Google Play'den indir"
         onClick={() => olay("indir", { yer, magaza: "google_play" })}>
        <img src="/magaza/google_play.png" alt="Get it on Google Play" width="654" height="218" />
      </a>
    );
  }
  return (
    <span className="magaza-rozet magaza-yakinda" aria-disabled="true">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="magaza-ikon"><path d={OYNAT} /></svg>
      <span className="magaza-yazi"><b>Google Play · yakında</b></span>
    </span>
  );
}
