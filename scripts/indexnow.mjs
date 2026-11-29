// IndexNow: Bing (ve Yandex, Seznam, Naver) arama motorlarına site sayfalarının güncel olduğunu ANINDA bildirir.
// Kullanım (site YAYINA alındıktan sonra; anahtar dosyası canlıda erişilebilir olmalı):
//   node scripts/indexnow.mjs            -> canlı sitemap.xml'deki bütün adresleri bildirir
//   node scripts/indexnow.mjs /kartlar   -> yalnız verilen yolları bildirir
// Yalnız loungelink.co'nun kendi herkese açık adreslerini gönderir; kişisel veri yok.
const HOST = "loungelink.co";
const KEY = "6ddd451aa6c2d41222e9688cbc5e9c85";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

async function sitemapAdresleri() {
  const r = await fetch(`https://${HOST}/sitemap.xml`);
  if (!r.ok) throw new Error("sitemap okunamadı: HTTP " + r.status);
  const xml = await r.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  const anahtar = await fetch(KEY_LOCATION);
  if (!anahtar.ok || (await anahtar.text()).trim() !== KEY) {
    throw new Error("Anahtar dosyası canlıda yok ya da yanlış: " + KEY_LOCATION + " (önce siteyi yayına al)");
  }
  const yollar = process.argv.slice(2);
  const urlList = yollar.length ? yollar.map((y) => `https://${HOST}${y.startsWith("/") ? y : "/" + y}`) : await sitemapAdresleri();
  if (!urlList.length) throw new Error("bildirilecek adres yok");
  let gonderilen = 0;
  for (let i = 0; i < urlList.length; i += 10000) {
    const parca = urlList.slice(i, i + 10000);
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: parca }),
    });
    // 200 = alındı, 202 = alındı (anahtar doğrulaması sürüyor); 4xx = hata
    if (r.status !== 200 && r.status !== 202) throw new Error("IndexNow HTTP " + r.status + ": " + (await r.text()).slice(0, 200));
    gonderilen += parca.length;
    console.log("IndexNow HTTP " + r.status + " · " + parca.length + " adres");
  }
  console.log("✓ IndexNow: " + gonderilen + " adres bildirildi (" + HOST + ")");
}

main().catch((e) => { console.error("✗ " + e.message); process.exit(1); });
