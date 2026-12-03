import fs from "node:fs";
import path from "node:path";

/* Sert index.html pour chaque page du site (/shop, /kontakt, …) avec son propre titre,
   sa description et son adresse canonique, pour que Google indexe chaque page séparément.
   Les adresses sont redirigées ici par vercel.json. Doit rester cohérent avec PG_PATH / SEO_DE dans index.html. */
const SITE = "https://elleninan.fr";
export const PAGES = {
  shop: ["Shop – Brennholz, Holzbriketts, Pellets & Anzündholz | El Le Ninan", "Alle Produkte: Kaminholz aus Eiche und Buche, Pressholz, RUF- und Pini-Kay-Briketts, Holzpellets und Anzündholz – online bestellen, Lieferung in 5 Tagen."],
  "ueber-uns": ["Über uns – trockenes Hartholz unter 20 % Restfeuchte | El Le Ninan", "El Le Ninan liefert Brennholz aus Eiche, Buche, Hainbuche und Esche mit unter 20 % Restfeuchte, dazu Pressholz, Holzbriketts und Pellets."],
  kontakt: ["Kontakt – Fragen zu Brennholz und Lieferung | El Le Ninan", "Fragen zu Menge, Holzart oder Lieferung? Schreiben Sie uns per E-Mail oder WhatsApp – wir antworten schnell."],
  lieferung: ["Lieferung – Brennholz in 5 Tagen geliefert | El Le Ninan", "Lieferbedingungen von El Le Ninan: Lieferzeit 5 Tage, erste Lieferung kostenlos je nach Liefergebiet und Zufahrt."],
  zahlung: ["Sichere Zahlung – online oder per Überweisung | El Le Ninan", "Bezahlen Sie Ihre Brennholz-Bestellung online über die sichere Zahlungsseite von Mollie oder per Banküberweisung."],
  agb: ["AGB – Allgemeine Geschäftsbedingungen | El Le Ninan", "Allgemeine Geschäftsbedingungen von El Le Ninan für den Verkauf von Brennholz, Holzbriketts und Pellets."],
  impressum: ["Impressum | El Le Ninan", "Impressum von El Le Ninan (EI LE NINAN), 6 route du parc, 28130 Maintenon, Frankreich."],
  datenschutz: ["Datenschutzerklärung | El Le Ninan", "Wie El Le Ninan Ihre personenbezogenen Daten bei Bestellung, Zahlung und Kontakt verarbeitet."],
  cookies: ["Cookie-Richtlinie | El Le Ninan", "Welche Cookies und Werbe-Tracker El Le Ninan verwendet und wie Sie Ihre Einwilligung verwalten."],
  widerruf: ["Widerruf, Rückgabe und Erstattung | El Le Ninan", "Ihr 14-tägiges Widerrufsrecht sowie Rückgabe und Erstattung bei El Le Ninan."],
  warenkorb: ["Warenkorb | El Le Ninan", "Ihr Warenkorb bei El Le Ninan.", true],
  bestellung: ["Bestellung | El Le Ninan", "Ihre Bestellung bei El Le Ninan.", true],
  angebot: ["Angebot | El Le Ninan", "Ihr Angebot bei El Le Ninan.", true]
};

let html = null;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export default function handler(req, res) {
  const slug = String(req.query?.slug || "");
  const page = PAGES[slug];
  if (!page) { res.statusCode = 404; return res.end("Not found"); }
  if (!html) html = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
  const [title, desc, noindex] = page, url = `${SITE}/${slug}`, t = esc(title), d = esc(desc);
  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${d}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    .replace(/<link rel="alternate" hreflang="de" href="[^"]*">/, `<link rel="alternate" hreflang="de" href="${url}">`)
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${url}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${d}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${t}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${d}">`);
  if (noindex) out = out.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="noindex, follow">`);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  res.statusCode = 200;
  res.end(out);
}
